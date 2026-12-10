import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAPI } from '../src/index.js';

const artifactVersion = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;

describe('SDK API contract', () => {
	it('pins the supported contract on retries, self lookups and custom user agents', async () => {
		const calls: { url: string; init: RequestInit }[] = [];
		const parse = parseAPI('same-production-key', {
			fetch: async (input, init = {}) => {
				calls.push({ url: String(input), init });
				return calls.length === 1
					? new Response('{"code":"unavailable"}', { status: 503, headers: { 'Retry-After': '0' } })
					: new Response('{}');
			},
		});
		await parse.country('US');
		await parse.ip.self();
		await parse.useragent('Custom browser');
		expect(calls.map(({ url }) => new URL(url).pathname)).toEqual(['/country/US', '/country/US', '/ip', '/useragent']);
		for (const { url, init } of calls) {
			const headers = new Headers(init.headers);
			expect(headers.get('X-API-Version')).toBe('2.4.0');
			expect(headers.has('Parse-Version')).toBe(false);
			expect(headers.get('X-API-Key')).toBe('same-production-key');
			expect(new URL(url).search).toBe(new URL(url).pathname === '/useragent' ? '?ua=Custom+browser' : '');
			expect(init.redirect).toBe('manual');
			expect(headers.get('User-Agent')).toBe(`parseapi-node/${artifactVersion}`);
		}
		expect(new URL(calls[3]!.url).searchParams.get('ua')).toBe('Custom browser');
	});
});
