import { afterEach, expect, expectTypeOf, it, vi } from 'vitest';
import { parseAPI, ParseAPIError, type Asn } from '../src/index.js';

afterEach(() => vi.restoreAllMocks());

it('ASN preserves unknown fields and nulls as plain data', async () => {
	const asn: Asn = { asn: 4294967295, name: null, country: null, country_name: null };
	const values = [{ ...asn, future: true }];
	const fetch = vi.fn(async () => Response.json(values[fetch.mock.calls.length - 1]));
	const parse = parseAPI('test_key', { fetch });
	expectTypeOf(parse.asn).returns.toEqualTypeOf<Promise<Asn>>();
	expect(await parse.asn('4294967295')).toEqual(values[0]);
});

it('accepts the ASN reference from IP and the number returned by ASN', async () => {
	const identity: Asn = { asn: 13335, name: 'Cloudflare', country: 'US', country_name: 'United States' };
	const paths: string[] = [];
	const parse = parseAPI('test_key', { fetch: async (input, init) => {
		expect(new Headers(init?.headers).get('X-API-Version')).toBe('2.4.0');
		const path = new URL(String(input)).pathname;
		paths.push(path);
		return Response.json(path.startsWith('/ip/') ? { ip: '1.1.1.1', asn: 'AS13335' } : identity);
	} });
	const ip = await parse.ip('1.1.1.1');
	if (!ip.asn) throw new Error('Expected an ASN reference');
	const network = await parse.asn(ip.asn);
	expect(await parse.asn(network.asn)).toEqual(identity);
	expect(paths).toEqual(['/ip/1.1.1.1', '/asn/AS13335', '/asn/13335']);
});

it.each(['asn'] as const)('%s uses ordinary retries and supports request controls', async method => {
	const fetch = vi.fn(async () => new Response('{"code":"unavailable","message":"Try later"}', { status: 503, headers: { 'Retry-After': '0' } }));
	const parse = parseAPI('test_key', { fetch });
	await expect(parse[method]('input')).rejects.toBeInstanceOf(ParseAPIError);
	expect(fetch).toHaveBeenCalledTimes(3);
	fetch.mockClear();
	await expect(parse[method]('input', { retries: 0 })).rejects.toBeInstanceOf(ParseAPIError);
	expect(fetch).toHaveBeenCalledTimes(1);
});

it('an unknown ASN remains a catchable 404 without retries', async () => {
	const fetch = vi.fn(async () => new Response('{"code":"not_found","message":"Unknown ASN","request_id":"req_test"}', { status: 404 }));
	await expect(parseAPI('test_key', { fetch }).asn('AS64512')).rejects.toMatchObject({ status: 404, code: 'not_found', requestId: 'req_test' });
	expect(fetch).toHaveBeenCalledTimes(1);
});
