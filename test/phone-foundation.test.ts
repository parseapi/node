import { readFileSync } from 'node:fs';
import { expect, expectTypeOf, it } from 'vitest';
import { parseAPI, type Carrier, type Caller, type Hlr } from '../src/index.js';
const fixtures = JSON.parse(readFileSync(new URL('./fixtures/phone-foundation.json', import.meta.url), 'utf8'));
it.each(['carrier', 'caller', 'hlr'] as const)('%s returns its Phone foundation in one request', async operation => {
	let calls = 0;
	const client = parseAPI('fixture', { retries: 0, fetch: async input => {
		calls++; expect(decodeURIComponent(new URL(String(input)).pathname)).toBe(`/${operation}/+14153755556`);
		return new Response(JSON.stringify(fixtures[operation]));
	} });
	const result = await client[operation]('+14153755556');
	expect(result).toEqual(fixtures[operation]);
	expect(result.national).toBe('(415) 375-5556');
	expect(result.timezone).toBe('America/Los_Angeles');
	expect(calls).toBe(1);
});
it('types the added fields through the shared Phone contract', () => {
	expectTypeOf<Carrier['national']>().toEqualTypeOf<string | null | undefined>();
	expectTypeOf<Caller['international']>().toEqualTypeOf<string | null | undefined>();
	expectTypeOf<Hlr['type']>().toEqualTypeOf<'mobile' | 'landline' | 'toll_free' | 'unknown' | null | undefined>();
});
