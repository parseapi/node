import { readFileSync } from 'node:fs';
import { expect, expectTypeOf, it } from 'vitest';
import { parseAPI, type Ip, type Ip24 } from '../src/index.js';
const fixtures = JSON.parse(readFileSync(new URL('./fixtures/network-contracts.json', import.meta.url), 'utf8'));

it('uses a numeric IP ASN in 2.4 and retains the string reference on pinned IP calls', async () => {
    expectTypeOf<Ip24['asn']>().toEqualTypeOf<number | null>();
    expectTypeOf<Ip['asn']>().toEqualTypeOf<number | null>();
    const ip: Ip24 = { ip: '1.1.1.1', country: 'AU', country_name: 'Australia', continent: 'OC', asn: 13335, asn_name: 'Cloudflare, Inc.' };
    const client = parseAPI('fixture', { fetch: async (input, init) => {
        expect(new Headers(init?.headers).get('X-API-Version')).toBe('2.4.0');
        expect(new URL(String(input)).pathname).toBe('/asn/13335');
        return Response.json({ asn: 13335, name: 'Cloudflare, Inc.', country: 'US', country_name: 'United States' });
    } });
    if (ip.asn === null) throw new Error('Expected an ASN for this fixture');
    const network = await client.asn(ip.asn);
    expect(network?.asn).toBe(ip.asn);
});

it('exposes optional IP geography without requiring it on frozen or locked results', async () => {
    expectTypeOf<Ip['county']>().toEqualTypeOf<string | null | undefined>();
    expectTypeOf<Ip['county_name']>().toEqualTypeOf<string | null | undefined>();
    expectTypeOf<Ip['census_division']>().toEqualTypeOf<string | null | undefined>();
    expectTypeOf<Ip['census_region']>().toEqualTypeOf<string | null | undefined>();
    for (const name of ['ip_current', 'ip_frozen', 'ip_locked']) {
        const calls: string[] = [];
        const client = parseAPI('fixture', { fetch: async input => { calls.push(String(input)); return Response.json(fixtures[name]); } });
        const result = await client.ip('198.51.100.1', { deep: true });
        expect(result).toEqual(fixtures[name]);
        expect(calls).toHaveLength(1);
        if (name === 'ip_current') expect(result?.county).toBe('27053');
        else expect(result?.county).toBeUndefined();
    }
});

it('preserves the State and County timezones on the existing calls', async () => {
    for (const [kind, code, options, zones] of [
        ['state', 'CA', { country: 'US' }, ['America/Los_Angeles']],
        ['county', '36061', { country: 'US', state: 'NY' }, ['America/New_York']],
    ] as const) {
        const calls: string[] = [];
        const client = parseAPI('fixture', { fetch: async input => { calls.push(String(input)); return Response.json(fixtures[`${kind}_current`]); } });
        const result = await client[kind](code, options);
        expectTypeOf(result.timezones).toEqualTypeOf<string[] | null>();
        expect(result.timezones).toEqual(zones);
        expect(calls).toHaveLength(1);
        expect(calls[0]).toContain(`/${kind}/${code}?country=US`);
        expect(calls[0]).not.toContain('deep=');
    }
});
