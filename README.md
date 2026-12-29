# ParseAPI for Node.js and TypeScript

[![ParseAPI response times](https://parseapi.com/badge/speed.svg)](https://parseapi.com/pulse)

Validate email addresses, format phone numbers, look up locations and identify devices.

[Setup](https://parseapi.com/integrate/node) | [Examples](#calls) | [API reference](https://parseapi.com/docs) | [Upgrades](#api-versions)

## HTTP 2.6.0

This release selects HTTP 2.6.0. For a hostname such as `mail.google.com`, the Domain lookup returns `google.com` and the subdomain `mail`. Registration details can be null. Keep your original hostname if you need to match a result to your input. Holiday calendar JSON no longer includes source lists on date relationships.

Use the `registered` field for the verdict. Only read the registrar when details are available.

```ts
const result = await parse.domain('mail.google.com');
const { domain, subdomain, registered } = result;
const registrar = result.registration?.registrar ?? null;
```


## Install

```bash
npm install @parseapi/sdk@1.19.0
```

Use Node.js 18 or later. Set `PARSEAPI_KEY` to your [secret API key](https://parseapi.com/dashboard/keys).

Save the example as `lookup.mjs` and run `node lookup.mjs`.

## Fill in the city and state

A customer enters ZIP code `28202`. Your form can suggest **Charlotte, NC** and leave both fields editable.

```javascript
import { parseAPI } from '@parseapi/sdk';

const parse = parseAPI();
const place = await parse.postal('28202', { country: 'US' });

if (place.city_name && place.state) {
  console.log(`${place.city_name}, ${place.state}`);
}
```

Display `city_name`. Use `city` for a [City lookup](https://parseapi.com/docs/city) when the key is available.

## Weather from a postal code

Reuse the coordinates from the postal code lookup. Append this to the example above.

```javascript
if (place.latitude != null && place.longitude != null) {
  const weather = await parse.weather(place.latitude, place.longitude);
  console.log(weather);
}
```

This makes one Postal request and, if both coordinates are available, one Weather request. [Retries can count toward usage](#options).

## Task preflight

Use a secret key to estimate access, advisory capacity and additional charges before a task. Preflight is available from API 2.0 onward.

```ts
const estimate = await parse.preflight({
  operations: [{ operation: 'email_verify', count: 100 }],
  budget_usd: '2.50',
});
console.log(estimate.permitted, estimate.cost, estimate.capacity, estimate.budget);
```

Use `email` for basic checks and `email_verify` for metered mailbox verification. Preflight accepts up to 20 rows and 100,000 total lookups. Supply operation counts without personal data or lookup inputs. Monetary values use decimal strings. The maximum assumes included Email checks are exhausted. The projection uses currently unallocated included checks. Rates come from the credential's accepted terms.

Check `permitted`, `cost.status`, `capacity` and the optional `budget.within_maximum` together. Unknown values remain null. Capacity can change with concurrent work. Preflight reserves no units or money, performs no paid checks and does not enforce the supplied budget. It uses the normal request rate limit. Estimates allow up to three attempts per ordinary lookup and one per metered lookup. Extra retries or calls require a new estimate. Subscription fees, tax and model costs are excluded.

## Bulk files

Use `createBulkClient` for whole files. It uses the website origin separately from the lookup client's API origin.

```ts
import { createBulkClient } from '@parseapi/sdk';

const bulk = createBulkClient(process.env.PARSEAPI_KEY);
const upload = await bulk.prepareUpload({ filename: 'customers.csv', file_size: csvBytes.byteLength });
await fetch(upload.upload_url, {
  method: 'PUT', headers: upload.upload_headers, body: csvBytes,
});
await bulk.preview(upload.id); // Confirm the completed upload and request analysis.
const progress = await bulk.status(upload.id);
```

`csvBytes` comes from your application. Convert Excel or Numbers to CSV before creating the upload. File contents transfer directly to private storage and are never sent through MCP.

Analysis may take time. Poll `status` until `job.status` is `quoted`. Then call `bulk.preview(id, { checks: ['email', 'phone', 'ip'] })` to select operations present in the file, or omit `checks` to retain the detected selection. A changed selection requests analysis again. Repeat status and preview until the response includes a current `quote`.

After the user approves the work and maximum USD cost, call `bulk.start(id, { quote_id: preview.quote.id, max_cost_cents })`. The server enforces that ceiling and returns any payment or setup action. A positive ceiling does not authorize a saved-card charge. Reuse the same job and quote when recovering a start request.

When processing finishes, `bulk.result(id)` returns a short-lived private `download_url`. Fetch that URL directly without adding an API key header. All methods return bounded JSON metadata and preserve nullable and future server fields. They never retry automatically. If upload creation has an uncertain outcome, check the account before creating another job.

Existing Bulk job URLs remain shareable. Treat job IDs and download URLs as file-access capabilities.

Options are `webUrl`, `timeoutMs` and `fetch`. `PARSEAPI_WEB_URL` can set the website origin. HTTPS origins and HTTP loopback origins are accepted. Lookup `baseUrl` and `PARSEAPI_BASE_URL` stay independent.

## Create a task

Use the same request ID and inputs when retrying creation. The budget applies to lookups made through the task.

```ts
const requestId = crypto.randomUUID();
const task = await parse.task.create({
  operations: [{ operation: 'carrier', count: 2 }],
  budget_usd: '1.00',
}, requestId);
```

The existing `parse.task(input, requestId)` and `bulk.upload(input)` calls remain available.

## Supply the context you know

Pass `country` when a postal code or national phone number needs disambiguation. A complete international phone number already carries its country context. For a numeric date such as `03/04/2026`, supply the intended `format`. Defaults resolve what the input establishes. Ambiguous input needs your context.

Results are plain data. Pass a returned code or coordinate to another operation when the task needs it. Check nullable values before composing the next call.

Name includes flat `short`, `directory`, and `initials` fields beside `gender`. `name_locale` selects CLDR formatting rules and defaults to `en`. It changes formatting only. Country remains gender context, and unavailable formatting is null. Older responses may omit these fields.

## Display language

Use `lang` to request translated display names for a single lookup.

```ts
const country = await parse.country('DE', { lang: 'fr' });
// country: 'DE', name: 'Allemagne', name_local: 'Deutschland'
```

Only supported display fields change. Missing translations keep their source
names. IDs, native-name fields, numeric facts, Date input `format`, and
input `locale` retain their meaning. Omitting `lang` preserves the existing
behavior and does not inherit a previous request's choice.

## ISO identifiers

Country uses `iso_alpha3` and `iso_numeric`, State uses the full
`iso_code` code such as `US-CA`, Language uses `iso_alpha3`, and Currency
uses `iso_numeric`. Primary `country`, `state`, `language` and `currency` codes
keep their meaning. Results retain the selected API contract's exact keys,
values, nulls and nesting. Earlier server contracts retain their earlier ISO
spellings. Use the existing lookup methods for each resource.

## Calls

Search the company directory, then refetch an ID you have chosen:

```ts
const candidates = await parse.company.search({ query: 'Cloudflare', country: 'US' });
// After the caller chooses a candidate, retain its company key for later lookups.
const chosenId = 'co_xw3f22es6cjq';
const company = await parse.company.get(chosenId);
```

Company search accepts at most one of `query`, `domain`, `ticker`, or `identifier`, or discovers candidates using country or exact industry filters.
Use `exchange` with a ticker, or `authority` with an identifier. `country`, `limit`
narrow the search. The returned `next` path includes the filters and cursor for the next page. Each result has its own
`match` and plan-specific profile fields. The SDK returns all candidates without choosing one.
Directory methods accept `signal`, `timeoutMs` and `retries`, and omit `lang`.
Directory Deep adds detail on paid plans in the same pooled request. Existing accounts retain their current Deep access.

National company-number lookup is retired. Search the directory and use the selected company ID for future lookups.

Company directory social profiles include `platform` and `url`. Known handles are included when available; unknown handles may be omitted or returned as null by older servers. Phone and email records use `type` for the source-reported purpose. Earlier response fields remain readable by the client.

Empty listings do not establish
private ownership. Deep source entries attribute selected enrichment fields, and
logo URLs are returned without fetching images. Use `company.search()` to find a company and `company.get(id)` for its profile.

Discovery example: `await parse.company.search({ country: 'US', industry: '0700', industry_type: 'sic' });`

Pass `industry` as a four-digit SIC string such as `0700` to preserve leading zeros. With API 2.6, `industry_type` is optional. If supplied, it must be `sic` and requires `industry`. Country-only discovery is also supported. Filters intersect and may narrow an existing selector. Country matches the profile country, not a headquarters or operating-presence claim. Unknown values do not match a requested filter. Filter-only candidates use `match.field: "filters"` and `match.value: null`; reuse the same filters and limit with a returned cursor.

One method per endpoint, named after the route.

```ts
await parse.ip('8.8.8.8');
await parse.ip.self();
await parse.email('hello@example.com');
await parse.card('424242');
await parse.phone('+12025550123');
await parse.carrier('+12025550123');
await parse.caller('+12025550123');
await parse.hlr('+447700900123');
await parse.postal('SW1A 1AA');
await parse.postal('28202', { country: 'US' });
await parse.postal.nearby('28202', { country: 'US', radius: 40 });
await parse.postal.distance('28202', '10001', { country: 'US' });
await parse.address('1600 Pennsylvania Ave NW, Washington DC', { country: 'US' });
await parse.address.search('1600 Pennsylvania', { country: 'US', postal: '20500' });
await parse.company.get('co_xw3f22es6cjq');
await parse.company.search({ domain: 'cloudflare.com' });
await parse.company.search({ ticker: 'NET', exchange: 'NYSE' });
await parse.company.search({ identifier: '0001477333', authority: 'SEC' });
await parse.city('charlotte', { country: 'US', state: 'NC' });
await parse.city.get('city_mb8mbqrkz8zb');
await parse.city.search('char', { country: 'US', limit: 10 });
await parse.city.nearest(35.2271, -80.8431);
await parse.city.nearby('denver', { radius: 8, unit: 'mi' });
await parse.country('US');
await parse.country.states('US');
await parse.state('colorado');
await parse.state('NC', { country: 'US' });
await parse.state.counties('NC', { country: 'US' });
await parse.county('37081');
await parse.county('guilford county');
await parse.continent('NA');
await parse.continent.countries('NA');
await parse.currency('USD');
await parse.currency.rate('USD', 'EUR');
await parse.language('en');
await parse.name('ALEX MORGAN');
await parse.name('Andrea', { country: 'IT' });
await parse.name('Robert James Smith', { name_locale: 'en' });
await parse.time(); // UTC now
await parse.time('America/New_York');
await parse.time('America/New_York', { datetime: '2026-09-05T15:00:00', to: 'Asia/Tokyo' });
await parse.time.at(40.7128, -74.006);
await parse.date('03/04/2026', { format: 'mdy' });
await parse.date.today();
await parse.holiday('US', { year: 2026 });
await parse.holiday.date('US', '2026-12-25');
await parse.elevation(35.2271, -80.8431);
await parse.elevation.points([[35.2271, -80.8431], [40.7128, -74.006]]);
await parse.elevation.path([[35.2271, -80.8431], [35.5951, -82.5515]], 100);
await parse.point(36.0726, -79.792);
await parse.weather(40.7128, -74.006);
await parse.domain('example.com');
await parse.asn('AS13335');
await parse.mx('example.com');
await parse.dns('example.com');
await parse.dns('_dmarc.example.com', { type: 'TXT' });
await parse.useragent(uaString);
await parse.industry('541511');
await parse.industry.search('coffee shop', { limit: 5 });
await parse.emoji('rocket');
await parse.emoji.search('fire');
```

The existing NAICS lookup and search methods remain available as compatibility names for Industry.

Industry paid deep records include classification `exclusions`, each with a description and linked codes. Generic exclusions can have no linked codes. Omitted or null exclusions in older responses remain unknown. Search results also include `match`: the matched `field` (`name`, `term` or `naics`) and `text`, plus `corrections` with `from` and `to` tokens for typo fallback. Corrections are empty for exact, plural and prefix matches. Direct code lookups omit `match`. Older responses may omit it.

Responses are typed, plain JSON data. `country.states('US')` requests the states directly; it does not fetch a country first. Optional arguments go in the final options object, so new options can be added without changing your existing calls.

DNS uses pooled requests on every plan. Omit `type` to check A, AAAA, CNAME, MX, NS, TXT, SOA, CAA, SRV and PTR. Records contain `name`, `type`, `ttl` in seconds and a DNS presentation `value`. TXT values retain quoting and chunk boundaries. A selected question can include its CNAME chain. Empty records mean no records. Lookup failures remain errors.

## More lookups in 2.6

- `continent.list`, `country.list`, `account` list continents, list countries and read account usage.
- `company.domain`, `company.ticker`, `company.cik` return a Company profile. Keep CIK as text to preserve leading zeros. Supply an exchange for ambiguous tickers.
- `language.detect` sends short text by GET and switches to a JSON POST for long URLs.
- `holiday.calendar`, `holiday.range`, `holiday.workdays`, `holiday.businessDate` return JSON. Supply a year for calendars, ISO dates for ranges and an explicit weekend such as `0,6` for workdays and business dates.
- `preflight`, `task.create`, `task.get`, `task.cancel`, `task.lookup` estimate, create, inspect, cancel and use a bounded task. Preflight reserves nothing. Obtain approval for paid work. Use a new request ID per creation or lookup and reuse it only for identical retries.

## Elevation

`elevation(lat, lon)` returns one sample with meters, feet and grid resolution in meters. `elevation.points(...)` accepts up to 512 `[lat, lon]` pairs, a `lat,lon|lat,lon` string, or `enc:` followed by a Google encoded polyline. Its `points` array preserves input order and duplicate coordinates. Unknown samples stay null, and negative elevations and known zero values are preserved. Each list uses one pooled request. The SDK automatically uses JSON POST for long URLs and numeric coordinates that JavaScript expresses in exponent notation.

`elevation.path(path, samples)` accepts the same input formats with 2-512 path vertices and a required integer sample count from 2 to 512. Its `points` array includes both endpoints, with samples spaced uniformly by cumulative great-circle distance along the path. Each segment follows the shortest arc. A segment with antipodal endpoints is rejected because it does not define a unique arc. Path sampling uses one pooled request and automatically selects JSON POST for a long URL.

## Time

Time returns the local ISO `datetime` with its UTC offset and Unix seconds in `unix`. Omit `datetime` for now. With `to`, an offsetless input is local wall time in the source zone. Supply an offset to select a particular instant.

For an offsetless `datetime` with `to`, choose how to handle a clock change with `disambiguation`. It applies to named-zone and coordinate Time calls.

| Value | Repeated time | Skipped time |
| --- | --- | --- |
| `compatible` (default) | Earlier occurrence | Shift forward by the clock change |
| `earlier` | Earlier occurrence | Shift backward by the clock change |
| `later` | Later occurrence | Shift forward by the clock change |
| `reject` | `400 ambiguous_time` | `400 nonexistent_time` |

An explicit UTC offset selects an instant directly. For example, `2026-11-01T01:30:00-04:00` and `2026-11-01T01:30:00-05:00` identify the two New York occurrences. A valid `disambiguation` value has no effect on explicit instants, current-time requests or lookups without `to`. For user-entered appointment times, start with `reject`. Handle `ambiguous_time` or `nonexistent_time` by collecting an explicit offset or an earlier/later choice from the user. Other malformed input still uses `invalid_request`.

```ts
const result = await parse.time('America/New_York', {
  datetime: '2026-11-01T01:30:00', to: 'UTC', disambiguation: 'later',
});
console.log(result.to?.[0]?.datetime); // 2026-11-01T06:30:00+00:00
```

Time details include the pinned rule edition in `timezone_database_version` and source-wall resolution in `resolution`. Resolution records `kind` (`unique`, `overlap` or `gap`), the selected policy, signed `adjustment_seconds`, and chronological alternatives with exact `at`, Unix seconds and UTC offset. Unique times have an empty alternatives list. Explicit instants, current time and lookups without conversion omit resolution. Destination detail stays compact.

Search IANA zone IDs by city or region. The catalog returns one `datetime` and a `zones` array. An empty array means no zones matched.

A conversion returns the destination clocks in `to`, in request order. One destination produces a one-item array. An unresolved source can return `to: null`.

```ts
const zones = await parse.time.zones('New York');
const result = await parse.time('UTC', {
  datetime: '2026-09-24T12:00:00Z', to: ['America/New_York', 'Asia/Tokyo'],
});
console.log(zones.zones, result.to);
```

### Location inputs and timezone filters

`parse.time(undefined, { iata: 'JFK' })` and `parse.time.zones(undefined, { country: 'US', dst: false, observes_dst: true })`.

Choose one explicit location input: IP, exact city name or stable city ID, country, IATA airport, ICAO airport, port UN/LOCODE, or address. Country and state can narrow a city or address. State requires country. Address lookup requires US country context and a strict address-point match. Port lookup covers the reviewed port subset, not every assigned UN/LOCODE. IP lookup always uses the supplied IP.

A successful location lookup returns the resolved clock. Check `location.status` before reading the clock. For an ambiguous location, choose a place from `location.candidates`. A country with multiple timezones does not silently choose one. Named-zone and coordinate calls retain their existing signatures.

Filter zones by country, IANA area, offset, abbreviation, or DST. Use `datetime` to evaluate them at a specific instant. Read the matching rows from `zones`.

Source-zone details include `standard_offset`, `standard_offset_seconds`, signed `dst_offset_seconds` and `season`. Seasonal adjustments can be negative. `season` describes the current DST-flag interval, or the next within 400 days, with actual before/after transition facts and signed `change_seconds`. Unknown boundaries remain null. These fields are optional and nullable, and each destination has its own details.

## Place statistics and optional detail

Country Core contains the everyday reference: `name`, `name_full`, `name_local`, demonym, `iso_alpha3` and `iso_numeric` country identifiers, continent, region and subregion, currency, calling code, `flag`, language and timezone codes, borders, bloc memberships and `capital: { name, city, latitude, longitude }`. Paid Deep adds specialist detail, including population, total area and national statistics. `gdp_usd` and `gdp_per_capita_usd` are current US dollars; `population_growth_percent`, `urban_population_percent` and `internet_users_percent` use a 0-100 percent scale (growth can be negative or exceed 100). GDP per person and these three percentages round once to two decimals in the API response. `elevation_average` is average terrain elevation in meters; `lowest_point.elevation` and `highest_point.elevation` keep their point-specific meaning. Unknown stays null and a known zero stays zero. Country tax references are grouped once as `tax: { name, rate }`; the rate remains a percentage. Read capital from the Core object and read optional tax references from `tax.name` and `tax.rate` on that same resource.

Country includes `postal_format` and `postal_regex` on every plan without requesting Deep. `postal_format` is an input hint based on one example, not a complete mask. `postal_regex` checks syntax, not whether a code exists or receives mail. Unavailable values are null.

Australian postal lookups include suburb choices in `localities` on every plan. Display `city_name`, `state` and `state_name`. Use a non-null `city` for a City lookup. Null or an omitted field means unknown, while `[]` means the reviewed reference has no eligible choices. `city` stays null when the source is ambiguous, even if there is only one eligible choice. Let the user select their suburb and keep manual entry available. These are geographic choices, not mailing-address verification. [G-NAF source, adaptations and licence](https://parseapi.com/legal/attribution#postal-au).

Postal paid Deep includes `currency`, `neighbors`, grouped `tax` and `property_tax: { annual_median }`. Property-tax amounts use `currency`. Tax contains `name`, `rate` and the `rate_state`, `rate_county`, `rate_city` and `rate_special` components in percent. Core provides the postal location answer.

District paid profiles include `property_tax` where supported. It contains `annual_median`, `currency` and `period`: median annual property tax payable on owner-occupied homes in the statistical area. The amount is adjusted to the final year of the reporting period (`YYYY-YYYY`). This is an area statistic, not a rate or an individual property bill. Unsupported, missing and censored estimates are null.

```ts
const place = await parse.postal('28202', { country: 'US' });
const propertyTax = place?.property_tax;
```

Read `population` as the source's count for that place boundary. Keep missing or null values unknown and preserve a known zero. State district lists include each district's population. Postal nearby and distance detail remains metropolitan associations only. Continent population stays in core.

Point returns the timezone ID with the core location. Its optional Deep adds terrain, compact nearest-city context and supported electoral detail on paid plans. Existing accounts retain their current Deep access. A nearest city is null when none is within 200 km.

Weather returns current conditions by default. Paid deep adds specialist current measurements, forecasts and related detail. On a paid plan, a past `date` adds history for that UTC day alongside current conditions in API 2.1. Earlier contracts require an explicit detail request.

```ts
await parse.weather(40.7128, -74.006, { date: '2026-08-15' });
```

Address search uses context from the form: prefer postal, or city and state. An optional end-user `ip` is a locality hint for server-side calls. An empty result explains itself with `reason`: `more_input`, `missing_context` or `no_matches`. With suggestions, reason is null. Older responses may omit it, and future reasons remain strings. Catalog and lookup failures use the existing API errors.

HLR reports two facts from the last check. `assigned` tells you whether the number was assigned. `reachable` tells you whether it could be reached. Either can be true, false or null. Null means the check could not confirm that fact. Results may be cached.

Bank inputs use `POST /bank` JSON bodies, keeping IBAN and account values out of request URLs. Pass original strings; the server owns normalization and validation. Avoid logging request bodies. IBAN deep adds the branch identifier and account remainder.

## Included fields

Each lookup automatically returns the fields included in your plan. Use the explicit Email verification method when you want a metered mailbox check. The older Email deep argument still requests that same check.

| Operation | Included data and explicit checks |
|---|---|
| IP | Richer IP fields included with a paid plan. No separate check meter. |
| Domain | Every plan includes available registration details. Use `dns` for DNS records and `mx` for mail routing. |
| Email | Basic validation is separate. Call the explicit verification method for a metered mailbox check. |
| Phone | The validation response includes available numbering-plan context. |
| Time, Date, Emoji, Point | Eligible detail is included in the lookup. |
| Language | The lookup includes the language facts. |
| Currency | The lookup includes the currency facts. Lookup and exchange-rate conversion use pooled requests. |
| Country, State, County, City, Postal | The place profile on paid plans, including demographic and tax facts where held. |
| Name | Available name evidence and formatting are included. |
| Industry | Includes the eligible industry definition profile. |
| Company (national number) | Retired. Use the Company directory methods. |
| Company directory | Profile detail on paid plans in the same pooled request. Existing accounts retain their current Deep access. Search detail belongs to each company result. |
| Weather | Specialist current measurements and the existing forecast, alert, air and history bag on paid plans. |
| Carrier, HLR | The selected metered operation returns its complete result by default. No deep option is required. |

Explicit Email verification includes mailbox status and the reason for the result, plus a suggested first name, no-reply flag, plus-address tag and mail service. The suggested name is not a verified identity. Unavailable details are null.

Reasons include `accepted`, `invalid_format`, `invalid_domain`, `no_mail_server`, `mailbox_not_found`, `mailbox_disabled`, `mailbox_full`, `catchall`, `disposable`, `temporary_failure`, `rejected` and `unconfirmed`.

Carrier, caller, and HLR are separate metered operations. Choose them explicitly when you need their answers. Ordinary lookups retry twice by default. Metered checks use one attempt by default. Setting retries explicitly can repeat paid usage.

Read available fields directly from the resource. A returned null means unknown. False and zero are values.

```ts
const ip = await parse.ip('52.94.76.10');
ip?.datacenter; // true
```

## Errors

Every non-2xx response throws a `ParseAPIError` with `status`, `code`, `docs`, and `requestId`. Branch on `code`.

```ts
import { ParseAPIError } from '@parseapi/sdk';

async function findCity(name: string) {
  try {
    return await parse.city(name);
  } catch (error) {
    if (error instanceof ParseAPIError && error.code === 'not_found') return null;
    throw error;
  }
}
```

Network and decoding failures keep their native error types. Responses such as `valid: false` are successful API answers, not exceptions.

## Options

```ts
const parse = parseAPI('your-api-key', {
  timeoutMs: 10000, // per-attempt timeout
});

const controller = new AbortController();
const country = await parse.country('US', {
  signal: controller.signal,
  timeoutMs: 5000, // override for this call
  retries: 0,     // one attempt
});
```

Requires Node 18 or later. Zero dependencies.

Ordinary lookups retry network failures, 429, and 500/502/503/504 responses twice by default. Carrier, caller, HLR, and email with `deep: true` make one attempt by default. Address with `deep: true` also uses one attempt, reserving the same behavior for future verification.

An explicit `retries` setting on the client or call overrides those defaults. Another attempt can consume additional usage if the earlier response was lost. Cancellation stops the request and any retry wait. Automatic redirects are disabled.

Automatic retries wait at most five seconds per attempt. A longer valid `Retry-After` returns the original API error immediately without retrying early. Read `retryAfter` on the error for the original header, or null when absent.

## Docs

Full field reference for every endpoint: [parseapi.com/docs](https://parseapi.com/docs)

## Card

Send 2-11 leading digits as a string. Core returns `bin`, `brand`, `brand_name`
and a CDN SVG `logo`. Brand detection uses reviewed network rules independently
of issuer records. Unknown or ambiguous prefixes return null brand fields and a
generic logo; a known network without reviewed artwork also uses the generic logo.

Optional Deep adds `prefix`, `issuer`, `country`, `type` and `prepaid` on paid plans
in the same pooled request. Existing accounts retain their current Deep access.
Requested but locked Deep is `{}`. Six or more digits enable directory
matching. With Deep access, fewer digits return all-null Deep fields. Compare `prefix` with
`bin`: equal is an exact recorded match; shorter is broader; null is no match.
The longest row wins, including null fields. `prepaid: null` means unknown, not
false. This is partial reference data, not card validity or payment acceptance.

```javascript
const card = await parse.card('51');
console.log(card.brand, card.logo);
const details = await parse.card('43737400');
console.log(details?.prefix, details?.issuer);
```

Leading zeros are preserved. Only ASCII spaces, tabs, CR, LF and hyphens are
removed; raw input is limited to 64 characters. Invalid prefixes are rejected
before dispatch, accepted input is forwarded unchanged. Never send a full card number.

## Optional detail

The default response answers the common task. The lookup includes eligible detail automatically. City, Industry and Emoji searches put detail at the root of each result. Postal nearby and distance put metropolitan detail beside the entity it describes. Time conversion keeps target detail in `to`; only the source has `next_dst`.

```ts
const time = await parse.time('America/New_York');
console.log(time.datetime, time.next_dst ?? null);
```

## Domain registration

Use `domain` when deciding whether a domain is registered. It returns `registered: true` for registered, `false` for unregistered, and `null` when the registry answer is unknown.

```ts
const result = await parse.domain('example.com');
if (result.registered === null) {
  console.log('Registration could not be determined');
} else {
  console.log(result.registered ? 'Registered' : 'Unregistered');
}
```

This makes one ordinary Domain lookup with the same options, authentication and retry policy. Registration detail may be partial. Missing or null `dnssec` is unknown, while `false` is a known negative. Missing or null `status` is unknown, while `[]` is a known empty list.

Replace `domainResult()` with `domain()` and use the `Domain` type. Unknown availability remains `null`.

## Stack API

```typescript
import type { Stack } from '@parseapi/sdk';

const result: Stack = await parse.stack("example.com");
```

Pass a public hostname without a scheme, path, port or IP address. Stack checks static homepage HTML and response headers. It returns the checked URL, original `checked_at` time and eight technology arrays. The existing `stack()` method returns this `Stack` model.

`cms`, `servers`, `frameworks`, `ecommerce`, `analytics`, `chat`, `payments` and `hosting` are arrays because a site can use several technologies in each category. Each entry contains `technology`, `name` and nullable `version`. Technology codes are open strings. A successful check uses empty arrays for categories with no matches. When no HTML page could be checked, `checked_at` and all categories are null. Unknown or conflicting versions are null. Detections describe the checked homepage.

Successful checks may be reused for up to 24 hours. `pretty` optionally formats the wire JSON. Each Stack lookup counts toward your plan's request allowance.

Stack defaults to 35 seconds per attempt so a first scan has time to finish. Other lookups retain their 10-second default. An explicit client timeout applies to every operation; JavaScript also supports a per-call `timeoutMs` override.

## Emoji catalog additions

Resolve Unicode emoji or a named shortcode, search or browse a bounded catalog,
parse emoji positions in text, and convert between Unicode and a selected shortcode source.
The ordinary lookup remains four fields:

```http
GET /emoji/rocket
```

```json
{"emoji":"🚀","name":"Rocket","shortcodes":[":rocket:","rocket"],"category":"Travel & Places"}
```

Read Unicode facts, keywords, tone families and available artwork from the Emoji result.
Artwork is keyed by style: `artwork.openmoji.svg` is the SVG URL, and
`artwork.openmoji.png["72"]` is the 72x72 PNG URL (use your language's map
access syntax). The same shape applies to `noto` and `twemoji`. Missing styles
and formats are omitted. URLs pin immutable artwork editions and retain their bytes.
Core values stay unchanged. Text parsing returns `emojis` with UTF-16 `positions`;
conversion returns `text` and unresolved tokens with positions and reasons.

The compact JSON catalog contains offline identity, qualification-form and
shortcode indexes. Use `lang` for localized names and keywords. Metadata and
shared source notices are included in the catalog. Read an individual emoji
with Deep for its artwork links. Artwork supports Google Noto, Twemoji
and OpenMoji, with real SVG/PNG availability and immutable first-party URLs.
A device's emoji font remains the ordinary display.

## Canonical City operations

City search and browse return `cities`. Nearby returns `nearby`. Follow the complete `next` path on the same API origin to continue a page.

```js
const page = await parse.city.search('Viena', {
  match: 'fuzzy', maxDistance: 1,
});
```

Each route retains its default response. Country inclusion/exclusion sets, timezone sets, inclusive population and meter-elevation bounds, stored-center `bbox` and signed multi-key sorting are available for collections. Unknown numeric facts do not match range filters.

Search defaults to prefix matching. Exact and fuzzy matching are explicit; fuzzy accepts maximum edit distance 1 or 2 and returns `match` evidence (`type`, `source`, `value`, `language`, `edit_distance`). Review a fuzzy choice before storing its ID.

Reviewed children, ancestors and siblings use canonical lists with partial relationship coverage. Empty data does not prove there are no geographic relatives. Children/siblings accept page controls; ancestors do not. Distance reports great-circle kilometers and miles between stored centers: zero is known zero, null is unknown, and it does not imply travel time or containment.

Strict `ambiguity=error` can return HTTP 409 `ambiguous_city` with up to two safe candidate identities. The existing error constructor and unrelated error metadata are preserved; candidates are retained only for that status/code and never contain Deep. GeoJSON is available through HTTP; these typed City list methods do not return GeoJSON.

Reviewed name forms:

```js
const city = await parse.city.get('city_7aj899nvwyku');
```

Coverage by country and available fields is described at https://parseapi.com/city#coverage.

Read reviewed official name forms from `name_romanized` and `romanization_language` (camelCase in Swift/Kotlin). Current reviewed forms cover 20 Japanese whole-city aliases in ja-Latn. Missing or conflicting forms stay null; ASCII folding is not substituted for an official form.

Conditional `If-None-Match` reads and GeoJSON currently use HTTP directly. A matching City ETag returns 304 without a body; ordinary billing and rate limits apply. These JSON client methods do not supply conditional-cache handling.

IP paid Deep includes supported approximate location, `state_name`, `postal`, `latitude`, `longitude`, `timezone`, routed `network`, `asn_type` and public `proxy` status. Missing facts remain null. Coordinates describe range geography, not device GPS. `asn_type` classifies the origin network, not subscriber connection technology. Proxy/VPN false means unlisted. Optional fields are omitted without the requested detail or access.

## API versions

Existing installations keep their version. The SDK sends `X-API-Version: 2.6.0` on lookups and retries.

State and County use `iso_code` for the full ISO 3166-2 code of the exact returned place, including County items in State lists. A null means unassigned or unknown. National `state` and `county` identifiers are unchanged. Update State readers from `iso_subdivision` to `iso_code`. Responses keep the server's keys without adding legacy duplicates.

Use `level` to filter cities, `datetime` to select a time, and `to` for one or more destination zones. City returns `next` automatically. The timezone catalog returns `zones` on every lookup. Earlier SDK spellings remain accepted for compatibility.

When upgrading to 2.4, read Company's `founded` as a year, Domain's `registered` as true, false or unknown, and Time's `to` as an array of destinations. Company, City and Emoji pagination return the next request path in `next`. A null path ends the results.

Upgrade the dependency in staging, review the [release notes](https://parseapi.com/docs/releases), and test the application before deploying the same code and dependency version to production. Commit your dependency lockfile so the tested package travels with your deployment. A newer SDK can select a newer API contract.

SDK packages older than 1.0.0 keep their existing behavior and use the team's default. Requests without either version header use that default, managed in [Dashboard API version](https://parseapi.com/dashboard/versions). Keep it unchanged while older applications depend on it. Rolling back to an SDK without a version header restores the team default, so rollback only restores the old contract when that default has stayed unchanged.

The package owns its supported API version. For direct HTTP integrations, an explicit `X-API-Version` header selects a supported contract. See [API versions and migration](https://parseapi.com/docs/versioning).

### Follow an IP to its city

In HTTP 2.6.0, an IP result with city detail includes `city_name` for display and `city` for lookup. Pass a non-null `city` directly to the City lookup. The City response returns the same key in `city` and the display name in `name`. When only the name is known, `city` is null. Free keyed IP lookups omit both fields. HTTP 2.4.0 callers continue to receive the IP label in `city` and the City key in `id`.

In 2.6, Address, Carrier and company addresses also use `city_name` for display and `city` for lookup. Carrier describes the number's rate center. A null key means there is no verified link. Point uses `nearest.city`, Time uses `location.city`, and capitals and county seats use `capital.city` and `seat.city`. City lists use `city` and `parent.city`. Company profiles, search results and lookup choices use `company`. Follow `parent.company` for the parent profile. Earlier clients keep their existing fields.

On an ambiguous lookup, use the selected match's `city` or `company` to fetch the full record.

Postal 2.6 uses the same City key. For example, `/postal/1011AB?country=NL` returns `city: "city_9zs9vgmwsdqp"` and `city_name: "Amsterdam"`. Display `city_name` or its native form, `city_name_local`. A null key means the locality has no verified City link. Nearby results, distance endpoints and individual choices on shared postcodes also use `city` and `city_name`. In 2.4, Postal uses `city` for the label and `city_local` for its native form.

### County migration: HTTP API 2.2

Deprecated callable names keep their original HTTP paths so existing version-pinned adapters continue working. Canonical County calls use `/county` and State `/counties`. Since API 2.2, both lookup paths return the canonical County fields.

County is the public name for counties and comparable administrative areas internationally. Use `county` and the State counties operation. Read `county`, `county_name`, `county_name_local` and `counties` in affected geography results; City `capital_of` uses `county` for this administrative level. Actual local types such as `department` and `district` retain their meaning.

This is a breaking field-read upgrade from earlier contracts. Deprecated District callable names remain source aliases, but SDK results use the canonical County fields. Update property reads before upgrading. Older installed packages keep their existing API contract, and this client does not change an account's saved default.

### Capital coordinate migration

Country and State capital coordinates use `latitude` and `longitude`. Update
`capital.lat` and `capital.lon` reads to `capital.latitude` and
`capital.longitude` when adopting this release.

### Card upgrade note for 1.13.4

API 2.1 replaces the earlier Card wrapper model with optional root fields. Guard missing and null issuer facts when upgrading.

### Legacy BIN migration

The legacy `bin()` method and `Bin`/`BinOptions` types are removed. Use `card(prefix)` for available issuer details. Card keeps its `bin` input and response field.

### API 2.1 upgrade

API 2.1 Time returns the clock first and the matched place in `location`. Read that place directly. Use `location.candidates` for unresolved choices. Unused `resolution` is absent. City matches keep the match kind, text and language without the source category or spelling score. Holiday JSON keeps scope and completeness without calendar hashes. Explicitly selected work-profile pins remain.

API 2.1 moved optional detail onto each resource. Read `population` instead of `deep.population`. In 2.4 eligible detail is automatic. A returned null still means unknown. UserAgent returns `client`, `device` and `os`. Each is an object or null. Postal tax is one `tax` object. Specialist Weather measurements live in `current`. Metered Carrier and HLR return the complete purchased result. In 2.4 HLR, read `assigned` for the former `live` field and `reachable` for `connected`.

Use `parse.email.verify(email)` for mailbox verification. It uses GET `/email/verify?email=person%40example.com` by default, with no automatic retries. The SDK chooses POST before dispatch for inputs that cannot safely fit in a URL. Existing POST requests remain supported. The earlier Email deep argument is accepted only as a migration alias for that same operation. App keys receive `permission_denied`. Bulk exports retain their existing column names and saved-job recovery.

#### Changes to response fields

Use `domain()` and `Domain` in place of `domainResult()` and the `DomainResult` family. Use `Stack` in place of `StackResult`. Unknown availability remains nullable. Read `registered` from Domain Core. Name keeps the supplied `prefix` in Core and omits inferred salutations. Detailed timezone discovery returns `zones` without a duplicate `timezones` list.

Emoji downloads use one compact JSON catalog with metadata and required notices. Use `emoji.catalog()` instead of `emoji.metadata()`. Omit catalog `profile` and `deep`. City callers must omit `format=resource`, `format=list`, `order`, and singular `timezone`. Use signed `sort` and plural `timezones`. These removals require callers using the old methods, options or fields to change.

**Upgrading from 2.0** requires updating your application's field reads alongside the SDK. Existing factories remain available. Email verification includes basic validation. Carrier and HLR include their detail in the original request. Preserve missing values, `null`, `false` and `0`.
