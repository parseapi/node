# Changelog

## 1.19.1

Remove the outdated API version label from TypeScript declarations. The SDK continues to use HTTP API 2.6.0.

## 1.19.0

This release selects HTTP 2.6.0. For a hostname such as `mail.google.com`, the Domain lookup returns `google.com` and the subdomain `mail`. Registration details can be null. Keep your original hostname if you need to match a result to your input. Holiday calendar JSON no longer includes source lists on date relationships.

## 1.18.0

Select HTTP API 2.5.0. Read IP and Postal labels from `city_name` and native Postal labels from `city_name_local`. Pass a non-null `city` to City. Read the City key from `city` instead of `id`.

## 1.17.0

- Select HTTP API 2.4.0. Review renamed fields and native City and Company lookup methods before upgrading. Collection continuation uses the returned `next` path.

## 1.16.1 — 2026-12-08

- Use the canonical /agent routes for existing preflight and task methods. Method signatures, replay keys and the API 2.2 pin are unchanged.

## 1.16.0 — 2026-11-30

- Carrier, Caller ID and Live status results now expose the national and international phone formats and available location fields returned by the API. These fields can be absent on earlier responses and are optional for existing callers.

## 1.15.2 — 2026-11-29

- Updated the TypeScript compiler and build tools. The package supports Node 18 and later.

## 1.15.1 — 2026-11-16

- Existing Email verification and Emoji parse/convert methods now use GET query parameters. Method signatures, response models, API 2.2 selection and no-retry defaults are unchanged.
- Existing API POST requests remain supported for compatibility. Long or URL-incompatible inputs select POST before dispatch; requests are never retried just to switch methods.

## 1.15.0 - 2026-11-16

- Keep deprecated District callable paths usable by existing version-pinned MCP adapters. API 2.2 lookup aliases return the same canonical County fields.
- Breaking State field-read migration: update `iso_subdivision` reads to `iso_code`, with the existing value or null. County and State county items add nullable `iso_code` for the exact place. Other ISO representations and package versions are unchanged.

## 1.14.0 — 2026-11-02

- Select API `2.1.0` through the existing client factory. Requested profile detail uses natural field homes instead of a response `.deep` bag.
- **Breaking field-read migration:** update existing `.deep` reads, User-Agent identity objects and Postal/Weather detail reads with your application code. This minor version changes existing field reads; upgrade the SDK and application code together.
- Request email verification separately. Carrier and HLR lookups return the full result for the selected check. Existing Form and Bulk integrations and saved results are unchanged.
- Time success returns a compact matched `location`; ambiguity choices remain explicit. Omit unused `resolution`, City match `source`/`edit_distance`, and Holiday JSON calendar fingerprints. Update readers that relied on those removed fields.
- Keep optional fields absent when unrequested/unavailable and preserve `null`, `false` and `0`. See the API 2.1 upgrade section in the README.

## 1.13.4 — 2026-11-01

- Correct `Card.deep` to use the existing partial, nullable `Deep<CardDeep>` declaration, matching omitted, empty and unavailable detail already returned by the API.
- **TypeScript source compatibility:** Code that assumes every Deep field exists may need missing-value guards before it compiles. See the Card upgrade note in the README.
- Card API fields, JSON, runtime response forwarding and access are unchanged. No other product model changes are included.

## 1.13.3 — 2026-11-01

- Expose existing Point electoral detail with optional reader fields, preserving leading-zero codes and unknown values.
- Correct non-Card access descriptions. Existing methods and API response JSON stay unchanged.

## 1.13.2 — 2026-10-31

- Read compact Postal property-tax estimates without requiring District metadata; retain optional earlier currency and period values.
- Use Weather minute precipitation_rate / precipitation_rate_in names for rates, leaving accumulated History precipitation unchanged.
- The Postal property-tax type and Weather minute member changes can require source changes in existing typed consumers.

## 1.12.1 — 2026-10-27

- Add optional Country Deep fields: gdp, gdp_per_capita, population_growth, urban_population and internet_users. GDP uses US dollars; growth and population shares use percent. Missing values remain null.

## 1.11.0 — 2026-10-15

- Add compatible City resource/list, spelling-search, geographic-filter, pagination, hierarchy, relationship and distance support.
- Keep existing City calls and response defaults compatible; expose ambiguity candidates when requested.
- Remove population observation periods from public examples; retain published typed members only for source compatibility.

## 1.10.4 — 2026-10-15

- Report the installed package version in the SDK User-Agent.

## 1.10.3 — 2026-10-15

- Accept ordinary API responses with retired source metadata omitted; TypeScript marks those members optional.
- Allow offline Emoji catalogs to identify their content edition without source-version bookkeeping.

## 1.10.1 — 2026-10-12

- Add Emoji search/browse, categories, catalog, metadata, parsing and conversion; keep existing lookup calls and response decoding compatible.
- Support optional SVG/PNG artwork and translated names. Preserve API 2.0.0 selection, plans and existing non-Emoji behavior.
- Add the optional offline catalog helper without requiring network access for local lookup and search.

## 1.9.0 — 2026-09-29

- Add Company stable-ID lookup, candidate search and coverage for the current public-company cohort.
- Preserve existing Company calls and all published compatibility methods.

## 1.8.0 — 2026-09-25

- Add Bank diagnostics, POST requests, requirements and explicit US ACH helpers; Card Core and optional Deep; Provider; Industry; and Vehicle.
- Preserve published IBAN, BIN, NPI, NAICS and VIN methods and response types alongside the new names.
- Respect long Retry-After responses without retrying early and expose the raw header as optional error metadata.
- Time, Tariff, Postal and Elevation lookups are unchanged.

## 1.7.0 - 2026-09-24

- Add exact Tariff edition/date selection, answering metadata, contextual search lineage and explanatory null reasons. Explicit selections reject unsupported or mismatched server responses.

## 1.6.0 - 2026-09-24

Adds Time location inputs and explicit ambiguity candidates, filtered timezone discovery, multiple conversion targets, wall-time disambiguation, and standard/seasonal offset detail. Existing Timezone methods and API 2.0.0 selection remain unchanged.

## 1.5.0 - 2026-09-24

Adds Elevation point lists and evenly spaced great-circle path samples (2–512), preserving the existing single-coordinate call. Long requests and exponent-notation numeric tuples use JSON POST automatically.

## 1.4.0 - 2026-09-24

Adds Australian Postal suburb choices while preserving null, empty, and ambiguous results. Existing calls, compact nearby/distance responses, and API contract `2.0.0` remain unchanged.

## 1.3.0

Adds Stack site inventory lookup with eight technology category arrays, nullable versions, and explicit page coverage. Stack uses a 35-second default attempt timeout while explicit caller settings remain honored. Existing calls and API contract `2.0.0` remain unchanged.

## 1.2.0 - 2026-09-20

Email deep results now include nullable suggested first name, no-reply flag, plus-address tag, mail provider, verification status and reason. Existing lookup calls, retry defaults and API contract `2.0.0` remain unchanged. Missing details remain unknown, and suggested names do not verify identity.

Agent discovery and task preflight from 1.1.0 remain available.
