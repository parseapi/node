import { describe, expect, expectTypeOf, it } from 'vitest';
import { ParseAPIError } from '../src/index.js';

const portland = { id: 'city_9yguzjvgneam', name: 'Portland', state: 'ME' };

describe('2.4 exact lookup conflicts', () => {
	it.each([null, undefined, 'temporarily unavailable', 503, []])('preserves the status for a non-object JSON error', payload => {
		expect(ParseAPIError.fromResponse(503, payload)).toMatchObject({ code: 'unknown_error', status: 503 });
	});
	it('exposes country qualifiers only on a Postal conflict', () => {
		const error = ParseAPIError.fromResponse(409, { code: 'ambiguous_postal', countries: ['FR', null, 'street', 'MX', 'US'] });
		expect(error.countries).toEqual(['FR', 'MX', 'US']);
		expect(error.hasMatches()).toBe(false);
		expect(ParseAPIError.fromResponse(404, { code: 'ambiguous_postal', countries: ['US'] })).not.toHaveProperty('countries');
		expect(ParseAPIError.fromResponse(409, { code: 'ambiguous_city', countries: ['US'] })).not.toHaveProperty('countries');
	});
	it.each([
		['ambiguous_city', portland],
		['ambiguous_state', { country: 'ES', state: 'LO', name: 'La Rioja', type: 'province' }],
		['ambiguous_county', { country: 'US', state: 'UT', county: '49053', name: 'Washington County' }],
		['ambiguous_emoji', { emoji: '#️⃣', name: 'Keycap: #' }],
		['ambiguous_company', { id: 'co_4qjm36kuqrnn', name: 'TEEKAY CORP LTD' }],
	] as const)('exposes only the identity for %s', (code, row) => {
		const error = ParseAPIError.fromResponse(409, { code, matches: [{ ...row, private: 'discard' }], request_id: 'test' });
		expect(error.hasMatches()).toBe(true);
		const expected = code === 'ambiguous_city' ? { city: portland.id, name: portland.name, state: portland.state }
			: code === 'ambiguous_company' ? { company: 'co_4qjm36kuqrnn', name: 'TEEKAY CORP LTD' } : row;
		expect(error.matches).toEqual([expected]);
		expect(error).not.toHaveProperty('candidates');
		expect(error.requestId).toBe('test');
		if (error.hasMatches() && error.code === 'ambiguous_emoji') {
			for (const match of error.matches) expectTypeOf(match.emoji).toEqualTypeOf<string>();
		}
		if (error.hasMatches() && error.code === 'ambiguous_city') {
			for (const city of error.matches) expectTypeOf(city.city).toEqualTypeOf<string>();
		}
	});
	it('keeps earlier City callers and other errors on their own contracts', () => {
		const old = ParseAPIError.fromResponse(409, { code: 'ambiguous_city', candidates: [portland] });
		expect(old.candidates).toEqual([{ ...portland, object: 'city' }]);
		expect(old.hasMatches()).toBe(false);
		for (const [status, code] of [[404, 'ambiguous_city'], [409, 'account_changed']] as const) {
			expect(ParseAPIError.fromResponse(status, { code, matches: [portland] })).not.toHaveProperty('matches');
		}
	});
});
