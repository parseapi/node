import type { CityLevel } from './types.js';
import { API_VERSION } from './version.js';
export * from './bulk.js';
import type { Currency, CurrencyRate, Asn, Card, Address, AddressSearch, Company, CompanyProfile, CompanySearch, Caller, Carrier, City, CityNearby, CityNearest, CitySearch, Continent, ContinentCountries, Country, CountryStates, DateInfo, County, Dns, Stack, Domain, Elevation, ElevationLocations, Email, EmailVerification, Emoji, EmojiSearch, EmojiBrowse, EmojiCategories, EmojiParse, EmojiConversion, EmojiCatalogData, Hlr, Industry, IndustrySearch, HolidayDate, HolidayYear, Ip, Language, Mx, Name, Phone, Point, Postal, PostalDistance, PostalNearby, State, StateCounties, Timezone, Time, TimeZones, Useragent, Weather, CityGrain, CityResource, CityCollection, CityRelations, CityDistance, CityList, CityNearbyCoordinates } from './types.js';
import { ParseAPIError } from './errors.js';
export { ParseAPIError, type LookupConflict24, type LookupConflict25 } from './errors.js';
import type { Preflight, PreflightTask } from './preflight.js';
import type { AgentTask, AgentTaskInput, AgentTaskLookupInput, AgentTaskResult } from './task.js';

export * from './types.js';
export * from './emoji-catalog.js';
export * from './preflight.js';
export * from './task.js';

const VERSION = '1.19.1';
const DEFAULT_BASE_URL = 'https://api.parseapi.com';
const DEFAULT_TIMEOUT_MS = 10_000;
const DEFAULT_RETRIES = 2;
const RETRY_STATUS = new Set([429, 500, 502, 503, 504]);
const RETRY_AFTER_CAP_MS = 5_000;

/** Optional output language for supported display fields. Input parsing stays unchanged. */
export interface LanguageOption {
	lang?: string;
}

export interface RequestOptions {
	/** Cancel this call, including any retry wait. */
	signal?: AbortSignal;
	/** Timeout for each attempt, in milliseconds. Overrides the client setting. */
	timeoutMs?: number;
	/** Explicit retry count. Paid attempts can each consume usage. */
	retries?: number;
}

export interface ParseAPIOptions {
	/** Override https://api.parseapi.com (tests, canaries). Also read from PARSEAPI_BASE_URL. */
	baseUrl?: string;
	/** Per-attempt timeout in milliseconds. Defaults to 35000 for Stack and 10000 otherwise. An explicit value applies to every operation. */
	timeoutMs?: number;
	/** Retries after the first attempt on network errors / 429 / 5xx. Default 2 for ordinary calls, 0 for paid checks. An explicit count overrides both. */
	retries?: number;
	/** Custom fetch implementation (instrumentation, proxies). */
	fetch?: typeof fetch;
}

/** IP enrichment is automatically included on eligible plans. */
export type IpOptions = LanguageOption & DeepOption & RequestOptions;
export type IpSelfOptions = LanguageOption & DeepOption & RequestOptions;
export type ContinentOptions = LanguageOption & RequestOptions;
export type ContinentCountriesOptions = LanguageOption & RequestOptions;
export type CountryOptions = LanguageOption & DeepOption & RequestOptions;
export type CountryStatesOptions = LanguageOption & RequestOptions;
export type StateOptions = LanguageOption & { country?: string } & DeepOption & RequestOptions;
export type StateCountiesOptions = LanguageOption & { country?: string } & DeepOption & RequestOptions;
export type CountyOptions = LanguageOption & { country?: string; state?: string } & DeepOption & RequestOptions;
/** @deprecated Use StateCountiesOptions. */
export type StateDistrictsOptions = StateCountiesOptions;
/** @deprecated Use CountyOptions. */
export type DistrictOptions = CountyOptions;
export type CityOptions = LanguageOption & CityScopeOptions & CityResponseOptions & { aliases?: boolean; ambiguity?: 'error' } & DeepOption & RequestOptions;
export type CityIdOptions = LanguageOption & CityResponseOptions & { hierarchy?: boolean } & DeepOption & RequestOptions;
export type CitySearchOptions = LanguageOption & CityScopeOptions & CityCollectionFilters & CityPagingOptions & CityResponseOptions & { aliases?: boolean; limit?: number; sort?: CitySort; match?: 'exact' | 'prefix' | 'fuzzy'; maxDistance?: 1 | 2 } & DeepOption & RequestOptions;
export type CityNearestOptions = LanguageOption & CityScopeOptions & CityResponseOptions & DeepOption & RequestOptions;
export type CityNearbyOptions = LanguageOption & CityScopeOptions & CityCollectionFilters & CityPagingOptions & CityResponseOptions & { aliases?: boolean; ambiguity?: 'error'; radius?: number; unit?: 'km' | 'mi'; limit?: number; sort?: CitySort } & DeepOption & RequestOptions;
/** Pass country when known. Codes shared by multiple countries need it. */
export type PostalOptions = LanguageOption & { country?: string } & DeepOption & RequestOptions;
export type PostalNearbyOptions = LanguageOption & { country?: string; radius?: number; unit?: 'km' | 'mi' } & DeepOption & RequestOptions;
export type PostalDistanceOptions = LanguageOption & { country?: string } & DeepOption & RequestOptions;
export type AddressOptions = { country?: string } & DeepOption & RequestOptions;
/** Address suggestions report why a result is empty. Operational failures remain errors. */
export type AddressSearchOptions = {
	/** Country scope. Pass the country known by the form. */
	country?: string;
	/** Postal-code scope from the form. */
	postal?: string;
	/** City scope, paired with state for US searches when no postal code is available. */
	city?: string;
	/** State scope for US searches. */
	state?: string;
	/** Actual end-user IP as an optional locality hint for server-side calls. */
	ip?: string;
} & RequestOptions;
/** Compatibility for callers using a retired national registration number. */
type NationalCompanyLookup = {
	/** @deprecated Search with company.search() and use company.get(id) for the selected profile. */
	(number: string, opts?: CompanyOptions): Promise<Company>;
};
export type CompanyOptions = LanguageOption & { country?: string } & DeepOption & RequestOptions;
/** Refetch a directory company by its stable co_ ID. */
export type CompanyIdOptions = DeepOption & RequestOptions;
/** Choose at most one selector, or discover by country, exact industry. The API validates filters and cursors. */
export type CompanySearchOptions = {
	/** Company name search. Sent as q. */
	query?: string;
	domain?: string;
	ticker?: string;
	identifier?: string;
	/** ISO2 country filter. */
	country?: string;
	/** Exact four-digit SIC code string, preserving leading zeros. */
	industry?: string;
	/** Optional compatibility field. Supply sic only with industry. */
	industry_type?: string;
	/** Exchange filter for ticker searches. */
	exchange?: string;
	/** Issuing authority filter for identifier searches. */
	authority?: string;
	limit?: number;
	/** Opaque next-page cursor. Keep the same selector and filters. */
	cursor?: string;
} & DeepOption & RequestOptions;
/** `deep: true` requests a metered deliverability check. No automatic retries by default. */
export type EmailOptions = RequestOptions & {
	/** @deprecated Use email.verify() for a metered check. */
	deep?: boolean;
};
/** Country resolves national-number ambiguity. Available numbering-plan geography is included. */
export type PhoneOptions = { country?: string } & DeepOption & RequestOptions;
/** Available location detail is included within the same carrier unit. */
export type CarrierOptions = { country?: string } & DeepOption & RequestOptions;
export type CallerOptions = { country?: string } & RequestOptions;
/** Look up phone status at the last check. Read assigned and reachable for the last check. Cached results may be returned. Null means unconfirmed. This check includes network diagnostics within the same metered lookup. No automatic retries by default. */
export type HlrOptions = { country?: string } & DeepOption & RequestOptions;
/** Public website hostname only. Optional formatting and request controls. */
export type StackOptions = { pretty?: boolean } & DeepOption & RequestOptions;
export type DomainOptions = DeepOption & RequestOptions;
export type AsnOptions = LanguageOption & RequestOptions;
/** Request controls for a card-prefix reference lookup. */
export type CardOptions = DeepOption & RequestOptions;
/** Published DNS records. Omit type to check all ten supported types. Values retain DNS presentation syntax. */
export type DnsOptions = { type?: string } & RequestOptions;
export type MxOptions = RequestOptions;
export type UseragentOptions = DeepOption & RequestOptions;
/** US NAICS 2022 code lookup, using pooled requests. */
export type IndustryOptions = DeepOption & RequestOptions;
/** Keyword search. Limit defaults to 10 and accepts 1-50. */
export type IndustrySearchOptions = { limit?: number } & DeepOption & RequestOptions;
export type LanguageOptions = LanguageOption & DeepOption & RequestOptions;
/** Country scopes gender evidence. Name locale selects formatting rules without changing parsing. */
export type NameOptions = {
	country?: string;
	/** CLDR name-formatting locale, such as en or ja. Defaults to en. */
	name_locale?: string;
} & DeepOption & RequestOptions;
/** Local time or same-instant conversion. Eligible detail is included in the same request. */
export type TimeOptions = LanguageOption & {
	ip?: string;
	city?: string;
	country?: string;
	state?: string;
	iata?: string;
	icao?: string;
	unlocode?: string;
	address?: string;

	/** ISO timestamp. With to, an offsetless value is source wall time. Otherwise it is UTC. */
	datetime?: string;
	/** @deprecated Use datetime. */
	at?: string;
	/** Destination IANA timezone. The target has the same unix instant. */
	to?: string | readonly string[];
	/** @deprecated Pass one or more zones with `to`. */
	targets?: readonly string[];
	/** Offsetless conversion clock changes: compatible (default), earlier, later, or reject. Explicit offsets select the instant directly. */
	disambiguation?: 'compatible' | 'earlier' | 'later' | 'reject';
} & DeepOption & RequestOptions;
/** Local time or same-instant conversion. Eligible detail is included in the same request. */
export type TimeAtOptions = LanguageOption & {
	/** ISO timestamp. With to, an offsetless value is source wall time. Otherwise it is UTC. */
	datetime?: string;
	/** @deprecated Use datetime. */
	at?: string;
	/** Destination IANA timezone. The target has the same unix instant. */
	to?: string | readonly string[];
	/** @deprecated Pass one or more zones with `to`. */
	targets?: readonly string[];
	/** Offsetless conversion clock changes: compatible (default), earlier, later, or reject. Explicit offsets select the instant directly. */
	disambiguation?: 'compatible' | 'earlier' | 'later' | 'reject';
} & DeepOption & RequestOptions;
/** Filter supported identifiers at one instant. Abbreviations return candidates, never an inferred zone. */
export type TimeZonesOptions = {
	country?: string;
	area?: string;
	/** Exact signed UTC offset, such as +05:45 or +00:09:21. */
	offset?: string;
	abbreviation?: string;
	dst?: boolean;
	/** Whether a DST-flagged state occurs in the UTC calendar year containing at. */
	observes_dst?: boolean;
	datetime?: string;
	/** @deprecated Use datetime. */
	at?: string;
	/** @deprecated Zone details are automatic. */
	details?: boolean;
	sort?: 'timezone' | 'offset';
} & RequestOptions;
export type TimezoneOptions = LanguageOption & { datetime?: string; at?: string; to?: string | readonly string[] } & DeepOption & RequestOptions;
export type TimezoneAtOptions = TimezoneOptions;
export type DateOptions = LanguageOption & { format?: 'mdy' | 'dmy'; to?: string } & DeepOption & RequestOptions;
export type DateTodayOptions = LanguageOption & { to?: string } & DeepOption & RequestOptions;
export type HolidayOptions = { year?: number } & RequestOptions;
export type HolidayDateOptions = RequestOptions;
export type ElevationOptions = RequestOptions;
/** Resolve the country, state, county and timezone at coordinates. Eligible plans include terrain, compact nearest-city context and supported electoral detail on paid plans; existing accounts retain their current Deep access. The timezone ID stays in core. The nearest city is null when none is within 200 km. */
export type PointOptions = LanguageOption & DeepOption & RequestOptions;
/** Get current conditions in metric and imperial units. Eligible plans include specialist current measurements, forecasts and related detail. A date selects a past UTC day (YYYY-MM-DD) in history alongside current conditions. */
export type WeatherOptions = DeepOption & {
	/** Past UTC day, YYYY-MM-DD. Requires paid deep and populates history alongside current. */
	date?: string;
} & RequestOptions;
export type EmojiOptions = LanguageOption & { shortcodeSource?: string } & DeepOption & RequestOptions;
export type EmojiSearchOptions = LanguageOption & {
	limit?: number;
	category?: string;
	subcategory?: string;
	version?: string;
	maxVersion?: string;
	includeSkinTones?: boolean;
	offset?: number;
} & DeepOption & RequestOptions;
/** One compact catalog download for offline lookup, search and parsing. */
export type EmojiCatalogOptions = Omit<EmojiSearchOptions, 'limit' | 'offset' | 'deep'>;
export type EmojiBrowseOptions = EmojiSearchOptions;
export type EmojiParseOptions = LanguageOption & DeepOption & RequestOptions;
export type EmojiConvertOptions = RequestOptions & { direction: 'to_shortcodes' | 'to_emoji'; shortcodeSource?: 'cldr' | 'github' | 'slack' | 'discord' };

interface DeepOption {
	/** @deprecated Profile fields are automatic in HTTP 2.4. */
	deep?: boolean;
}

type Query = Record<string, string | number | boolean | undefined>;

const requestControls = (opts?: RequestOptions): RequestOptions => ({ signal: opts?.signal, timeoutMs: opts?.timeoutMs, retries: opts?.retries });

function env(name: string): string | undefined {
	return typeof process !== 'undefined' ? process.env?.[name] : undefined;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
	return new Promise((resolve, reject) => {
		if (signal?.aborted) { reject(signal.reason); return; }
		const onAbort = () => { clearTimeout(timer); reject(signal!.reason); };
		const timer = setTimeout(() => { signal?.removeEventListener('abort', onAbort); resolve(); }, ms);
		signal?.addEventListener('abort', onAbort, { once: true });
	});
}

function validateTimeout(value: number): void {
	if (!Number.isInteger(value) || value <= 0 || value > 2_147_483_647) {
		throw new RangeError('parseAPI: timeoutMs must be an integer from 1 to 2147483647.');
	}
}

function validateRetries(value: number | undefined): void {
	if (value !== undefined && (!Number.isInteger(value) || value < 0)) {
		throw new RangeError('parseAPI: retries must be a non-negative integer.');
	}
}

function metered(path: string, deep?: boolean): boolean {
	const product = path.split('/')[1];
	return ['carrier', 'caller', 'hlr'].includes(product ?? '')
		|| path === '/email/verify' || (['email', 'vat', 'address'].includes(product ?? '') && deep === true);
}

// Null means the server's requested wait exceeds our automatic retry budget.
function retryDelayMs(attempt: number, retryAfter: string | null): number | null {
	if (retryAfter) {
		const value = retryAfter.trim();
		if (/^[0-9]+(?:\.[0-9]+)?$/.test(value)) {
			const seconds = Number(value);
			return seconds > RETRY_AFTER_CAP_MS / 1000 ? null : seconds * 1000;
		}
		if (/^[A-Za-z]{3,9},? /.test(value)) {
			const date = Date.parse(value);
			if (Number.isFinite(date)) {
				const delay = Math.max(date - Date.now(), 0);
				return delay > RETRY_AFTER_CAP_MS ? null : delay;
			}
		}
	}
	return Math.random() * Math.min(250 * 2 ** Math.min(attempt, 16), RETRY_AFTER_CAP_MS);
}

export function parseAPI(apiKey?: string, options: ParseAPIOptions = {}) {
	/*! You found Dev. https://parseapi.com/dev */
	const key = apiKey || env('PARSEAPI_KEY');
	if (!key) {
		throw new Error('parseAPI: missing API key. Pass one or set PARSEAPI_KEY.');
	}

	const baseUrl = (options.baseUrl ?? env('PARSEAPI_BASE_URL') ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
	const configuredTimeoutMs = options.timeoutMs;
	const timeoutMs = configuredTimeoutMs ?? DEFAULT_TIMEOUT_MS;
	const configuredRetries = options.retries;
	validateTimeout(timeoutMs);
	validateRetries(configuredRetries);
	const doFetch = options.fetch ?? fetch;
	const lookupFields: Record<string, string | undefined> = {
		'/language/detect': 'text', '/useragent': 'ua', '/email/verify': 'email', '/emoji/parse': 'text', '/emoji/convert': 'text',
	};

	async function request<T>(path: string, query?: Query, headers?: Record<string, string>, controls: RequestOptions & LanguageOption & DeepOption = {}, json?: unknown): Promise<T> {
		const signal = controls.signal;
		signal?.throwIfAborted();
		const attemptTimeout = controls.timeoutMs ?? configuredTimeoutMs ?? (path.startsWith('/stack/') ? 35000 : timeoutMs);
		const retries = controls.retries ?? configuredRetries ?? (metered(path, controls.deep) ? 0 : DEFAULT_RETRIES);
		validateTimeout(attemptTimeout);
		validateRetries(retries);
		const lookupField = lookupFields[path];
		const lookupValue = lookupField ? query?.[lookupField] : undefined;
		if (json === undefined && lookupField && typeof lookupValue !== 'string') {
			json = { [lookupField]: lookupValue }; query = { ...query }; delete query[lookupField];
		}
		let body = json === undefined ? undefined : JSON.stringify(json);
		const url = new URL(baseUrl + path);
		if (controls.lang !== undefined) url.searchParams.set('lang', controls.lang);
		for (const [name, value] of Object.entries(query ?? {})) {
			if (value !== undefined) url.searchParams.set(name, String(value));
		}
		if (json === undefined && lookupField && (url.href.length > 8000 || url.searchParams.get(lookupField) !== lookupValue)) {
			json = { [lookupField]: lookupValue }; body = JSON.stringify(json); url.searchParams.delete(lookupField);
		}

		for (let attempt = 0; ; attempt++) {
			signal?.throwIfAborted();
			const controller = new AbortController();
			const onAbort = () => controller.abort(signal!.reason);
			signal?.addEventListener('abort', onAbort, { once: true });
			const timer = setTimeout(() => controller.abort(new DOMException('Request timed out', 'TimeoutError')), attemptTimeout);
			let retryDelay: number | null | undefined;
			try {
				let res: Response | undefined;
				try {
					res = await doFetch(url, {
						redirect: 'manual',
						...(body === undefined ? {} : { method: 'POST', body }),
						headers: { 'X-API-Key': key!, 'User-Agent': `parseapi-node/${VERSION}`, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers, 'X-API-Version': API_VERSION },
						signal: controller.signal,
					});
				} catch (error) {
					signal?.throwIfAborted();
					if (attempt >= retries) throw error;
				}
				signal?.throwIfAborted();
				if (res?.ok) {
					try {
						const result = await res.json() as T;
						signal?.throwIfAborted();
						return result;
					} catch (error) {
						signal?.throwIfAborted();
						if (error instanceof SyntaxError || attempt >= retries) throw error;
						res = undefined;
					}
				}
				if (res) retryDelay = retryDelayMs(attempt, res.headers.get('Retry-After'));
				if (res && RETRY_STATUS.has(res.status) && attempt < retries && retryDelay !== null) {
					await res.body?.cancel().catch(() => {});
				} else if (res) {
					let body: unknown;
					try {
						body = await res.json();
					} catch {
						controller.signal.throwIfAborted();
					}
					signal?.throwIfAborted();
					throw ParseAPIError.fromResponse(res.status, body, res.headers.get('Retry-After'));
				}
			} finally {
				clearTimeout(timer);
				signal?.removeEventListener('abort', onAbort);
			}
			await sleep(retryDelay ?? retryDelayMs(attempt, null)!, signal);
		}
	}

	const enc = encodeURIComponent;


	function elevationSamples(selector: 'points' | 'path', coordinates: Array<[number, number]> | string, opts?: ElevationOptions, samples?: number): Promise<ElevationLocations> {
		const value = typeof coordinates === 'string' ? coordinates : coordinates.map(([lat, lon]) => `${lat},${lon}`).join('|');
		// The query grammar uses plain decimals. JSON preserves small numeric
		// coordinates that JavaScript serializes with exponent notation.
		const numericJson = typeof coordinates !== 'string' && coordinates.some(point => point.some(value => /e/i.test(String(value))));
		const sampling = samples === undefined ? {} : { samples };
		const query = { [selector]: value, ...sampling };
		const url = new URL(baseUrl + '/elevation');
		for (const [name, value] of Object.entries(query)) url.searchParams.set(name, String(value));
		return !numericJson && url.href.length <= 8000
			? request('/elevation', query, undefined, opts)
			: request('/elevation', undefined, undefined, opts, { [selector]: coordinates, ...sampling });
	}

	function getTime(options?: TimeOptions): Promise<Time>;
	function getTime(timezone?: string, options?: TimeOptions): Promise<Time>;
	function getTime(input?: string | TimeOptions, options?: TimeOptions): Promise<Time> {
		const timezone = typeof input === 'string' ? input : undefined;
		const opts = typeof input === 'object' ? input : options;
		return request(timePath(timezone), { ...timeSource(timezone, opts), ...clockInstant(opts), to: timeTargets(opts?.targets, opts?.to), disambiguation: opts?.disambiguation }, undefined, opts);
	}

	function listTimeZones(options?: TimeZonesOptions): Promise<TimeZones>;
	function listTimeZones(query?: string, options?: TimeZonesOptions): Promise<TimeZones>;
	function listTimeZones(input?: string | TimeZonesOptions, options?: TimeZonesOptions): Promise<TimeZones> {
		const query = typeof input === 'string' ? input : undefined;
		const opts = typeof input === 'object' ? input : options;
		return request('/time/zones', { q: query, country: opts?.country, area: opts?.area, offset: opts?.offset, abbreviation: opts?.abbreviation, dst: opts?.dst === undefined ? undefined : String(opts.dst), observes_dst: opts?.observes_dst === undefined ? undefined : String(opts.observes_dst), ...clockInstant(opts), sort: opts?.sort }, undefined, opts);
	}

	function getCity(id: string, opts?: CityIdOptions): Promise<City> {
		return request(`/city/id/${enc(id)}`, {}, undefined, opts);
	}

	const nationalCompany: NationalCompanyLookup = (number, opts) =>
		request(`/company/${enc(number)}`, { country: opts?.country }, undefined, opts);

	function getCompany(id: string, opts?: CompanyIdOptions): Promise<CompanyProfile> {
		return request(`/company/id/${enc(id)}`, undefined, undefined, requestControls(opts));
	}

	function createTask(input: AgentTaskInput, requestId: string, opts?: RequestOptions): Promise<AgentTask> {
		return request('/agent/task', undefined, { 'Idempotency-Key': requestId }, opts, input);
	}

	const industry = Object.assign(
			(code: string, opts?: IndustryOptions): Promise<Industry> => request(`/industry/${enc(code)}`, undefined, undefined, opts),
			{
				search: (query: string, opts?: IndustrySearchOptions): Promise<IndustrySearch> =>
					request('/industry', { q: query, limit: opts?.limit }, undefined, opts),
			}
		);

	return {
		/** Create a bounded task. Reuse the same request ID and inputs on retries. */
		task: Object.assign(
			createTask,
			{
				create: createTask,
				get: (id: string, opts?: RequestOptions): Promise<AgentTask> => request(`/agent/task/${enc(id)}`, undefined, undefined, opts),
				cancel: (id: string, opts?: RequestOptions): Promise<AgentTask> => request(`/agent/task/${enc(id)}/cancel`, undefined, undefined, opts, {}),
				/** Reuse requestId with identical inputs to recover the saved result without another lookup or charge. */
				lookup: <T = unknown>(id: string, input: AgentTaskLookupInput, requestId: string, opts?: RequestOptions): Promise<AgentTaskResult<T>> =>
					request(`/agent/task/${enc(id)}/lookup`, undefined, { 'Idempotency-Key': requestId }, opts, input),
			}
		),
		/** Estimate task access, capacity and additional charges. Requires a secret key. Reserves no units or money and does not enforce the supplied budget. */
		preflight: (task: PreflightTask, opts?: RequestOptions): Promise<Preflight> =>
			request('/agent/preflight', undefined, undefined, opts, task),

		/** Look up an IP with the enrichment included in the plan. */
		ip: Object.assign(
			(ip: string, opts?: IpOptions): Promise<Ip> => request(`/ip/${enc(ip)}`, undefined, undefined, opts),
			{
				/** Look up the public IP making this request. On a server, this is the server's IP. */
				self: (opts?: IpSelfOptions): Promise<Ip> => request('/ip', undefined, undefined, opts),
			}
		),

		continent: Object.assign(
			(code: string, opts?: ContinentOptions): Promise<Continent> => request(`/continent/${enc(code)}`, undefined, undefined, opts),
			{
				list: (opts?: RequestOptions): Promise<Record<string, unknown>> => request(`/continent`, undefined, undefined, opts),
				countries: (code: string, opts?: ContinentCountriesOptions): Promise<ContinentCountries> => request(`/continent/${enc(code)}/countries`, undefined, undefined, opts),
			}
		),

		country: Object.assign(
			(code: string, opts?: CountryOptions): Promise<Country> => request(`/country/${enc(code)}`, undefined, undefined, opts),
			{
				list: (opts?: RequestOptions): Promise<Record<string, unknown>> => request(`/country`, undefined, undefined, opts),
				states: (code: string, opts?: CountryStatesOptions): Promise<CountryStates> => request(`/country/${enc(code)}/states`, undefined, undefined, opts),
			}
		),

		state: Object.assign(
			(code: string, opts?: StateOptions): Promise<State> =>
				request(`/state/${enc(code)}`, { country: opts?.country }, undefined, opts),
			{
				counties: (code: string, opts?: StateCountiesOptions): Promise<StateCounties> =>
					request(`/state/${enc(code)}/counties`, { country: opts?.country }, undefined, opts),
				/** @deprecated Use counties. The result uses counties/county on API 2.2. */
				districts: (code: string, opts?: StateDistrictsOptions): Promise<StateCounties> =>
					request(`/state/${enc(code)}/districts`, { country: opts?.country }, undefined, opts),
			}
		),

		county: (code: string, opts?: CountyOptions): Promise<County> =>
			request(`/county/${enc(code)}`, { country: opts?.country, state: opts?.state }, undefined, opts),
		/** @deprecated Use county. The result uses county on API 2.2. */
		district: (code: string, opts?: DistrictOptions): Promise<County> =>
			request(`/district/${enc(code)}`, { country: opts?.country, state: opts?.state }, undefined, opts),

		city: Object.assign(
			((name: string, opts?: CityOptions): Promise<City> =>
				request(`/city/${enc(name)}`, { ...cityScopeQuery(opts), aliases: opts?.aliases ? 'true' : undefined, ambiguity: opts?.ambiguity }, undefined, opts)) as CityLookupCall,
			{
				get: getCity as CityIdCall,
				id: getCity as CityIdCall,
				search: (async (query: string, opts?: CitySearchOptions): Promise<CitySearch> => {
					const spelling = opts?.match !== undefined || opts?.maxDistance !== undefined;
					return request<CitySearch>(spelling ? '/city/search' : '/city', { q: query, match: opts?.match, max_distance: opts?.maxDistance, ...cityScopeQuery(opts), ...cityCollectionQuery(opts), aliases: opts?.aliases ? 'true' : undefined, limit: opts?.limit }, undefined, opts);
				}) as CitySearchCall,
				/** Follow the next path until it is null. */
				list: (opts?: CityListOptions): Promise<CityList> => request('/city', { ...cityScopeQuery(opts), ...cityCollectionQuery(opts), limit: opts?.limit }, undefined, opts),
				nearbyCoordinates: (lat: number, lon: number, opts?: CityNearbyCoordinatesOptions): Promise<CityNearbyCoordinates> => request('/city', {
					lat, lon, nearby: 'true', radius: opts?.radius, unit: opts?.unit,
					...cityScopeQuery(opts), ...cityCollectionQuery(opts), limit: opts?.limit,
				}, undefined, opts),
				nearest: ((lat: number, lon: number, opts?: CityNearestOptions): Promise<CityNearest> => request('/city', { lat, lon, ...cityScopeQuery(opts) }, undefined, opts)) as CityNearestCall,
				nearby: ((name: string | { id: string } | { city: string }, opts?: CityNearbyOptions): Promise<CityNearby> =>
					typeof name === 'object'
						? request(`/city/id/${enc('city' in name ? name.city : name.id)}/nearby`, { radius: opts?.radius, unit: opts?.unit, limit: opts?.limit, type: opts?.type, level: opts?.level, ...cityCollectionQuery(opts) }, undefined, opts)
						: request(`/city/${enc(name)}/nearby`, {
						radius: opts?.radius, unit: opts?.unit, ...cityScopeQuery(opts), ...cityCollectionQuery(opts),
						aliases: opts?.aliases ? 'true' : undefined, ambiguity: opts?.ambiguity, limit: opts?.limit }, undefined, opts)) as CityNearbyCall,
				/** Reviewed immediate children; coverage is partial. */
				children: (id: string, opts?: CityRelationsOptions): Promise<CityRelations> => request(`/city/id/${enc(id)}/children`, { limit: opts?.limit, cursor: opts?.cursor }, undefined, opts),
				/** Immediate parent first, following only reviewed parent facts. */
				ancestors: (id: string, opts?: CityAncestorsOptions): Promise<CityRelations> => request(`/city/id/${enc(id)}/ancestors`, {}, undefined, opts),
				siblings: (id: string, opts?: CityRelationsOptions): Promise<CityRelations> => request(`/city/id/${enc(id)}/siblings`, { limit: opts?.limit, cursor: opts?.cursor }, undefined, opts),
				/** Great-circle distance between stored centers, not travel distance or containment. */
				distance: (from: string, to: string, opts?: CityDistanceOptions): Promise<CityDistance> => request(`/city/id/${enc(from)}/distance/${enc(to)}`, undefined, undefined, opts),
			}
		),

		/** Look up a postal area. Pass country when known. Check nullable latitude/longitude before another location lookup. */
		postal: Object.assign(
			(code: string, opts?: PostalOptions): Promise<Postal> =>
				request(`/postal/${enc(code)}`, { country: opts?.country }, undefined, opts),
			{
				nearby: (
					code: string,
					opts?: PostalNearbyOptions
				): Promise<PostalNearby> =>
					request(`/postal/${enc(code)}/nearby`, {
						country: opts?.country,
						radius: opts?.radius,
						unit: opts?.unit }, undefined, opts),
				distance: (from: string, to: string, opts?: PostalDistanceOptions): Promise<PostalDistance> =>
					request(`/postal/${enc(from)}/distance/${enc(to)}`, { country: opts?.country }, undefined, opts),
			}
		),

		address: Object.assign(
			(address: string, opts?: AddressOptions): Promise<Address> =>
				request(`/address/${enc(address)}`, { country: opts?.country }, undefined, opts),
			{
				/** Find address suggestions using the context supplied. Prefer postal, or city and state, from the form. ip is an optional end-user locality hint for server-side calls. An empty result has reason more_input, missing_context or no_matches. Suggestions have reason null. Operational failures are errors. */
				search: (query: string, opts?: AddressSearchOptions): Promise<AddressSearch> =>
					request('/address', { q: query, country: opts?.country, postal: opts?.postal, city: opts?.city, state: opts?.state, ip: opts?.ip }, undefined, opts),
			}
		),

		company: Object.assign(
			nationalCompany,
			{
				domain: (domain: string, opts?: RequestOptions): Promise<CompanyProfile> => request(`/company/domain/${enc(domain)}`, undefined, undefined, opts),
				ticker: (ticker: string, opts?: RequestOptions & { exchange?: string }): Promise<CompanyProfile> => request(`/company/ticker/${enc(ticker)}`, { exchange: opts?.exchange }, undefined, opts),
				cik: (cik: string, opts?: RequestOptions): Promise<CompanyProfile> => request(`/company/cik/${enc(cik)}`, undefined, undefined, opts),
				/** Look up a stable directory ID. Requested deep belongs to this profile. */
				get: getCompany,
				id: getCompany,
				/** Return candidates without selecting a match. Use one selector, country, exact industry, filters. */
				search: (opts: CompanySearchOptions): Promise<CompanySearch> =>
					request('/company', { q: opts.query, domain: opts.domain, ticker: opts.ticker, identifier: opts.identifier, country: opts.country, industry: opts.industry, industry_type: opts.industry_type, exchange: opts.exchange, authority: opts.authority, limit: opts.limit, cursor: opts.cursor }, undefined, requestControls(opts)),
			}
		),

		/**
		 * Parse an email and check its format and domain.
		 * `deep: true` explicitly requests a metered deliverability check using included checks or enabled on-demand usage.
		 * Deep checks default to one attempt. An explicit retry count can repeat paid usage.
		 */
		email: Object.assign(
			(email: string, opts?: EmailOptions): Promise<Email> => opts?.deep ? request('/email/verify', { email }, undefined, opts) : request(`/email/${enc(email)}`, undefined, undefined, opts),
			{ verify: (email: string, opts?: RequestOptions): Promise<EmailVerification> => request('/email/verify', { email }, undefined, opts) }
		),

		/** Parse a phone number and its formats. Pass country for national numbers when needed. Deep adds numbering-plan geography. */
		phone: (number: string, opts?: PhoneOptions): Promise<Phone> =>
			request(`/phone/${enc(number)}`, { country: opts?.country }, undefined, opts),

		/** Request a metered carrier lookup. No automatic retries by default. */
		carrier: (number: string, opts?: CarrierOptions): Promise<Carrier> =>
			request(`/carrier/${enc(number)}`, { country: opts?.country }, undefined, opts),

		/** Request a metered caller-name lookup for a NANP number. No automatic retries by default. */
		caller: (number: string, opts?: CallerOptions): Promise<Caller> =>
			request(`/caller/${enc(number)}`, { country: opts?.country }, undefined, opts),

		/** Look up phone status at the last check. Read assigned and reachable for the last check. Cached results may be returned. Null means unconfirmed. This check includes network diagnostics within the same metered lookup. No automatic retries by default. */
		hlr: (number: string, opts?: HlrOptions): Promise<Hlr> =>
			request(`/hlr/${enc(number)}`, { country: opts?.country }, undefined, opts),

		/** Identify technologies in static homepage HTML and response headers. */
		stack: (domain: string, opts?: StackOptions): Promise<Stack> =>
			request(`/stack/${enc(domain)}`, { pretty: opts?.pretty }, undefined, opts),

		/** Check the registrable domain for a hostname. Every plan includes available registration details. Use registered for the verdict and check registration before reading individual details. */
		domain: (domain: string, opts?: DomainOptions): Promise<Domain> =>
			request(`/domain/${enc(domain)}`, undefined, undefined, opts),

		asn: (asn: string | number, opts?: AsnOptions): Promise<Asn> => request(`/asn/${enc(asn)}`, undefined, undefined, opts),

		/** Look up a 2-11 digit card prefix. Keep leading zeros in the input string. */
		card: async (bin: string, opts?: CardOptions): Promise<Card> => {
			if (typeof bin !== 'string' || bin.length > 64 || !/^[0-9]{2,11}$/.test(bin.replace(/[ \t\r\n-]/g, ''))) {
				throw new TypeError('parseAPI: Card requires a string containing 2 to 11 digits. Send a prefix only.');
			}
			return request(`/card/${enc(bin)}`, undefined, undefined, opts);
		},

		/** Look up DNS records with TTLs. Type selects the question and may include its CNAME chain. Pooled on every plan. */
		dns: (domain: string, opts?: DnsOptions): Promise<Dns> =>
			request(`/dns/${enc(domain)}`, { type: opts?.type }, undefined, opts),

		mx: (domain: string, opts?: MxOptions): Promise<Mx> => request(`/mx/${enc(domain)}`, undefined, undefined, opts),

		useragent: (ua: string, opts?: UseragentOptions): Promise<Useragent> =>
			request('/useragent', { ua }, undefined, opts),

		/** US NAICS 2022 definitions and hierarchy. */
		industry,
		/** Compatibility name for industry. */
		naics: industry,

		language: Object.assign(
			(code: string, opts?: LanguageOptions): Promise<Language> => request(`/language/${enc(code)}`, undefined, undefined, opts),
			{
				detect: (text: string, opts?: RequestOptions): Promise<Record<string, unknown>> => request(`/language/detect`, { text: text }, undefined, opts),
			}
		),
		account: (opts?: RequestOptions): Promise<Record<string, unknown>> => request(`/account`, undefined, undefined, opts),


		name: (name: string, opts?: NameOptions): Promise<Name> => request(`/name/${enc(name)}`, { country: opts?.country, name_locale: opts?.name_locale }, undefined, opts),

		/** Current local time, UTC by default. With to, offsetless at is source wall time. */
		time: Object.assign(
			getTime,
			{
				/** Search serving timezone IDs. Omit query to list all. */
				zones: listTimeZones,
				at: (lat: number, lon: number, opts?: TimeAtOptions): Promise<Time> =>
					request('/time', { lat, lon, ...clockInstant(opts), to: timeTargets(opts?.targets, opts?.to), disambiguation: opts?.disambiguation }, undefined, opts),
			}
		),

		timezone: Object.assign(
			(id: string, opts?: TimezoneOptions): Promise<Timezone> =>
				request(`/timezone/${enc(id)}`, { ...clockInstant(opts), to: timeTargets(undefined, opts?.to) }, undefined, opts),
			{
				at: (lat: number, lon: number, opts?: TimezoneAtOptions): Promise<Timezone> =>
					request('/timezone', { lat, lon, ...clockInstant(opts), to: timeTargets(undefined, opts?.to) }, undefined, opts),
			}
		),

		date: Object.assign(
			(date: string, opts?: DateOptions): Promise<DateInfo> =>
				request(`/date/${enc(date)}`, { format: opts?.format, to: opts?.to }, undefined, opts),
			{
				today: (opts?: DateTodayOptions): Promise<DateInfo> => request('/date', { to: opts?.to }, undefined, opts),
			}
		),

		holiday: Object.assign(
			(country: string, opts?: HolidayOptions): Promise<HolidayYear> =>
				request(`/holiday/${enc(country)}`, { year: opts?.year }, undefined, opts),
			{
				calendar: (country: string, year: number, opts?: RequestOptions & { region?: string }): Promise<Record<string, unknown>> => request(`/holiday/${enc(country)}/calendar`, { year: year, region: opts?.region }, undefined, opts),
				range: (country: string, fromDate: string, toDate: string, opts?: RequestOptions & { region?: string }): Promise<Record<string, unknown>> => request(`/holiday/${enc(country)}/range`, { from: fromDate, to: toDate, region: opts?.region }, undefined, opts),
				workdays: (country: string, fromDate: string, toDate: string, weekend: string, opts?: RequestOptions & { region?: string }): Promise<Record<string, unknown>> => request(`/holiday/${enc(country)}/workdays`, { from: fromDate, to: toDate, weekend: weekend, region: opts?.region }, undefined, opts),
				businessDate: (country: string, startDate: string, businessDays: number, weekend: string, opts?: RequestOptions & { region?: string }): Promise<Record<string, unknown>> => request(`/holiday/${enc(country)}/business-date`, { start_date: startDate, business_days: businessDays, weekend: weekend, region: opts?.region }, undefined, opts),
				month: (country: string, month: string, opts?: HolidayDateOptions): Promise<HolidayYear> =>
					request(`/holiday/${enc(country)}/${enc(month)}`, undefined, undefined, opts),
				date: (country: string, date: string, opts?: HolidayDateOptions): Promise<HolidayDate> =>
					request(`/holiday/${enc(country)}/${enc(date)}`, undefined, undefined, opts),
			}
		),

		elevation: Object.assign(
			(lat: number, lon: number, opts?: ElevationOptions): Promise<Elevation> => request('/elevation', { lat, lon }, undefined, opts),
			{
				/** Sample up to 512 coordinates in order. Accepts lat/lon tuples, a pipe list, or an enc: Google polyline. Long URLs use JSON POST automatically. */
				points: (points: Array<[number, number]> | string, opts?: ElevationOptions): Promise<ElevationLocations> =>
					elevationSamples('points', points, opts),
				/** Sample a path at 2-512 evenly spaced great-circle distances, including both endpoints. Accepts 2-512 vertices as lat/lon tuples, a pipe list, or an enc: Google polyline. Long URLs use JSON POST automatically. */
				path: (path: Array<[number, number]> | string, samples: number, opts?: ElevationOptions): Promise<ElevationLocations> =>
					elevationSamples('path', path, opts, samples),
			}
		),

		/** Resolve the country, state, county and timezone at coordinates. Eligible plans include terrain, compact nearest-city context and supported electoral detail on paid plans; existing accounts retain their current Deep access. The timezone ID stays in core. The nearest city is null when none is within 200 km. */
		point: (lat: number, lon: number, opts?: PointOptions): Promise<Point> =>
			request('/point', { lat, lon }, undefined, opts),

		/** Get current conditions in metric and imperial units. Eligible plans include specialist current measurements, forecasts and related detail. A date selects a past UTC day (YYYY-MM-DD) in history alongside current conditions. */
		weather: (lat: number, lon: number, opts?: WeatherOptions): Promise<Weather> =>
			request('/weather', { lat, lon, date: opts?.date }, undefined, opts),

		emoji: Object.assign(
			(emoji: string, opts?: EmojiOptions): Promise<Emoji> => request(`/emoji/${enc(emoji)}`, { shortcode_source: opts?.shortcodeSource }, undefined, opts),
			{
				search: (query: string, opts?: EmojiSearchOptions): Promise<EmojiSearch> =>
					request('/emoji', { q: query, ...emojiFilters(opts) }, undefined, opts),
				browse: (opts?: EmojiBrowseOptions): Promise<EmojiBrowse> =>
					request('/emoji', { ...emojiFilters(opts) }, undefined, opts),
				categories: (opts?: RequestOptions): Promise<EmojiCategories> =>
					request('/emoji/categories', undefined, undefined, requestControls(opts)),
				convert: (text: string, opts: EmojiConvertOptions): Promise<EmojiConversion> =>
					request('/emoji/convert', { text, direction: opts.direction, shortcode_source: opts.shortcodeSource ?? 'cldr' }, undefined, opts),
				/** Extract complete sequences. Positions use UTF-16 code units; end is exclusive. */
				catalog: (opts?: EmojiCatalogOptions): Promise<EmojiCatalogData> =>
					request('/emoji/catalog', { ...emojiFilters(opts) }, undefined, opts),
				parse: (text: string, opts?: EmojiParseOptions): Promise<EmojiParse> =>
					request('/emoji/parse', { text }, undefined, opts),
			}
		),

		currency: Object.assign(
			(code: string, opts?: CurrencyOptions): Promise<Currency> => request(`/currency/${enc(code)}`, undefined, undefined, opts),
			{
				rate: (
					base: string,
					quote: string,
					opts?: CurrencyRateOptions
				): Promise<CurrencyRate> =>
					request(`/currency/${enc(base)}/${enc(quote)}`, {
						date: opts?.date,
						amount: opts?.amount,
					}, undefined, opts),
			}
		),
};
}

export type ParseAPIClient = ReturnType<typeof parseAPI>;

function emojiFilters(opts?: EmojiSearchOptions): Query {
	return { limit: opts?.limit, category: opts?.category, subcategory: opts?.subcategory, version: opts?.version, max_version: opts?.maxVersion, include_skin_tones: opts?.includeSkinTones, offset: opts?.offset };
}


function timeSource(timezone: string | undefined, options: TimeOptions = {}): Record<string, string | undefined> {
	const values = { ip: options.ip, city: options.city, country: options.country, state: options.state, iata: options.iata, icao: options.icao, unlocode: options.unlocode, address: options.address };
	const primary = [options.ip, options.city, options.iata, options.icao, options.unlocode, options.address].filter(value => value !== undefined);
	const present = Object.values(values).some(value => value !== undefined);
	if (Object.values(values).some(value => value !== undefined && (typeof value !== 'string' || !value.trim())) ||
		(timezone !== undefined && present) || primary.length > 1 ||
		(options.country !== undefined && primary.length > 0 && options.city === undefined && options.address === undefined) ||
		(options.state !== undefined && ((options.city === undefined && options.address === undefined) || options.country === undefined)) ||
		(options.address !== undefined && options.country === undefined)) throw new TypeError('Pass one Time source, using country only with city or address and state only with city or address and country.');
	return values;
}

function timePath(timezone: string | undefined): string {
	if (timezone !== undefined && ['zones', 'help'].includes(timezone.trim().toLowerCase())) throw new TypeError('Time source must be an IANA timezone ID. Use timezone discovery to list IDs.');
	return timezone === undefined ? '/time' : `/time/${encodeURIComponent(timezone)}`;
}

function clockInstant(opts?: { datetime?: string; at?: string }): Query {
	return { datetime: opts?.datetime ?? opts?.at };
}

function timeTargets(targets: readonly string[] | undefined, to: string | readonly string[] | undefined): string | undefined {
 if (targets === undefined) {
  if (typeof to === 'string' || to === undefined) return to;
  targets = to;
  to = undefined;
 }
	if (to !== undefined || !Array.isArray(targets) || targets.length < 1 || targets.length > 10 || Array.from(targets).some(zone => typeof zone !== 'string' || !zone.trim() || zone.includes(','))) {
		throw new TypeError('Time targets requires 1 to 10 timezone IDs and cannot be combined with to.');
	}
	return targets.join(',');
}

/** Existing NAICS options remain source compatible. */
export type NaicsOptions = IndustryOptions;
export type NaicsSearchOptions = IndustrySearchOptions;


export type CityScopeOptions = { country?: string; state?: string; type?: string; level?: CityLevel;
	/** @deprecated Use level. */
	grain?: CityGrain; hierarchy?: boolean };

export type CityResponseOptions = { romanized?: boolean };

export type CityCollectionFilters = {
	minPopulation?: number; maxPopulation?: number; minElevation?: number; maxElevation?: number;
	countries?: string | readonly string[]; excludeCountries?: string | readonly string[];
	timezones?: string | readonly string[];
	/** Center-coordinate box: west,south,east,north. West > east crosses the date line. */
	bbox?: string;
};

export type CityPagingOptions = {
	/** @deprecated City returns next automatically. */
	page?: boolean;
	cursor?: string;
};

export type CitySort = string;

export type CityListOptions = LanguageOption & CityScopeOptions & CityCollectionFilters & CityResponseOptions & {
	limit?: number; cursor?: string; sort?: CitySort;
} & DeepOption & RequestOptions;

export type CityNearbyCoordinatesOptions = LanguageOption & CityScopeOptions & CityCollectionFilters & CityResponseOptions & {
	radius?: number; unit?: 'km' | 'mi'; limit?: number; cursor?: string; sort?: CitySort;
} & DeepOption & RequestOptions;

export type CityRelationsOptions = LanguageOption & CityResponseOptions & { limit?: number; cursor?: string; hierarchy?: boolean } & DeepOption & RequestOptions;

export type CityAncestorsOptions = Omit<CityRelationsOptions, 'limit' | 'cursor'>;

export type CityDistanceOptions = RequestOptions;


export interface CityLookupCall { (name: string, opts?: CityOptions): Promise<City>; }
export interface CityIdCall { (id: string, opts?: CityIdOptions): Promise<City>; }
export interface CityNearestCall { (lat: number, lon: number, opts?: CityNearestOptions): Promise<CityNearest>; }
export interface CitySearchCall { (query: string, opts?: CitySearchOptions): Promise<CitySearch>; }
export interface CityNearbyCall {
	(name: string, opts?: CityNearbyOptions): Promise<CityNearby>;
	(city: { id: string } | { city: string }, opts?: Pick<CityNearbyOptions, 'radius' | 'unit' | 'limit' | 'type' | 'level' | 'sort' | keyof CityCollectionFilters | keyof CityPagingOptions | keyof LanguageOption | keyof RequestOptions>): Promise<CityNearby>;
}


function cityCsv(value?: string | readonly string[]): string | undefined { return typeof value === 'string' ? value : value?.join(','); }

function cityScopeQuery(opts?: CityScopeOptions): Query {
	return { country: opts?.country, state: opts?.state, type: opts?.type, level: opts?.level ?? opts?.grain };
}

function cityCollectionQuery(opts?: CityCollectionFilters & { cursor?: string; sort?: string }): Query {
	return { min_population: opts?.minPopulation, max_population: opts?.maxPopulation, min_elevation: opts?.minElevation, max_elevation: opts?.maxElevation,
		countries: cityCsv(opts?.countries), exclude_countries: cityCsv(opts?.excludeCountries), timezones: cityCsv(opts?.timezones), bbox: opts?.bbox,
		cursor: opts?.cursor, sort: opts?.sort };
}

export type CurrencyOptions = LanguageOption & DeepOption & RequestOptions;

export type CurrencyRateOptions = { date?: string; amount?: number } & RequestOptions;
