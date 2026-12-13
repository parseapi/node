import type { CityAmbiguityCandidate, CityAmbiguityCandidate24 } from './types.js';

/** The code identifies the record type in a 2.4 exact-lookup conflict. */
export type LookupConflict24 =
	| { code: 'ambiguous_city'; matches: CityAmbiguityCandidate24[] }
	| { code: 'ambiguous_company'; matches: { id: string; name: string }[] }
	| { code: 'ambiguous_state'; matches: { country: string; state: string; name: string; type: string | null }[] }
	| { code: 'ambiguous_county'; matches: { country: string; state: string | null; county: string; name: string }[] }
	| { code: 'ambiguous_emoji'; matches: { emoji: string; name: string }[] };

export type LookupConflict25 = Exclude<LookupConflict24, { code: 'ambiguous_city' | 'ambiguous_company' }>
	| { code: 'ambiguous_company'; matches: { company: string; name: string }[] }
	| { code: 'ambiguous_city'; matches: (Omit<CityAmbiguityCandidate24, 'id'> & { city: string })[] };

/** Every non-2xx response from the API. Branch on `code`, never on `message`. */
export class ParseAPIError extends Error {
	/** HTTP status */
	readonly status: number;
	/** Machine-readable error code, e.g. 'not_found', 'invalid_api_key', 'rate_limited' */
	readonly code: string;
	/** Link to the docs section for this error */
	readonly docs: string | null;
	/** Send this if you contact support */
	readonly requestId: string | null;
	/** Original Retry-After response header, when supplied. */
	readonly retryAfter: string | null;

	declare candidates?: CityAmbiguityCandidate[];
	declare matches?: LookupConflict25['matches'];
	/** Country codes that can qualify a 2.4 ambiguous Postal lookup. */
	declare countries?: string[];

	/** After this check, code narrows matches to the corresponding resource type. */
	hasMatches(): this is this & LookupConflict25 {
		return this.status === 409 && this.matches !== undefined;
	}

	/** Decode a parsed HTTP error, including when using raw 2.4 requests with fetch. */
	static fromResponse(status: number, payload: unknown, retryAfter: string | null = null): ParseAPIError {
		const body = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload as Record<string, unknown> : {};
		const error = new ParseAPIError(status, typeof body.code === 'string' ? body.code : 'unknown_error',
			typeof body.message === 'string' ? body.message : `Request failed with status ${status}`,
			typeof body.docs === 'string' ? body.docs : null, typeof body.request_id === 'string' ? body.request_id : null, retryAfter);
		if (status === 409 && error.code === 'ambiguous_postal' && Array.isArray(body.countries)) {
			error.countries = body.countries.filter((code): code is string => typeof code === 'string' && /^[A-Z]{2}$/.test(code));
		} else if (status === 409 && Array.isArray(body.matches)) {
			const matches = lookupMatches(error.code, body.matches);
			if (matches) error.matches = matches;
		} else if (status === 409 && error.code === 'ambiguous_city') {
			const candidates = cityErrorCandidates(body.candidates);
			if (candidates) error.candidates = candidates;
		}
		return error;
	}

	constructor(status: number, code: string, message: string, docs: string | null = null, requestId: string | null = null, retryAfter: string | null = null) {
		super(message);
		this.name = 'ParseAPIError';
		this.status = status;
		this.code = code;
		this.docs = docs;
		this.requestId = requestId;
		this.retryAfter = retryAfter;
	}
}

function cityErrorCandidates(input: unknown): CityAmbiguityCandidate[] | undefined {
	if (!Array.isArray(input)) return undefined;
	const fields = ['name', 'name_local', 'country', 'country_name', 'state', 'state_name', 'type'] as const;
	return input.slice(0, 2).flatMap(row => {
		if (!row || typeof row !== 'object' || typeof row.id !== 'string' || (Object.hasOwn(row, 'object') && row.object !== 'city') || !/^city_[23456789abcdefghjkmnpqrstuvwxyz]{12}$/.test(row.id)) return [];
		const candidate: CityAmbiguityCandidate = { id: row.id, object: 'city' };
		for (const field of fields) if (Object.hasOwn(row, field) && (row[field] === null || typeof row[field] === 'string' && row[field].length <= 255)) candidate[field] = row[field];
		return [candidate];
	});
}

function lookupMatches(code: string, rows: unknown[]): LookupConflict25['matches'] | undefined {
	if (code === 'ambiguous_city') {
		const normalized = rows.map(row => row && typeof row === 'object' && 'city' in row ? { ...row, id: row.city } : row);
		return cityErrorCandidates(normalized)?.map(({ object: _object, id: city, ...fields }) => ({ city, ...fields }));
	}
	const records = rows.filter((row): row is Record<string, unknown> => typeof row === 'object' && row !== null);
	switch (code) {
		case 'ambiguous_company':
			return records.slice(0, 2).flatMap(row => {
				const company = 'company' in row ? row.company : row.id;
				return typeof company === 'string' && typeof row.name === 'string' ? [{ company, name: row.name }] : [];
			});
		case 'ambiguous_state':
			return records.flatMap(({ country, state, name, type }) =>
				typeof country === 'string' && typeof state === 'string' && typeof name === 'string' && (type === null || typeof type === 'string')
					? [{ country, state, name, type }] : []);
		case 'ambiguous_county':
			return records.flatMap(({ country, state, county, name }) =>
				typeof country === 'string' && (state === null || typeof state === 'string') && typeof county === 'string' && typeof name === 'string'
					? [{ country, state, county, name }] : []);
		case 'ambiguous_emoji':
			return records.flatMap(({ emoji, name }) => typeof emoji === 'string' && typeof name === 'string' ? [{ emoji, name }] : []);
	}
}
