/** API 2.5 response types. Optional requested detail lives at its natural resource home. */
/** Optional requested detail fields are nullable and live on the resource. */
export type Deep<T> = Partial<{ [K in keyof T]: T[K] | null; }>;
export interface IpDeep {
  /** Approximate range geography; postal comes only from supported operator declarations. */
  state_name?: string | null;
  postal?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  timezone?: string | null;
  network?: string | null;
  asn_type?: string | null;
  proxy?: boolean | null;
  /** asn_type classifies the origin AS, not subscriber connection technology.
   * proxy=false means unlisted; null means the evidence block is incomplete. */
  state: string;
  city: string;
  registry: string;
  datacenter: boolean;
  relay: boolean;
  tor: boolean;
  vpn: boolean;
  provider: string;
  /** Present only when a county is supported, with the response country. */
  county?: string | null;
  county_name?: string | null;
  /** U.S. Census geography, when independently supported. */
  census_division?: string | null;
  census_region?: string | null;
}
interface IpFields extends Omit<Deep<IpDeep>, 'asn' | 'asn_name' | 'continent' | 'country' | 'country_name' | 'ip'> {
  ip: string;
  country: string | null;
  country_name: string | null;
  continent: string | null;
  asn: string | null;
  asn_name: string | null;
}
/** IP lookup or self-lookup with HTTP 2.4 explicitly selected. */
export type Ip24 = Omit<IpFields, 'asn'> & {
  asn: number | null;
};
export interface Continent {
  continent: string;
  name: string | null;
  region: string | null;
  subregion: string | null;
  population: number | null;
  /** @deprecated No longer returned. Retained for source compatibility. */
  population_period?: string | null;
  area: number | null;
  emoji: string | null;
}
export interface ContinentCountryItem {
  flag?: string | null;
  country: string | null;
  name: string | null;
  emoji?: string | null;
  calling_code?: string | null;
}
export interface ContinentCountries {
  continent: string;
  countries: ContinentCountryItem[];
}
export interface Country extends Omit<Deep<CountryDeep>, 'blocs' | 'borders' | 'calling_code' | 'capital' | 'capital_lat' | 'capital_lon' | 'continent' | 'country' | 'currency' | 'currency_name' | 'currency_symbol' | 'demonym' | 'emoji' | 'flag' | 'full_name' | 'iso3' | 'iso_alpha3' | 'iso_numeric' | 'languages' | 'name' | 'name_full' | 'name_local' | 'numeric' | 'postal_format' | 'postal_regex' | 'region' | 'subregion' | 'timezones'> {
  country: string;
  name: string | null;
  name_local: string | null;
  continent: string | null;
  currency: string | null;
  currency_name: string | null;
  currency_symbol: string | null;
  calling_code: string | null;
  flag: string | null;
  /** @deprecated Present only in earlier response payloads. */
  emoji?: string | null;
  languages: string[] | null;
  /** IANA timezones used by the country. */
  timezones: string[] | null;
  /** ISO 3166-1 alpha-3 country code. */
  iso_alpha3?: string | null;
  /** ISO 3166-1 numeric country code. */
  iso_numeric?: number | null;
  /** @deprecated Older servers use iso3. Read iso_alpha3 on the current contract. */
  iso3?: string | null;
  /** @deprecated Older servers use numeric. Read iso_numeric on the current contract. */
  numeric?: number | null;
  /** Official long name. */
  name_full?: string | null;
  /** @deprecated Legacy wire spelling; retained for earlier responses. */
  full_name?: string | null;
  demonym?: string | null;
  region?: string | null;
  subregion?: string | null;
  capital?: CountryCapital | null;
  capital_lat?: number | null;
  capital_lon?: number | null;
  borders?: string[] | null;
  blocs?: string[] | null;
  /** Core postal input hint on every plan. Older responses may omit it. */
  postal_format?: string | null;
  /** Core postal syntax pattern on every plan, not proof of existence or deliverability. Older responses may omit it. */
  postal_regex?: string | null;
}
export interface CountryCapital {
  city: string | null;
  name: string | null;
  latitude: number | null;
  longitude: number | null;
}
export interface CountryTax {
  name: string | null;
  rate: number | null;
}
export interface CountryStateItem {
  state: string | null;
  name: string | null;
  type: string | null;
}
export interface CountryStates {
  country: string;
  states: CountryStateItem[];
}
export interface StateCapital {
  city: string | null;
  name: string | null;
  latitude: number | null;
  longitude: number | null;
}
export interface State extends Omit<Deep<StateDeep>, 'area_codes' | 'capital' | 'country' | 'country_name' | 'fips' | 'iso' | 'iso_code' | 'iso_subdivision' | 'latitude' | 'longitude' | 'name' | 'name_local' | 'state' | 'timezones' | 'type'> {
  state: string;
  name: string | null;
  name_local: string | null;
  type: string | null;
  country: string | null;
  country_name: string | null;
  latitude: number | null;
  longitude: number | null;
  timezones: string[] | null;
  /** Full ISO 3166-2 subdivision code, including its country prefix. */
  iso_code?: string | null;
  /** @deprecated Earlier server spelling. Read iso_code on the current contract. */
  iso_subdivision?: string | null;
  /** @deprecated Legacy candidate spelling. Read iso_code on the current contract. */
  iso?: string | null;
  fips: string | null;
  area_codes: string[] | null;
  capital: StateCapital;
}
export interface StateCountyItem extends Omit<Deep<StateCountyDeep>, 'county' | 'name' | 'type'> {
  county: string | null;
  /** Full ISO 3166-2 code for this exact county, or null when unassigned or unknown. */
  iso_code?: string | null;
  name: string | null;
  type: string | null;
}
export interface StateCountyDeep {
  population: number | null;
  /** @deprecated No longer returned. Retained for source compatibility. */
  population_period?: string | null;
}
export interface StateCounties {
  state: string;
  state_name: string | null;
  country: string | null;
  country_name: string | null;
  counties: StateCountyItem[];
}
export interface County extends Omit<Deep<CountyDeep>, 'country' | 'country_name' | 'county' | 'latitude' | 'longitude' | 'name' | 'state' | 'state_name' | 'timezones' | 'type'> {
  county: string | null;
  /** Full ISO 3166-2 code for this exact county, or null when unassigned or unknown. */
  iso_code?: string | null;
  name: string | null;
  type: string | null;
  state: string | null;
  state_name: string | null;
  country: string | null;
  country_name: string | null;
  latitude: number | null;
  longitude: number | null;
  timezones: string[] | null;
}
interface CityFields extends Omit<Deep<CityDeep>, 'country' | 'country_name' | 'county' | 'county_name' | 'grain' | 'id' | 'latitude' | 'longitude' | 'match' | 'name' | 'name_local' | 'name_romanized' | 'parent' | 'romanization_language' | 'state' | 'state_name' | 'timezone' | 'type'> {
  /** Present for explicit search matching when the server returns suggestion evidence. */
  match?: CityMatch;
  name: string | null;
  name_local: string | null;
  name_romanized?: string | null;
  romanization_language?: string | null;
  type: string | null;
  state: string | null;
  state_name: string | null;
  county: string | null;
  county_name: string | null;
  country: string | null;
  country_name: string | null;
  latitude: number | null;
  longitude: number | null;
  timezone: string | null;
  /** Minted parse id (`city_` + 12 chars). Stable pin via `/city/id/{id}`. */
  id: string | null;
  /** Null means the layer has not been reviewed. */
  grain?: CityGrain | null;
  /** Reviewed immediate parent; null when no reviewed relationship exists. */
  parent?: CityParent | null;
}
/** Full HTTP 2.4 City records include their hierarchy and official spelling on every plan. */
export type City24 = Omit<CityFields, 'grain' | 'parent'> & Required<Pick<CityFields, 'name_romanized' | 'romanization_language'>> & {
  level: CityLevel | null;
  parent: CityParent24 | null;
};
export type CityParent24 = Omit<CityParentFields, 'grain'> & {
  level: CityLevel | null;
};
export type CityNearest24 = City24 & Pick<CityNearestFields, 'distance' | 'distance_mi'>;
/** Nearest-city lookups add the distance from the query point. */
interface CityNearestFields extends CityFields {
  distance: number;
  distance_mi: number;
}
interface CitySearchFields {
  q: string;
  /** Search strategy returned by the explicit 2.4 spelling search. */
  match?: 'exact' | 'prefix' | 'fuzzy';
  country?: string;
  state?: string;
  type?: string;
  grain?: CityGrain;
  aliases?: boolean;
  cities: City[];
  /** Present with page=true or a continuation cursor; null when this is the last page. */
  next_cursor?: string | null;
}
interface CityNearbyFields {
  city: string | null;
  state: string | null;
  country: string | null;
  radius: number;
  unit: string;
  nearby: CityNearest[];
  next_cursor?: string | null;
}
/** An area's share of ZIP addresses, with category shares measured independently. */
export interface PostalMetro {
  code: string;
  name: string;
  type: string;
  share: number | null;
  residential_share: number | null;
  business_share: number | null;
  other_share: number | null;
  /** Percentage of ZIP addresses, from 0 to 100; null or absent is unknown. */
  share_percent?: number | null;
}
/** A supported postal locality choice, independent of the scalar city. */
export interface PostalLocality {
  city: string | null;
  city_name: string;
  state: string;
  state_name: string;
}
export interface Postal extends Omit<Deep<PostalDeep>, 'city' | 'city_name' | 'city_name_local' | 'country' | 'country_name' | 'county' | 'county_name' | 'county_name_local' | 'latitude' | 'localities' | 'longitude' | 'postal' | 'state' | 'state_name' | 'state_name_local' | 'tax' | 'tax_rate' | 'tax_rate_city' | 'tax_rate_county' | 'tax_rate_special' | 'tax_rate_state' | 'timezone' | 'type'> {
  map?: string | null;
  postal: string;
  city: string | null;
  city_name: string | null;
  city_name_local: string | null;
  /** Null/missing is unknown. An empty list has no eligible choices. One choice does not imply city. */
  localities?: PostalLocality[] | null;
  county: string | null;
  county_name: string | null;
  county_name_local: string | null;
  state: string | null;
  state_name: string | null;
  state_name_local: string | null;
  country: string;
  country_name: string | null;
  latitude: number | null;
  longitude: number | null;
  timezone: string | null;
  /** Open ZIP type, including future values. Missing or null means unknown. */
  type?: string | null;
  tax?: PostalTax | null;
}
export interface PostalNearbyItem extends Omit<Deep<PostalMetrosDeep>, 'city' | 'country' | 'distance' | 'distance_mi' | 'postal' | 'state'> {
  map?: string | null;
  postal: string;
  city: string | null;
  city_name: string | null;
  state: string | null;
  country: string;
  distance: number;
  distance_mi: number;
}
export interface PostalNearby extends Omit<Deep<PostalMetrosDeep>, 'country' | 'nearby' | 'postal' | 'radius' | 'unit'> {
  postal: string;
  country: string;
  radius: number;
  unit: string;
  nearby: PostalNearbyItem[];
}
export interface PostalDistanceEnd extends Omit<Deep<PostalMetrosDeep>, 'city' | 'postal'> {
  postal: string;
  city: string | null;
  city_name: string | null;
}
export interface PostalDistance {
  country: string;
  from: PostalDistanceEnd;
  to: PostalDistanceEnd;
  distance: number;
  distance_mi: number;
}
export interface EmailDeep {
  /** Suggested first name. Not a verified identity. */
  first_name?: string | null;
  no_reply?: boolean | null;
  /** Plus-address tag, without the plus sign. */
  tag?: string | null;
  /** Mail service handling the address, such as Google or Microsoft. */
  mail_provider?: string | null;
  deliverable: boolean | null;
  catchall: boolean | null;
  /** Mailbox status: deliverable, undeliverable or risky. Null when unavailable. */
  status?: string | null;
  /** Why the address received this result, such as mailbox_full or mailbox_not_found. Null when unavailable. */
  reason?: string | null;
}
export interface Email extends Omit<Deep<EmailDeep>, 'didyoumean' | 'disposable' | 'domain' | 'domain_type' | 'domain_valid' | 'email' | 'free' | 'role' | 'valid'> {
  email: string;
  didyoumean: string | null;
  valid: boolean;
  free: boolean;
  domain: string | null;
  domain_type: 'academic' | 'government' | 'military' | null;
  domain_valid: boolean | null;
  role: boolean;
  disposable: boolean;
}
/** Complete result from the explicit mailbox verification operation. */
export type EmailVerification = Email & Required<EmailDeep> & {
  status: 'deliverable' | 'undeliverable' | 'risky' | 'unknown';
};
export interface Phone extends Omit<Deep<PhoneDeep>, 'country' | 'international' | 'national' | 'phone' | 'type' | 'valid'> {
  phone: string | null;
  valid: boolean;
  country: string | null;
  /** What the numbering plan can see. Never voip (that is the carrier field's word). Null when invalid. */
  type: 'mobile' | 'landline' | 'toll_free' | 'unknown' | null;
  national: string | null;
  international: string | null;
}
export interface Carrier extends Partial<Pick<Phone, 'national' | 'international' | 'timezone'>>, Omit<Deep<CarrierDeep>, 'burner' | 'carrier' | 'country' | 'phone' | 'type' | 'valid'> {
  phone: string | null;
  valid: boolean;
  country: string | null;
  /** The network's word, including voip. Null when invalid. */
  type: 'mobile' | 'landline' | 'voip' | 'toll_free' | 'unknown' | null;
  /** Current carrier display name. Null when the probe had no answer. */
  carrier: string | null;
  /** Carrier is a known burner number app. Null when carrier is unknown. */
  burner: boolean | null;
}
export interface Caller extends Partial<Pick<Phone, 'national' | 'international' | 'type' | 'state' | 'state_name' | 'timezone'>> {
  phone: string | null;
  valid: boolean;
  country: string | null;
  /** CNAM record verbatim (all-caps telco artifact). Null when no record, outside NANP, or invalid. */
  caller: string | null;
}
interface HlrFields extends Partial<Pick<Phone, 'national' | 'international' | 'type' | 'state' | 'state_name' | 'timezone'>>, Omit<Deep<HlrDeep>, 'connected' | 'country' | 'live' | 'phone' | 'valid'> {
  phone: string | null;
  valid: boolean;
  country: string | null;
  /** Assigned to a subscriber at the last check. Null means unconfirmed. */
  live: boolean | null;
  /** Handset reachable at the last check. Null means unconfirmed, never no. */
  connected: boolean | null;
}
/** Explicit HTTP 2.4 HLR response. An unknown status is null. */
export type Hlr24 = Omit<HlrFields, 'live' | 'connected'> & HlrDeep & {
  assigned: boolean | null;
  reachable: boolean | null;
};
export interface MxRecord {
  priority: number;
  host: string;
}
export interface StackTechnology {
  technology: string;
  name: string;
  version: string | null;
}
export interface Stack {
  domain: string;
  url: string;
  /** Time of the check, or null when no HTML page could be checked. */
  checked_at: string | null;
  /** Collections are null when no HTML page could be checked and empty when no matches were found. */
  cms: StackTechnology[] | null;
  servers: StackTechnology[] | null;
  frameworks: StackTechnology[] | null;
  ecommerce: StackTechnology[] | null;
  analytics: StackTechnology[] | null;
  chat: StackTechnology[] | null;
  payments: StackTechnology[] | null;
  hosting: StackTechnology[] | null;
}
export interface DomainRegistration {
  created?: string | null;
  updated?: string | null;
  expires?: string | null;
  registrar?: string | null;
  status?: string[] | null;
  /** Missing or null is unknown; false is a known unsigned observation. */
  dnssec?: boolean | null;
}
export interface DomainDeep {
  registration: DomainRegistration;
}
/** Domain lookup in HTTP 2.4.0. */
export interface Domain24 extends Partial<DomainDeep> {
  domain: string;
  /** True for a registry record, false for a confirmed absence, null when unknown. */
  registered: boolean | null;
}
/** Network identity for an autonomous system number. */
export interface Asn {
  asn: number;
  name: string | null;
  country: string | null;
  country_name: string | null;
}
/** Network identity from reviewed prefix rules; null means unknown or ambiguous. */
export interface Card extends Omit<Deep<CardDeep>, 'bin' | 'brand' | 'brand_name' | 'logo'> {
  bin: string;
  brand: string | null;
  brand_name: string | null;
  /** SVG URL, with a generic-card fallback. */
  logo: string;
}
export interface CardDeep {
  /** Longest recorded matching prefix; may be shorter than bin. */
  prefix: string | null;
  issuer: string | null;
  country: string | null;
  type: string | null;
  prepaid: boolean | null;
}
/** A published DNS record. Value is DNS presentation text, including TXT quoting. */
export interface DnsRecord {
  name: string;
  type: string;
  /** Remaining cache lifetime in seconds. */
  ttl: number;
  value: string;
}
export interface Dns {
  domain: string;
  records: DnsRecord[];
}
export interface Mx {
  domain: string;
  mx: MxRecord[];
}
export interface UseragentDeviceDeep {
  brand_icon?: string | null;
  icon?: string | null;
  type: string | null;
  brand: string | null;
  model: string | null;
  cpu: string | null;
  touchscreen: boolean | null;
}
export interface UseragentOsDeep {
  icon?: string | null;
  name: string | null;
  version: string | null;
  platform: string | null;
}
export interface UseragentBrowserBrand {
  brand: string;
  version: string;
}
export interface UseragentBrowserDeep {
  icon?: string | null;
  name: string | null;
  version: string | null;
  type: string | null;
  brands?: UseragentBrowserBrand[];
}
export interface UseragentEngineDeep {
  icon?: string | null;
  name: string | null;
  version: string | null;
}
/** The complete HTTP 2.4.0 UserAgent response. */
export interface Useragent24 {
  useragent: string;
  client: (UseragentBrowserDeep & {
    category: string | null;
    vendor: string | null;
    url: string | null;
    engine: UseragentEngineDeep | null;
    brands: UseragentBrowserBrand[];
  }) | null;
  device: (Omit<UseragentDeviceDeep, 'cpu' | 'touchscreen'> & {
    architecture: string | null;
    touchscreen: boolean;
  }) | null;
  os: UseragentOsDeep | null;
  bot: boolean;
  mobile: boolean;
  headless: boolean;
}
export interface UseragentDeep {
  device: UseragentDeviceDeep;
  os: UseragentOsDeep;
  browser: UseragentBrowserDeep;
  engine: UseragentEngineDeep;
  headless: boolean;
  bot?: Record<string, unknown>;
  ai?: boolean;
}
/** One language by BCP 47 shortest code (en) or ISO 639-3 (eng). Codes are lowercase. */
export interface Language extends Omit<Deep<LanguageDeep>, 'countries' | 'direction' | 'iso3' | 'iso_alpha3' | 'language' | 'name' | 'name_local' | 'script'> {
  language: string;
  name: string | null;
  name_local: string | null;
  script: string | null;
  direction: 'ltr' | 'rtl' | string;
  /** ISO 639-3 language code. */
  iso_alpha3?: string | null;
  /** @deprecated Older servers use iso3. Read iso_alpha3 on the current contract. */
  iso3?: string | null;
  countries?: string[] | null;
}
/** A parsed person name. Junk input returns valid: false, never an error. Gender comes from dictionary data and is null when the data does not decide. */
export interface Name extends Omit<Deep<NameDeep>, 'first' | 'last' | 'middle' | 'name' | 'prefix' | 'suffix' | 'valid'> {
  name: string;
  valid: boolean;
  prefix: string | null;
  first: string | null;
  middle: string | null;
  last: string | null;
  suffix: string | null;
}
export interface TimezoneNextDst {
  at?: string;
  dst?: boolean;
  offset?: string;
  abbreviation?: string | null;
}
interface TimezoneFields extends Omit<Deep<TimezoneDeep>, 'abbreviation' | 'at' | 'dst' | 'latitude' | 'longitude' | 'offset' | 'timezone' | 'to' | 'unix'> {
  latitude?: number | null;
  longitude?: number | null;
  timezone: string | null;
  abbreviation: string | null;
  offset: string | null;
  dst: boolean | null;
  /** Resolved local ISO time with its UTC offset. */
  at: string | null;
  /** Unix seconds for the resolved instant. */
  unix: number | null;
  /** With to= only: the other zone at the same instant. to.at is the converted time. */
  to?: TimezoneConversionTarget | null;
}
/** Current time and timezone facts. Unresolved or ambiguous sources keep clock fields null. */
interface TimeFields extends TimezoneFields {
  /** Present only for explicit location selectors. Ambiguous or missing results retain null clock fields. */
  location?: TimeLocation;
  /** With targets only. Order and duplicates are preserved. Null means the source timezone is unresolved. */
  targets?: TimezoneConversionTarget[] | null;
}
/** Explicit HTTP 2.4 uses datetime for instants on the clock and its nested transitions. */
type TimeDatetimeFields<T> = T extends (infer Item)[] ? TimeDatetimeFields<Item>[] : T extends object ? { [K in keyof T as K extends 'at' ? 'datetime' : K]: TimeDatetimeFields<T[K]>; } : T;
export type Time24 = TimeDatetimeFields<Omit<TimeFields, 'to' | 'targets' | 'location' | 'timezone_database_version'>> & {
  /** Converted clocks in request order, or null when the source timezone is unresolved. */
  to?: TimeDatetimeFields<TimezoneConversionTarget>[] | null;
  location?: ({
    status: 'resolved';
  } & Pick<TimeLocationCandidate24, 'id' | 'name' | 'country' | 'state' | 'latitude' | 'longitude'>) | {
    status: 'ambiguous' | 'not_found';
    input: TimeLocationInput;
    candidates: TimeLocationCandidate24[];
    truncated: boolean;
  };
};
/** HTTP 2.4 evaluates the whole list at one instant and always returns zone records. */
export interface TimeZones24 {
  datetime: string;
  zones: TimeZoneEntry[];
}
export interface TimeZoneEntry {
  timezone: string;
  countries: string[];
  area: string | null;
  abbreviation: string | null;
  offset: string;
  offset_seconds: number;
  dst: boolean;
  observes_dst: boolean;
}
export interface TimeTransitionState {
  at?: string | null;
  offset?: string | null;
  offset_seconds?: number | null;
  abbreviation?: string | null;
  dst?: boolean | null;
}
export interface TimeTransition {
  at?: string | null;
  before?: TimeTransitionState | null;
  after?: TimeTransitionState | null;
  change_seconds?: number | null;
}
export interface TimeSeason {
  start?: TimeTransition | null;
  end?: TimeTransition | null;
}
/** The other side of a timezone conversion. `at` is the converted wall time. */
export interface TimezoneConversionTarget extends Omit<Deep<TimezoneConversionTargetDeep>, 'abbreviation' | 'at' | 'dst' | 'offset' | 'timezone' | 'unix'> {
  timezone: string;
  abbreviation: string | null;
  offset: string;
  dst: boolean;
  at: string;
  unix: number;
}
/**
 * Calendar facts for one date. Junk or ambiguous input returns valid: false,
 * never an error. `to` and `days` appear only when a to= date was passed.
 */
export interface DateInfo extends Omit<Deep<DateInfoDeep>, 'date' | 'days' | 'to' | 'unix' | 'valid'> {
  date: string;
  valid: boolean;
  /** Unix time at midnight UTC of that date, seconds. */
  unix: number | null;
  /** With to= only: the other date, normalized ISO. */
  to?: string;
  /** With to= only: signed days to the other date. Future positive. */
  days?: number | null;
}
export interface Holiday {
  date: string;
  name: string;
  name_local: string | null;
  /** 'public' for an official day off, 'observance' for cultural days. */
  type: string;
  regions: string[] | null;
  substitute: boolean;
}
export interface HolidayYear {
  month?: number | null;
  country: string;
  year: number;
  holidays: Holiday[];
}
/** Single-day lookup in HTTP 2.4.0. */
export interface HolidayDate24 {
  country: string;
  date: string;
  holidays: Holiday[];
  completeness?: 'partial';
}
export interface Elevation {
  latitude: number;
  longitude: number;
  elevation: number | null;
  elevation_ft: number | null;
  resolution: number | null;
}
export interface ElevationLocations {
  /** Ordered samples. Point lists preserve supplied coordinates. Paths include both endpoints with even spacing along the path. Unknown elevations stay null. */
  points: Elevation[];
}
export interface PointElectoral {
  /** Electoral district code string; preserve leading zeros. */
  code: string;
  name: string | null;
  congress: number | null;
}
export interface PointDeep {
  nearest: PointCity | null;
  /** Missing on older responses; null when no supported electoral district is known. */
  electoral?: PointElectoral | null;
  elevation: number | null;
  elevation_ft: number | null;
  resolution: number | null;
}
export interface Point extends Omit<Deep<PointDeep>, 'country' | 'country_name' | 'county' | 'county_name' | 'latitude' | 'longitude' | 'state' | 'state_name' | 'timezone'> {
  latitude: number;
  longitude: number;
  country: string | null;
  country_name: string | null;
  state: string | null;
  state_name: string | null;
  county: string | null;
  county_name: string | null;
  timezone: string | null;
}
export interface WeatherForecastPeriod {
  name: string;
  start: string | null;
  end: string | null;
  daytime: boolean | null;
  temperature: number | null;
  temperature_f: number | null;
  precipitation_chance: number | null;
  wind_speed: number | null;
  wind_speed_mph: number | null;
  wind_direction: number | null;
  condition: string | null;
  condition_name: string | null;
  condition_emoji: string | null;
}
export interface WeatherAlert {
  event: string;
  severity: string | null;
  urgency: string | null;
  headline: string | null;
  onset: string | null;
  expires: string | null;
}
export interface WeatherHour {
  at: string | null;
  daytime: boolean | null;
  temperature: number | null;
  temperature_f: number | null;
  feels_like: number | null;
  feels_like_f: number | null;
  humidity: number | null;
  precipitation_chance: number | null;
  wind_speed: number | null;
  wind_speed_mph: number | null;
  wind_gust: number | null;
  wind_gust_mph: number | null;
  wind_direction: number | null;
  condition: string | null;
  condition_name: string | null;
  condition_emoji: string | null;
}
export interface WeatherMinute {
  at: string;
  precipitation_rate: number | null;
  precipitation_rate_in: number | null;
  type: string | null;
}
export interface WeatherDay {
  date: string;
  high: number | null;
  high_f: number | null;
  low: number | null;
  low_f: number | null;
  precipitation_chance: number | null;
  condition: string | null;
  condition_name: string | null;
  condition_emoji: string | null;
  sunrise: string | null;
  sunset: string | null;
  moon_phase: string | null;
  moon_phase_name: string | null;
  moon_phase_emoji: string | null;
}
export interface WeatherAir {
  aqi: number | null;
  aqi_name: string | null;
  pm2_5: number | null;
  pm10: number | null;
}
export interface WeatherHistory {
  date: string;
  high: number | null;
  high_f: number | null;
  low: number | null;
  low_f: number | null;
  precipitation: number | null;
  precipitation_in: number | null;
  wind_max: number | null;
  wind_max_mph: number | null;
  sunrise: string | null;
  sunset: string | null;
  moon_phase: string | null;
  moon_phase_name: string | null;
  moon_phase_emoji: string | null;
}
export interface WeatherDeep {
  forecast: WeatherForecastPeriod[] | null;
  alerts: WeatherAlert[] | null;
  minutes: WeatherMinute[] | null;
  hours: WeatherHour[] | null;
  days: WeatherDay[] | null;
  air: WeatherAir | null;
  /** Only present when the call carried ?date=. */
  history?: WeatherHistory | null;
  /** Specialist measurements for the same observed current conditions. */
  current: WeatherCurrentDeep;
}
export interface WeatherCurrent extends Deep<WeatherCurrentDeep> {
  temperature: number | null;
  temperature_f: number | null;
  feels_like: number | null;
  feels_like_f: number | null;
  humidity: number | null;
  wind_speed: number | null;
  wind_speed_mph: number | null;
  wind_direction: number | null;
  condition: string | null;
  condition_name: string | null;
  condition_emoji: string | null;
  observed_at: string | null;
}
export interface WeatherStation {
  id: string;
  name: string | null;
  distance: number | null;
  distance_mi: number | null;
}
export interface Weather extends Omit<Deep<WeatherDeep>, 'current' | 'latitude' | 'longitude' | 'station'> {
  latitude: number;
  longitude: number;
  current: WeatherCurrent;
  station: WeatherStation | null;
}
export interface EmojiSkin {
  emoji: string;
  tone: string;
  unicode: string | null;
  hex: string | null;
}
interface EmojiFields extends Omit<Deep<EmojiDeep>, 'category' | 'emoji' | 'name' | 'shortcodes'> {
  emoji: string;
  name: string | null;
  shortcodes: string[];
  category: string | null;
}
interface EmojiSearchFields {
  q?: string;
  emojis: Emoji[];
  total?: number;
  next_offset?: number | null;
}
interface EmojiBrowseFields {
  emojis: Emoji[];
  total: number;
  next_offset: number | null;
}
export interface EmojiVariant {
  emoji: string;
  tones: string[];
}
export interface EmojiArtwork {
  svg?: string;
  png?: Record<string, string>;
  /** Only present when this asset has different rights from its provider. */
  license?: string;
  license_url?: string;
  attribution?: string;
}
export interface EmojiSource {
  id: string;
  version: string | null;
  source_url: string;
  license: string;
  license_url: string;
}
export interface EmojiNotice {
  id: string;
  license: string;
  notice: string;
}
export interface EmojiArtworkSource {
  style: string;
  version: string | null;
  unicode_version: string | null;
  source_url: string;
  license: string;
  license_url: string;
  attribution: string;
  notices: string[];
  loaded_coverage?: {
    svg: number;
    png: number;
  };
  flag_license?: {
    license: string;
    license_url: string;
    description: string;
  };
}
export interface EmojiMetadata {
  edition: string;
  max_version: string | null;
  source_version?: string;
  total: number;
  sources: EmojiSource[];
  artwork_sources: EmojiArtworkSource[];
  notices: EmojiNotice[];
  completeness: {
    complete: boolean | null;
  };
  [field: string]: unknown;
}
export interface EmojiCatalogScope {
  filters: Record<string, string>;
  total: number;
  complete_inventory: boolean;
}
export interface EmojiNativeSearchFacts {
  name: string | null;
  keywords: string[];
  order?: number | null;
}
export interface EmojiCatalogSearchFacts {
  native: Record<string, EmojiNativeSearchFacts>;
  localized_keywords?: string[];
}
export interface EmojiCatalogData {
  scope?: Omit<EmojiCatalogScope, 'total'>;
  search?: EmojiCatalogSearchFacts;
  localization?: EmojiCatalogLocalization;
  metadata: EmojiMetadata;
  total: number;
  emojis: Emoji[];
  forms: Record<string, string>;
  shortcodes: Record<'cldr' | 'github' | 'slack' | 'discord', Record<string, string[]>>;
  legacy: Record<string, string>;
}
export interface EmojiCatalogLocalization {
  requested_locale: string | null;
  resolved_locale: string | null;
  translated_names: number;
  translated_keywords: number;
  fallback_names: number;
  fallback_keywords: number;
}
export interface EmojiCategory {
  category: string;
  subcategories: string[];
}
export interface EmojiCategories {
  categories: EmojiCategory[];
}
/** UTF-16 code-unit positions. End is exclusive. */
export interface EmojiPosition {
  start: number;
  end: number;
}
/** Original input UTF-16 positions; end is exclusive. */
export interface EmojiUnresolved extends EmojiPosition {
  emoji?: string;
  shortcode?: string;
  reason: 'unknown' | 'ambiguous' | 'unavailable';
}
export interface Address {
  city_name: string | null;
  electoral?: PointElectoral | null;
  address: string | null;
  valid: boolean;
  registered: boolean | null;
  number: string | null;
  street: string | null;
  unit: string | null;
  city: string | null;
  county: string | null;
  county_name: string | null;
  state: string | null;
  state_name: string | null;
  postal: string | null;
  country: string | null;
  country_name: string | null;
  latitude: number | null;
  longitude: number | null;
}
export interface AddressSuggestion {
  city_name: string | null;
  address: string;
  number: string | null;
  street: string | null;
  unit: string | null;
  city: string | null;
  state: string | null;
  postal: string | null;
  latitude: number | null;
  longitude: number | null;
}
export interface AddressSearch {
  q: string;
  postal?: string | null;
  city_name?: string | null;
  state?: string | null;
  country?: string | null;
  addresses: AddressSuggestion[];
  /** Why suggestions are empty: more_input, missing_context or no_matches. Null with suggestions. Open to future values. Operational failures are errors. */
  reason?: string | null;
}
export interface CompanyCountry {
  name: string | null;
  blocs: string[];
  /** Levy name, such as VAT, GST or sales tax. Null when unknown or not applicable. */
  tax: string | null;
}
export interface CompanyDeep {
  activity: string | null;
  state_name: string | null;
  country_name: string | null;
  vat: string | null;
  gst: boolean | null;
  acn: string | null;
  siren: string | null;
  siege: boolean | null;
  kind: string | null;
  invoice: string | null;
}
export interface Company extends Omit<Deep<CompanyDeep>, 'active' | 'address' | 'city' | 'company' | 'country' | 'name' | 'postal' | 'registered' | 'state' | 'type' | 'valid'> {
  company: string | null;
  valid: boolean;
  registered: boolean | null;
  country: string | null;
  type: string | null;
  name: string | null;
  active: boolean | null;
  address: string | null;
  city: string | null;
  state: string | null;
  postal: string | null;
}
/** Directory listing claims. Exchange and symbol remain separate from legal identifiers. */
export interface CompanyProfileListing {
  exchange: string;
  symbol: string;
}
export interface CompanyProfileAddress24 {
  type: string;
  street: string | null;
  city: string | null;
  state: string | null;
  postal: string | null;
  country: string | null;
}
export interface CompanyProfileJurisdiction {
  country: string | null;
  state: string | null;
}
export interface CompanyProfileWebsite {
  domain: string;
  url: string | null;
}
export interface CompanyProfileIdentifier {
  type: string;
  authority: string;
  value: string;
}
export interface CompanyProfileIndustry {
  type: string;
  code: string;
  name: string | null;
}
/** Source-stated founding value. Precision is year, month, day, or a future open value. */
export interface CompanyProfileFounding {
  value: string;
  precision: string;
}
/** Reported workforce count for the stated basis, scope and measurement date. */
export interface CompanyProfileEmployees {
  count: number;
  as_of: string;
  /** Open string: headcount, full_time or full_time_equivalent. Older responses omit it. */
  basis?: string | null;
  /** Open string, currently legal_entity or consolidated_group. */
  scope: string;
  /** Open string, currently reported. */
  method?: string;
  approximate?: boolean;
}
/** Legal form recorded by a register; codes remain open strings. */
export interface CompanyProfileRegistrationLegalForm {
  code: string;
  name: string;
}
/** Source-recorded principal address. State and country_raw are not inferred ISO codes. */
export interface CompanyProfileRegistrationAddress {
  kind: string;
  line1: string | null;
  line2: string | null;
  city: string | null;
  state: string | null;
  postal: string | null;
  country_raw: string | null;
}
/** Registry-scoped legal facts; registration does not establish current operation or tax exemption. */
export interface CompanyProfileRegistration {
  authority: string;
  number: string;
  jurisdiction: CompanyProfileJurisdiction;
  role: string;
  legal_form: CompanyProfileRegistrationLegalForm;
  status: string;
  /** This register's reported entity-form date, not universal incorporation or founding. */
  formation_date: string | null;
  address: CompanyProfileRegistrationAddress | null;
}
/** Attribution for selected enrichment fields, not the whole company profile. */
export interface CompanyProfileSource {
  type: string;
  url: string;
  fields: string[];
  observed_at: string;
  /** Explicit source update timestamp or null; employee measurement dates remain in as_of. */
  updated_at: string | null;
}
/** Selected public business contacts. Purpose is source-reported or null. */
export interface CompanyProfilePhone {
  number: string;
  kind: string | null;
}
export interface CompanyProfileEmail {
  address: string;
  kind: string | null;
}
/** An associated domain and its recorded URL, when known. */
export type CompanyProfileDomain = CompanyProfileWebsite;
export interface CompanySocialProfile {
  platform: string | null;
  url: string;
  handle?: string | null;
}
export interface CompanyPhoneNumber {
  number: string;
  type: string | null;
  country?: string | null;
  e164?: string | null;
}
export interface CompanyEmailAddress {
  address: string;
  type?: string | null;
}
/** Directory detail, distinct from national-number CompanyDeep. Missing or null facts remain unknown. */
export interface CompanyProfileDeep {
  legal_name?: string | null;
  aliases?: string[] | null;
  jurisdiction?: CompanyProfileJurisdiction | null;
  status?: string | null;
  domains?: CompanyProfileDomain[] | null;
  social_profiles?: CompanySocialProfile[] | null;
  phone_numbers?: CompanyPhoneNumber[] | null;
  email_addresses?: CompanyEmailAddress[] | null;
  /** Earlier directory responses. */
  websites?: CompanyProfileWebsite[] | null;
  identifiers?: CompanyProfileIdentifier[] | null;
  incorporated?: string | null;
  addresses?: CompanyProfileAddress24[] | null;
  industries?: CompanyProfileIndustry[] | null;
  parent?: string | null;
  description?: string | null;
  /** Returned asset URL only. The SDK does not fetch it. */
  logo?: string | null;
  socials?: string[] | null;
  phones?: CompanyProfilePhone[] | null;
  emails?: CompanyProfileEmail[] | null;
  /** Founding claim, distinct from legal incorporation. Year-only dates stay year-only. */
  founded?: CompanyProfileFounding | null;
  employees?: CompanyProfileEmployees | null;
  /** Empty means no admitted registration facts; older editions may omit this member. */
  registrations?: CompanyProfileRegistration[] | null;
  sources?: CompanyProfileSource[] | null;
}
interface CompanyProfileFields extends Omit<Deep<CompanyProfileDeep>, 'address' | 'country' | 'id' | 'listings' | 'name' | 'website'> {
  id: string;
  name: string;
  country: string | null;
  website: string | null;
  listings: CompanyProfileListing[] | null;
  address: CompanyProfileAddress24 | null;
}
/** Why a candidate matched. Field/type/authority/exchange values remain extensible strings. */
export interface CompanyMatch {
  field?: string | null;
  value?: string | null;
  type?: string | null;
  authority?: string | null;
  exchange?: string | null;
}
export interface CompanyCandidate extends CompanyProfile {
  match: CompanyMatch;
}
export type CompanyProfile24 = Omit<CompanyProfileFields, 'founded' | 'employees' | 'socials' | 'social_profiles' | 'phone_numbers'> & {
  founded?: number;
  employees?: Omit<CompanyProfileEmployees, 'approximate'> | null;
  social_profiles?: {
    url: string;
    platform?: string | null;
    handle?: string | null;
  }[];
  phone_numbers?: (Omit<CompanyPhoneNumber, 'type'> & {
    type?: string;
  })[];
};
/** Follow next as a path on the same API with the same credentials and version. */
export type CompanySearch24 = {
  companies: (CompanyProfile24 & {
    match: CompanyMatch;
  })[];
  next: string | null;
};
/** A direct child industry code. */
export interface NaicsChild {
  naics: string;
  name: string;
}
/** A classification exclusion. Generic exclusions can have no linked codes. */
export interface NaicsExclusion {
  description: string;
  codes: NaicsChild[];
}
/** A query token corrected only during typo fallback. */
export interface NaicsCorrection {
  from: string;
  to: string;
}
/** The actual title, activity term or code that matched a search. */
export interface NaicsMatch {
  /** Currently name, term or naics. Future fields remain decodable. */
  field: string;
  text: string;
  /** Empty for exact, plural and prefix matches. */
  corrections: NaicsCorrection[];
}
/** US NAICS 2022 definition and hierarchy, including two-digit sector ranges. */
export interface Naics extends Omit<Deep<NaicsDeep>, 'country' | 'level' | 'match' | 'naics' | 'name' | 'parent' | 'parent_name' | 'year'> {
  naics: string;
  name: string;
  /** Hierarchy depth, from 2 (sector) to 6 (national industry). */
  level: number;
  parent: string | null;
  parent_name: string | null;
  /** Search evidence. Omitted on direct lookup and older responses. */
  match?: NaicsMatch | null;
  year: number;
  country: string;
}
/** Search records inherit country and revision from their envelope. */
export type NaicsSearchItem = Omit<Naics, 'country' | 'year'>;
export interface NaicsSearch {
  q: string;
  year: number;
  country: string;
  results: NaicsSearchItem[];
}
export interface CountryDeep {
  /** Latest available GDP in current US dollars. */
  gdp?: number | null;
  /** Latest available GDP per person in current US dollars. */
  gdp_per_capita?: number | null;
  /** Annual percent change; negative values indicate decline. */
  population_growth?: number | null;
  /** Share of population, from 0 to 100. */
  urban_population?: number | null;
  /** Share of population using the internet, from 0 to 100. */
  internet_users?: number | null;
  /** @deprecated Older deep contract. Current ISO identifiers live in Core. */
  iso3: string;
  /** @deprecated Older deep contract. Current iso_numeric lives in Core. */
  numeric: number;
  full_name: string | null;
  demonym: string | null;
  capital: string | null;
  capital_lat: number | null;
  capital_lon: number | null;
  region: string | null;
  subregion: string | null;
  population: number | null;
  /** @deprecated No longer returned. Retained for source compatibility. */
  population_period?: string | null;
  area: number | null;
  /** Land area in km2. */
  land_area?: number | null;
  /** Water area in km2. */
  water_area?: number | null;
  /** Coastline length in km. Zero is a known landlocked coastline. */
  coastline?: number | null;
  /** Mean elevation in metres above sea level. */
  elevation?: number | null;
  lowest_point?: CountryElevationPoint | null;
  highest_point?: CountryElevationPoint | null;
  tld: string | null;
  /** Levy name, such as VAT, GST or sales tax. Null when unknown or not applicable. */
  tax?: CountryTax | null;
  /** @deprecated Historical flat field; current responses use tax.rate. */
  tax_rate?: number | null;
  /** @deprecated Historical flat field; no longer returned. */
  tax_id_format?: string | null;
  /** @deprecated Historical flat field; no longer returned. */
  tax_id_regex?: string | null;
  borders: string[];
  /** Bloc memberships (EU, SCHENGEN, NATO, ...). Empty when none. */
  blocs: string[];
  week_start: string | null;
  units: string | null;
  driving_side: string | null;
  plugs: string[] | null;
  voltage: number | null;
  frequency: number | null;
  emergency: CountryEmergency | null;
  postal_format: string | null;
  postal_regex: string | null;
  ioc: string | null;
  fifa: string | null;
  plate: string | null;
  gdp_usd?: number | null;
  gdp_per_capita_usd?: number | null;
  population_growth_percent?: number | null;
  urban_population_percent?: number | null;
  internet_users_percent?: number | null;
  /** Average terrain elevation in meters above sea level. */
  elevation_average?: number | null;
}
export interface CountryElevationPoint {
  name: string | null;
  /** Elevation in metres above sea level. Values below sea level are negative. */
  elevation: number;
}
export interface StateTax {
  name: string | null;
  /** Reference rate in percent. Choose the geographic scope for the task. */
  rate: number | null;
}
export interface PostalTax extends StateTax {
  /** Components of the combined ZIP reference rate, in percent. */
  rate_state: number | null;
  rate_county: number | null;
  rate_city: number | null;
  rate_special: number | null;
}
export interface StateDeep {
  /** @deprecated Older deep contract. Read Core iso_code on the current contract. */
  iso_3166_2?: string | null;
  population: number | null;
  /** @deprecated No longer returned. Retained for source compatibility. */
  population_period?: string | null;
  /** Total area in km2. */
  area: number | null;
  tax: StateTax;
}
export interface CountyDeep {
  population: number | null;
  /** @deprecated No longer returned. Retained for source compatibility. */
  population_period?: string | null;
  /** Total area in km2 (land + water, or the official total). */
  area: number | null;
  /** Land area in km2. Null when the source publishes total only. */
  land_area: number | null;
  /** Water area in km2. Null when the source publishes total only. */
  water_area: number | null;
  seat: {
    city: string | null;
    name: string;
  } | null;
  /** Median annual property tax payable on owner-occupied homes in this statistical area. Null when unsupported, missing or censored. */
  property_tax?: PropertyTax | null;
}
export interface CityDeep {
  /** What this city is the capital of: country, state, county, or null. */
  capital_of: 'country' | 'state' | 'county' | null;
  elevation: number | null;
  elevation_ft: number | null;
  population: number | null;
  /** @deprecated No longer returned. Retained for source compatibility. */
  population_period?: string | null;
  /** Exact observation date for a reviewed same-grain count; omitted for legacy undated counts. */
  population_observed_on?: string;
  /** Published population basis, for example registered_population. */
  population_basis?: string;
  /** Total area in km2 (land + water, or the official total). */
  area: number | null;
  /** Land area in km2. Null when the source publishes total only. */
  land_area: number | null;
  /** Water area in km2. Null when the source publishes total only. */
  water_area: number | null;
}
export interface PostalDeep {
  elevation: number | null;
  elevation_ft: number | null;
  population: number | null;
  /** @deprecated No longer returned. Retained for source compatibility. */
  population_period?: string | null;
  /** Total area in km2. Null when the source has no water split. */
  area: number | null;
  /** Land area in km2. Null where the source has none. */
  land_area: number | null;
  /** Water area in km2. Null where the source has none. */
  water_area: number | null;
  currency: string | null;
  /** Same-country postal codes, preserving leading zeros and source order. */
  neighbors: string[];
  tax?: PostalTax;
  /** Missing/null is unknown; [] is an observed result outside all covered areas. */
  metros?: PostalMetro[] | null;
  /** Median annual property tax payable on owner-occupied homes in this statistical area. Null when unsupported, missing or censored. */
  property_tax?: PostalPropertyTax | null;
}
export interface PhoneDeep {
  /** NPA-derived state code (US/CA). */
  state: string | null;
  state_name: string | null;
  /** Numbering-plan IANA zone. Null when the prefix covers more than one zone, or invalid. Not the handset. */
  timezone: string | null;
}
export interface CarrierDeep {
  city_name: string | null;
  /** Issuing rate-center city. */
  city: string | null;
  state: string | null;
  state_name: string | null;
}
export interface HlrDeep {
  /** Network diagnostics available from the last check. Null when unconfirmed. */
  roaming: boolean | null;
  roaming_network: string | null;
  /** ISO2, uppercase. */
  roaming_country: string | null;
  /** Serving network name at the last check. */
  network: string | null;
  original_network: string | null;
  mcc: string | null;
  mnc: string | null;
}
export interface LanguageDeep {
  /** @deprecated Older deep contract. Read Core iso_alpha3 on the current contract. */
  iso3?: string | null;
  /** @deprecated Older deep contract. Current country associations live in Core. */
  countries?: string[] | null;
}
export interface NameDeep {
  gender: 'male' | 'female' | null;
  /** Compact name using CLDR formatting rules. */
  short?: string | null;
  /** Name formatted for a directory listing. */
  directory?: string | null;
  /** Name initials using CLDR formatting rules. */
  initials?: string | null;
}
/** How an offsetless source wall time selected an instant. */
export interface TimeResolution {
  kind?: string | null;
  policy?: string | null;
  /** Signed wall-clock adjustment. Zero for unique and overlapping times. */
  adjustment_seconds?: number | null;
  /** Chronological alternatives. Empty means the wall time is unique. */
  alternatives?: TimeResolutionAlternative[] | null;
}
export interface TimeResolutionAlternative {
  at?: string | null;
  unix?: number | null;
  offset?: string | null;
}
export interface TimezoneDeep {
  /** Rule-defined standard offset. Seasonal changes may be negative. */
  standard_offset?: string | null;
  standard_offset_seconds?: number | null;
  dst_offset_seconds?: number | null;
  /** Current DST-flag interval, or the next within 400 days. */
  season?: TimeSeason | null;
  /** Pinned rules used by canonical Time. */
  timezone_database_version?: string | null;
  /** Null when no offsetless conversion was resolved. */
  resolution?: TimeResolution | null;
  name: string | null;
  /** Whole minutes, truncated toward zero for historical second offsets. */
  offset_minutes: number | null;
  offset_seconds?: number | null;
  next_dst: TimezoneNextDst | null;
}
export interface TimezoneConversionTargetDeep {
  name: string | null;
  offset_minutes: number;
  offset_seconds?: number;
}
export interface DateInfoDeep {
  year: number | null;
  month: number | null;
  month_name: string | null;
  day: number | null;
  /** ISO weekday, Monday 1 to Sunday 7. */
  weekday: number | null;
  weekday_name: string | null;
  /** ISO 8601 week number. */
  week: number | null;
  /** The year that ISO week belongs to. Differs from year around January 1. */
  week_year: number | null;
  day_of_year: number | null;
  quarter: number | null;
  leap: boolean | null;
  days_in_month: number | null;
}
export interface EmojiDeep {
  subcategory?: string | null;
  base?: string | null;
  variants?: EmojiVariant[];
  codepoints: string[];
  hex: string;
  status: string | null;
  version: string | null;
  keywords: string[];
  skins: EmojiSkin[];
  artwork?: Record<string, EmojiArtwork>;
}
export interface NaicsDeep {
  description: string | null;
  children: NaicsChild[];
  /** Classification exclusions. Omitted or null on older responses. */
  exclusions?: NaicsExclusion[] | null;
}
export interface CountryEmergency {
  police: string | null;
  ambulance: string | null;
  fire: string | null;
}
export interface PostalMetrosDeep {
  metros?: PostalMetro[] | null;
}
export interface PointCity {
  name: string;
  name_local: string | null;
  type: string | null;
  state: string | null;
  state_name: string | null;
  country: string;
  country_name: string | null;
  latitude: number | null;
  longitude: number | null;
  distance: number;
  distance_mi: number;
  city: string;
}
export interface WeatherCurrentDeep {
  dewpoint: number | null;
  dewpoint_f: number | null;
  wind_gust: number | null;
  wind_gust_mph: number | null;
  pressure: number | null;
  pressure_inhg: number | null;
  visibility: number | null;
  visibility_mi: number | null;
}
/** Compact Postal property-tax estimate. Currency is supplied by Postal Deep, not repeated here. */
export interface PostalPropertyTax {
  /** Median annual tax payable; not a rate or an individual property bill. */
  annual_median: number;
  /** Legacy richer responses only; absent in the current compact record. */
  currency?: string | null;
  /** Legacy reporting period; absent values stay unknown. */
  period?: string | null;
}
/** Property-tax estimate for an area, not a specific property. */
export interface PropertyTax {
  /** Median annual tax payable, in currency units adjusted to the final year of period. Not a tax rate or an individual property bill. */
  annual_median: number;
  /** ISO 4217 currency code, currently USD. */
  currency: string;
  /** Reporting period, YYYY-YYYY. Monetary amounts use the final year of this period. */
  period: string;
}
export interface TimeLocationInput {
  type: string;
  value: string;
}
export interface TimeLocationCandidate24 {
  id?: string | null;
  name?: string | null;
  country?: string | null;
  state?: string | null;
  timezone?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}
/** Matched place on success, or resolution choices when no clock is available. */
export type TimeLocationCandidate = Omit<TimeLocationCandidate24, 'id'> & {
  city?: string;
};
export interface TimeLocation extends TimeLocationCandidate {
  input?: TimeLocationInput;
  status?: string;
  candidates?: TimeLocationCandidate[];
  truncated?: boolean;
  source?: string;
}
export type Industry = Naics;
export type IndustryChild = NaicsChild;
export type IndustryCorrection = NaicsCorrection;
export type IndustryDeep = NaicsDeep;
export type IndustryExclusion = NaicsExclusion;
export type IndustryMatch = NaicsMatch;
type IndustrySearchFields = NaicsSearch;
/** Raw HTTP 2.4 search response for /industry and /naics. */
export type IndustrySearch24 = Omit<IndustrySearchFields, 'results'> & {
  industries: (IndustrySearchItem & {
    match: NaicsMatch;
  })[];
};
export type IndustrySearchItem = NaicsSearchItem;
export interface EmojiConversion {
  text: string;
  unresolved: EmojiUnresolved[];
}
export type CityLevel = 'municipality' | 'subdivision' | 'locality' | 'metropolitan_area';
export type CityGrain = CityLevel;
interface CityParentFields {
  id: string;
  name: string | null;
  name_local: string | null;
  country: string;
  state: string | null;
  type: string | null;
  grain: CityGrain | null;
}
export interface CityMatch {
  type: string;
  value: string;
  language: string | null;
  source?: string;
  edit_distance?: number | null;
}
export interface CityAmbiguityCandidate {
  id: string;
  object: 'city';
  name?: string | null;
  name_local?: string | null;
  country?: string | null;
  country_name?: string | null;
  state?: string | null;
  state_name?: string | null;
  type?: string | null;
}
export type CityResource = City & {
  object: 'city';
  distance?: number;
  distance_mi?: number;
};
export interface CityCollection {
  object: 'list';
  data: CityResource[];
  has_more?: boolean;
  url?: string;
  /** Opaque, query-bound continuation. Keep the same options on the next call. */
  next_cursor: string | null;
  q?: string;
  country?: string;
  state?: string | null;
  type?: string;
  grain?: CityGrain;
  aliases?: boolean;
  city?: string;
  radius?: number;
  unit?: string;
}
interface CityListFields {
  type?: string;
  cities: City[];
  next_cursor: string | null;
  country?: string;
  state?: string | null;
}
interface CityRelationsFields extends CityCollection {
  city_id: string;
  relationship: 'children' | 'ancestors' | 'siblings';
  coverage: 'partial';
  parent_id?: string | null;
}
/** Raw HTTP 2.4 ancestors, children or siblings response. */
export type CityRelations24 = Pick<CityRelationsFields, 'city_id' | 'relationship' | 'coverage' | 'parent_id'> & {
  cities: City24[];
  next: string | null;
};
export type CitySearch24 = Omit<CitySearchFields, 'cities' | 'grain' | 'next_cursor'> & {
  level?: CityLevel;
  cities: City24[];
  next: string | null;
};
export type CityList24 = Omit<CityListFields, 'cities' | 'next_cursor'> & {
  level?: CityLevel;
  cities: City24[];
  next: string | null;
};
export type CityNearbyCoordinates24 = Omit<CityNearbyCoordinatesFields, 'nearby' | 'next_cursor'> & {
  nearby: CityNearest24[];
  next: string | null;
};
export type CityNearby24 = Omit<CityNearbyFields, 'nearby' | 'next_cursor'> & {
  nearby: CityNearest24[];
  next: string | null;
};
export type CityDistance24 = Omit<CityDistanceFields, 'object'>;
export type CityAmbiguityCandidate24 = Omit<CityAmbiguityCandidate, 'object'>;
export interface EmojiVariant24 extends EmojiVariant {
  unicode?: string | null;
  hex?: string | null;
}
/** When profile details are included, variants contains the entire tone family in catalog order. */
export type Emoji24 = Omit<EmojiFields, 'variants' | 'skins'> & {
  variants?: EmojiVariant24[];
};
export type EmojiParse24 = {
  emojis: (Emoji24 & {
    positions: EmojiPosition[];
  })[];
};
export type EmojiBrowse24 = Omit<EmojiBrowseFields, 'emojis' | 'next_offset'> & {
  emojis: Emoji24[];
  next: string | null;
};
export type EmojiSearch24 = Omit<EmojiSearchFields, 'emojis' | 'total' | 'next_offset'> & {
  emojis: Emoji24[];
  total: number;
  next: string | null;
};
interface CityDistanceFields {
  object: 'city_distance';
  from: string;
  to: string;
  /** Great-circle kilometers between stored centers; null when coordinates are unknown. */
  distance: number | null;
  distance_mi: number | null;
  method: 'great_circle';
}
interface CityNearbyCoordinatesFields {
  nearby: CityNearest[];
  next_cursor: string | null;
  latitude: number;
  longitude: number;
  radius: number;
  unit: string;
}
export interface Currency {
  currency: string | null;
  /** ISO 4217 numeric currency code. */
  iso_numeric?: number | null;
  /** @deprecated Older servers use numeric. Read iso_numeric on the current contract. */
  numeric?: number | null;
  name: string | null;
  name_plural?: string | null;
  symbol: string | null;
  symbol_native: string | null;
  digits: number | null;
  countries: string[] | null;
}
export interface CurrencyRate {
  base: string;
  quote: string;
  rate: number;
  date: string | null;
  /** With amount= only: echo of the amount asked. */
  amount?: number;
  /** With amount= only: amount times rate, rounded to the quote currency minor-unit digits. */
  converted?: number | null;
  source?: string;
}
export type CurrencyDeep = Record<string, never>;
/** Alternative geographic tax references in percent, never additive. */
export interface PostalTax {
  name: string | null;
  rate: number | null;
  rate_state: number | null;
  rate_county: number | null;
  rate_city: number | null;
  rate_special: number | null;
}
/** @deprecated Use County. Returned JSON uses county on API 2.2. */
export type District = County;
/** @deprecated Use CountyDeep. */
export type DistrictDeep = CountyDeep;
/** @deprecated Use StateCountyItem. */
export type StateDistrictItem = StateCountyItem;
/** @deprecated Use StateCountyDeep. */
export type StateDistrictDeep = StateCountyDeep;
/** @deprecated Use StateCounties. Returned JSON uses counties on API 2.2. */
export type StateDistricts = StateCounties;
/** Responses returned by the current SDK. */
export type Ip25 = Ip24 & {
  map?: string | null;
  city_name?: string | null;
};
export type CityParent25 = Omit<CityParent24, 'id'> & {
  city: CityParent24['id'];
};
export type City25 = Omit<City24, 'id' | 'parent'> & {
  city: City24['id'];
  map?: string | null;
  parent: CityParent25 | null;
};
export type Ip = Ip25;
export type City = City25;
export type CityParent = CityParent25;
export type CityNearest = City25 & Pick<CityNearest24, 'distance' | 'distance_mi'>;
export type CitySearch = Omit<CitySearch24, 'cities'> & {
  cities: City25[];
};
export type CityNearby = Omit<CityNearby24, 'nearby'> & {
  city_name: string | null;
  nearby: CityNearest[];
};
export type CityNearbyCoordinates = Omit<CityNearbyCoordinates24, 'nearby'> & {
  nearby: CityNearest[];
};
export type CityList = Omit<CityList24, 'cities'> & {
  cities: City25[];
};
export type CityDistance = CityDistance24;
export type CityRelations = Omit<CityRelations24, 'cities' | 'city_id' | 'parent_id'> & {
  city: string;
  parent?: {
    city: string;
  } | null;
  cities: City25[];
};
export type CompanyProfileAddress = CompanyProfileAddress24 & {
  city_name: string | null;
};
export type CompanyProfile = Omit<CompanyProfile24, 'id' | 'parent' | 'address' | 'addresses'> & {
  company: string;
  address: CompanyProfileAddress | null;
  addresses?: CompanyProfileAddress[] | null;
  parent?: {
    company: string;
  } | null;
};
export type CompanySearch = {
  companies: CompanyCandidate[];
  next: string | null;
};
export type Hlr = Hlr24;
export interface Domain26 {
  domain: string;
  subdomain: string | null;
  registered: boolean | null;
  registration: DomainRegistration | null;
}
export type Domain = Domain26;
export type Time = Omit<Time24, 'location'> & {
  location?: ({
    status: 'resolved';
  } & Omit<TimeLocationCandidate, 'timezone'>) | {
    status: 'ambiguous' | 'not_found';
    input: TimeLocationInput;
    candidates: TimeLocationCandidate[];
    truncated: boolean;
  };
};
export type TimeZones = TimeZones24;
export type HolidayDate = HolidayDate24;
export type Emoji = Emoji24;
export type EmojiSearch = EmojiSearch24;
export type EmojiBrowse = EmojiBrowse24;
export type EmojiParse = EmojiParse24;
export type IndustrySearch = IndustrySearch24;
export type Useragent = Useragent24;
export type Timezone = Time;
/** The code identifies the record type in a 2.4 exact-lookup conflict. */
type LookupConflict24 = {
  code: 'ambiguous_city';
  matches: CityAmbiguityCandidate24[];
} | {
  code: 'ambiguous_company';
  matches: {
    id: string;
    name: string;
  }[];
} | {
  code: 'ambiguous_state';
  matches: {
    country: string;
    state: string;
    name: string;
    type: string | null;
  }[];
} | {
  code: 'ambiguous_county';
  matches: {
    country: string;
    state: string | null;
    county: string;
    name: string;
  }[];
} | {
  code: 'ambiguous_emoji';
  matches: {
    emoji: string;
    name: string;
  }[];
};
type LookupConflict25 = Exclude<LookupConflict24, {
  code: 'ambiguous_city' | 'ambiguous_company';
}> | {
  code: 'ambiguous_company';
  matches: {
    company: string;
    name: string;
  }[];
} | {
  code: 'ambiguous_city';
  matches: (Omit<CityAmbiguityCandidate24, 'id'> & {
    city: string;
  })[];
};
/** Every non-2xx response from the API. Branch on `code`, never on `message`. */
export declare class ParseAPIError extends Error {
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
  candidates?: CityAmbiguityCandidate[];
  matches?: LookupConflict25['matches'];
  /** Country codes that can qualify a 2.4 ambiguous Postal lookup. */
  countries?: string[];
  /** After this check, code narrows matches to the corresponding resource type. */
  hasMatches(): this is this & LookupConflict25;
  /** Decode a parsed HTTP error, including when using raw 2.4 requests with fetch. */
  static fromResponse(status: number, payload: unknown, retryAfter?: string | null): ParseAPIError;
  constructor(status: number, code: string, message: string, docs?: string | null, requestId?: string | null, retryAfter?: string | null);
}
/** Account-owned file workflows. File bytes travel directly to the returned upload URL. */
export interface BulkClientOptions {
  /** ParseAPI website origin. Separate from the lookup client's baseUrl. */
  webUrl?: string;
  /** Request timeout in milliseconds. Defaults to 10000. */
  timeoutMs?: number;
  /** Custom fetch implementation for this client. */
  fetch?: typeof fetch;
}
export interface BulkRequestOptions {
  signal?: AbortSignal;
}
export interface BulkUploadInput {
  filename: string;
  file_size: number;
  country?: string;
  lang?: string;
}
export interface BulkPreviewInput {
  checks?: string[];
}
export interface BulkStartInput {
  quote_id: string;
  max_cost_cents: number;
}
/** Public checks supported by the current file workflow. */
export declare const BULK_CHECKS: readonly ['email', 'phone', 'carrier', 'caller', 'hlr', 'ip', 'domain', 'useragent', 'country', 'postal', 'address', 'name', 'date'];
export interface BulkUpload {
  id: string;
  rail: string;
  upload_url: string;
  upload_headers: Record<string, string>;
  upload_method: 'PUT';
  upload_expires_at: string;
  [key: string]: unknown;
}
/** Status and previews retain server fields, including unknown and nullable results. */
export interface BulkJob {
  id: string;
  status: string;
  [key: string]: unknown;
}
export interface BulkStatus {
  job: BulkJob;
  poll_after_seconds?: number | null;
  [key: string]: unknown;
}
export interface BulkQuote {
  id: string;
  currency: 'USD';
  cost_cents: number;
  expires_at: string | null;
  [key: string]: unknown;
}
export interface BulkPreview extends BulkStatus {
  quote: BulkQuote | null;
}
/** A short-lived download capability. Fetch this URL without an API key header. */
export interface BulkResult {
  id: string;
  download_url: string;
  expires_at: string;
  [key: string]: unknown;
}
export interface BulkClient {
  /** Create a job and return the signed URL for sending file bytes. */
  prepareUpload(input: BulkUploadInput, options?: BulkRequestOptions): Promise<BulkUpload>;
  /** Compatibility name for prepareUpload. */
  upload(input: BulkUploadInput, options?: BulkRequestOptions): Promise<BulkUpload>;
  preview(id: string, input?: BulkPreviewInput, options?: BulkRequestOptions): Promise<BulkPreview>;
  start(id: string, input: BulkStartInput, options?: BulkRequestOptions): Promise<BulkStatus>;
  status(id: string, options?: BulkRequestOptions): Promise<BulkStatus>;
  result(id: string, options?: BulkRequestOptions): Promise<BulkResult>;
}
/** Create a Bulk client. Requests are never retried automatically, including upload creation. */
export declare function createBulkClient(apiKey?: string, options?: BulkClientOptions): BulkClient;
/** @deprecated Retained for source compatibility. VAT lookups have been retired. */
type RetiredVatOperation = 'vat';
/** A proposed task contains operation counts, never lookup inputs. */
export interface PreflightOperation {
  operation: 'email' | 'email_verify' | 'domain' | 'dns' | 'mx' | 'country' | 'carrier' | 'caller' | 'hlr' | 'ip' | 'phone' | 'postal' | RetiredVatOperation;
  /** Positive integer, at most 100000. */
  count: number;
}
export interface PreflightTask {
  /** One to twenty rows, totaling at most 100000 lookups. */
  operations: PreflightOperation[];
  /** Nonnegative USD decimal string with at most two fractional digits. Advisory, never an enforced cap. */
  budget_usd?: string;
}
export interface PreflightOperationEstimate {
  operation: string;
  count: number;
  permitted: boolean;
  reason: string | null;
  /** Attempts per lookup under the default SDK retry policy. */
  max_http_attempts: number;
  pooled_requests_max: number;
  metered_units_max: number;
}
export interface PreflightCost {
  currency: string;
  status: string;
  minimum_usd: string;
  /** Additional charges assuming included units are exhausted. Null when the effective rate is unknown. */
  maximum_usd: string | null;
  /** Additional charges using currently unallocated included units. */
  projected_maximum_usd: string | null;
  on_demand_unit_price_usd: string | null;
}
export interface PreflightPooledCapacity {
  advisory: true;
  required_max: number;
  policy: string | null;
  limit: number | null;
  used_at_snapshot: number | null;
  remaining_at_snapshot: number | null;
  /** Unix seconds, or null when no active grace deadline is known. */
  grace_until: number | null;
  /** Unix seconds. */
  reset_at: number;
  allowed_at_snapshot: boolean | null;
  status: string;
}
export interface PreflightEmailCapacity {
  advisory: true;
  required_max: number;
  included_limit: number;
  reserved_at_snapshot: number | null;
  unallocated_included_at_snapshot: number | null;
  projected_overage_units_max: number | null;
  on_demand_enabled: boolean | null;
  fits_unallocated_capacity: boolean | null;
  /** Unix seconds. */
  reset_at: number;
}
export interface PreflightSpendCapacity {
  advisory: true;
  currency: string;
  cap_usd: string | null;
  cap_status: string;
  reserved_usd_at_snapshot: string | null;
  unallocated_usd_at_snapshot: string | null;
  /** Unix seconds. */
  reset_at: number;
}
/** A credential-specific estimate. Counters are advisory and can change during execution. */
export type Preflight24 = Preflight;
export interface Preflight {
  schema_version: string;
  api_version: string;
  /** ISO 8601 evaluation time. */
  evaluated_at: string;
  estimate_only: true;
  /** Permission for the requested features, separate from available capacity. */
  permitted: boolean;
  operations: PreflightOperationEstimate[];
  cost: PreflightCost;
  capacity: {
    meters?: Record<string, {
      advisory: true;
      required_max: number;
      included_limit: number;
      reserved_at_snapshot: number | null;
      unallocated_included_at_snapshot: number | null;
      on_demand_enabled: boolean | null;
      on_demand_unit_price_usd: string | null;
      reset_at: number;
    }>;
    pooled_requests: PreflightPooledCapacity;
    email_verifications: PreflightEmailCapacity;
    shared_on_demand_spend: PreflightSpendCapacity;
  };
  budget?: {
    amount_usd: string;
    within_maximum: boolean | null;
    enforced: false;
  };
  assumptions: string[];
  warnings: string[];
}
/** Additional-charge budget enforced only for lookups run through this task. */
export interface AgentTaskInput {
  operations: PreflightOperation[];
  budget_usd: string;
}
export interface AgentTaskLookupInput {
  operation: PreflightOperation['operation'];
  value: string;
  country?: string;
}
export interface AgentTask {
  id: string;
  status: string;
  api_version: string;
  created_at: string;
  expires_at: string;
  result_expires_at: string;
  budget: {
    currency: string;
    enforced: true;
    maximum_usd: string;
    spent_usd: string;
    reserved_usd: string;
    remaining_usd: string;
  };
  operations: {
    operation: string;
    count: number;
    allocated: number;
    completed: number;
    remaining: number;
  }[];
}
/** Inspect status_code and result. Saved errors also replay without new usage. */
export interface AgentTaskResult<T = unknown> {
  status_code: number;
  result: T;
  receipt: {
    task_id: string;
    request_id: string;
    operation: string;
    metered_unit: boolean;
    additional_cost_usd: string;
    checked_at: string;
    api_version: string;
    retry_after?: string;
  };
}
export interface EmojiCatalogSearchPage {
  q: string;
  emojis: Emoji[];
  total: number;
  next_offset: number | null;
}
export type EmojiCatalogBrowsePage = Omit<EmojiCatalogSearchPage, 'q'>;
export interface EmojiCatalogLookupOptions {
  deep?: boolean;
  shortcodeSource?: string;
}
export interface EmojiCatalogSearchOptions {
  deep?: boolean;
  limit?: number;
  offset?: number;
  category?: string;
  subcategory?: string;
  version?: string;
  maxVersion?: string;
  includeSkinTones?: boolean;
}
export interface EmojiCatalogParseOptions {
  deep?: boolean;
}
export interface EmojiCatalogConvertOptions {
  direction: 'to_shortcodes' | 'to_emoji';
  shortcodeSource: 'cldr' | 'github' | 'slack' | 'discord';
}
export interface EmojiCatalogRegexOptions {
  qualifiedOnly?: boolean;
  components?: boolean;
}
/** A local validation or resolution failure. No HTTP request was made. */
export declare class EmojiCatalogError extends Error {
  readonly code: 'validation_error' | 'not_found' | 'invalid_catalog';
  constructor(code: 'validation_error' | 'not_found' | 'invalid_catalog', message: string);
}
/** Immutable local snapshot. All operations are synchronous and use no network. */
export declare class EmojiCatalog {
  private readonly data;
  private readonly byGlyph;
  private readonly names;
  private readonly aliases;
  private readonly sourceAliases;
  private readonly encodings;
  private readonly searchFacts;
  private readonly categoryKeys;
  private readonly subcategoryKeys;
  private readonly filterCache;
  private searchReady;
  private readonly compareNames;
  private segmenter?;
  constructor(data: EmojiCatalogData);
  /** Build once on first search; shared normalized strings avoid repeated annotation copies. */
  private ensureSearch;
  private encoding;
  /** Evidence for the full server inventory; scope() identifies this downloaded subset. */
  metadata(): EmojiMetadata;
  /** Filters, local record count and whether this download contains the full server inventory. */
  scope(): EmojiCatalogScope;
  lookup(input: string, options?: EmojiCatalogLookupOptions): Emoji;
  search(query: string, options?: EmojiCatalogSearchOptions): EmojiCatalogSearchPage;
  browse(options?: EmojiCatalogSearchOptions): EmojiCatalogBrowsePage;
  /** Unknown and ambiguous inputs remain literal; positions refer to untouched input. */
  convert(text: string, options: EmojiCatalogConvertOptions): EmojiConversion;
  /** Whole-grapheme predicate. Use parse() to extract emoji from prose with positions. */
  regex(options?: EmojiCatalogRegexOptions): RegExp;
  categories(): EmojiCategories;
  parse(text: string, options?: EmojiCatalogParseOptions): EmojiParse;
  private project;
  private page;
  private filtered;
}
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
export type StateOptions = LanguageOption & {
  country?: string;
} & DeepOption & RequestOptions;
export type StateCountiesOptions = LanguageOption & {
  country?: string;
} & DeepOption & RequestOptions;
export type CountyOptions = LanguageOption & {
  country?: string;
  state?: string;
} & DeepOption & RequestOptions;
/** @deprecated Use StateCountiesOptions. */
export type StateDistrictsOptions = StateCountiesOptions;
/** @deprecated Use CountyOptions. */
export type DistrictOptions = CountyOptions;
export type CityOptions = LanguageOption & CityScopeOptions & CityResponseOptions & {
  aliases?: boolean;
  ambiguity?: 'error';
} & DeepOption & RequestOptions;
export type CityIdOptions = LanguageOption & CityResponseOptions & {
  hierarchy?: boolean;
} & DeepOption & RequestOptions;
export type CitySearchOptions = LanguageOption & CityScopeOptions & CityCollectionFilters & CityPagingOptions & CityResponseOptions & {
  aliases?: boolean;
  limit?: number;
  sort?: CitySort;
  match?: 'exact' | 'prefix' | 'fuzzy';
  maxDistance?: 1 | 2;
} & DeepOption & RequestOptions;
export type CityNearestOptions = LanguageOption & CityScopeOptions & CityResponseOptions & DeepOption & RequestOptions;
export type CityNearbyOptions = LanguageOption & CityScopeOptions & CityCollectionFilters & CityPagingOptions & CityResponseOptions & {
  aliases?: boolean;
  ambiguity?: 'error';
  radius?: number;
  unit?: 'km' | 'mi';
  limit?: number;
  sort?: CitySort;
} & DeepOption & RequestOptions;
/** Pass country when known. Codes shared by multiple countries need it. */
export type PostalOptions = LanguageOption & {
  country?: string;
} & DeepOption & RequestOptions;
export type PostalNearbyOptions = LanguageOption & {
  country?: string;
  radius?: number;
  unit?: 'km' | 'mi';
} & DeepOption & RequestOptions;
export type PostalDistanceOptions = LanguageOption & {
  country?: string;
} & DeepOption & RequestOptions;
export type AddressOptions = {
  country?: string;
} & DeepOption & RequestOptions;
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
export type CompanyOptions = LanguageOption & {
  country?: string;
} & DeepOption & RequestOptions;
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
export type PhoneOptions = {
  country?: string;
} & DeepOption & RequestOptions;
/** Available location detail is included within the same carrier unit. */
export type CarrierOptions = {
  country?: string;
} & DeepOption & RequestOptions;
export type CallerOptions = {
  country?: string;
} & RequestOptions;
/** Look up phone status at the last check. Read assigned and reachable for the last check. Cached results may be returned. Null means unconfirmed. This check includes network diagnostics within the same metered lookup. No automatic retries by default. */
export type HlrOptions = {
  country?: string;
} & DeepOption & RequestOptions;
/** Public website hostname only. Optional formatting and request controls. */
export type StackOptions = {
  pretty?: boolean;
} & DeepOption & RequestOptions;
export type DomainOptions = DeepOption & RequestOptions;
export type AsnOptions = LanguageOption & RequestOptions;
/** Request controls for a card-prefix reference lookup. */
export type CardOptions = DeepOption & RequestOptions;
/** Published DNS records. Omit type to check all ten supported types. Values retain DNS presentation syntax. */
export type DnsOptions = {
  type?: string;
} & RequestOptions;
export type MxOptions = RequestOptions;
export type UseragentOptions = DeepOption & RequestOptions;
/** US NAICS 2022 code lookup, using pooled requests. */
export type IndustryOptions = DeepOption & RequestOptions;
/** Keyword search. Limit defaults to 10 and accepts 1-50. */
export type IndustrySearchOptions = {
  limit?: number;
} & DeepOption & RequestOptions;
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
export type TimezoneOptions = LanguageOption & {
  datetime?: string;
  at?: string;
  to?: string | readonly string[];
} & DeepOption & RequestOptions;
export type TimezoneAtOptions = TimezoneOptions;
export type DateOptions = LanguageOption & {
  format?: 'mdy' | 'dmy';
  to?: string;
} & DeepOption & RequestOptions;
export type DateTodayOptions = LanguageOption & {
  to?: string;
} & DeepOption & RequestOptions;
export type HolidayOptions = {
  year?: number;
} & RequestOptions;
export type HolidayDateOptions = RequestOptions;
export type ElevationOptions = RequestOptions;
/** Resolve the country, state, county and timezone at coordinates. Eligible plans include terrain, compact nearest-city context and supported electoral detail on paid plans; existing accounts retain their current Deep access. The timezone ID stays in core. The nearest city is null when none is within 200 km. */
export type PointOptions = LanguageOption & DeepOption & RequestOptions;
/** Get current conditions in metric and imperial units. Eligible plans include specialist current measurements, forecasts and related detail. A date selects a past UTC day (YYYY-MM-DD) in history alongside current conditions. */
export type WeatherOptions = DeepOption & {
  /** Past UTC day, YYYY-MM-DD. Requires paid deep and populates history alongside current. */
  date?: string;
} & RequestOptions;
export type EmojiOptions = LanguageOption & {
  shortcodeSource?: string;
} & DeepOption & RequestOptions;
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
export type EmojiConvertOptions = RequestOptions & {
  direction: 'to_shortcodes' | 'to_emoji';
  shortcodeSource?: 'cldr' | 'github' | 'slack' | 'discord';
};
interface DeepOption {
  /** @deprecated Profile fields are automatic in HTTP 2.4. */
  deep?: boolean;
}
export declare function parseAPI(apiKey?: string, options?: ParseAPIOptions): {
  /** Create a bounded task. Reuse the same request ID and inputs on retries. */
  task: ((input: AgentTaskInput, requestId: string, opts?: RequestOptions) => Promise<AgentTask>) & {
    create: (input: AgentTaskInput, requestId: string, opts?: RequestOptions) => Promise<AgentTask>;
    get: (id: string, opts?: RequestOptions) => Promise<AgentTask>;
    cancel: (id: string, opts?: RequestOptions) => Promise<AgentTask>;
    /** Reuse requestId with identical inputs to recover the saved result without another lookup or charge. */
    lookup: <T = unknown>(id: string, input: AgentTaskLookupInput, requestId: string, opts?: RequestOptions) => Promise<AgentTaskResult<T>>;
  };
  /** Estimate task access, capacity and additional charges. Requires a secret key. Reserves no units or money and does not enforce the supplied budget. */
  preflight: (task: PreflightTask, opts?: RequestOptions) => Promise<Preflight>;
  /** Look up an IP with the enrichment included in the plan. */
  ip: ((ip: string, opts?: IpOptions) => Promise<Ip>) & {
    /** Look up the public IP making this request. On a server, this is the server's IP. */
    self: (opts?: IpSelfOptions) => Promise<Ip>;
  };
  continent: ((code: string, opts?: ContinentOptions) => Promise<Continent>) & {
    list: (opts?: RequestOptions) => Promise<Record<string, unknown>>;
    countries: (code: string, opts?: ContinentCountriesOptions) => Promise<ContinentCountries>;
  };
  country: ((code: string, opts?: CountryOptions) => Promise<Country>) & {
    list: (opts?: RequestOptions) => Promise<Record<string, unknown>>;
    states: (code: string, opts?: CountryStatesOptions) => Promise<CountryStates>;
  };
  state: ((code: string, opts?: StateOptions) => Promise<State>) & {
    counties: (code: string, opts?: StateCountiesOptions) => Promise<StateCounties>;
    /** @deprecated Use counties. The result uses counties/county on API 2.2. */
    districts: (code: string, opts?: StateDistrictsOptions) => Promise<StateCounties>;
  };
  county: (code: string, opts?: CountyOptions) => Promise<County>;
  /** @deprecated Use county. The result uses county on API 2.2. */
  district: (code: string, opts?: DistrictOptions) => Promise<County>;
  city: CityLookupCall & {
    get: CityIdCall;
    id: CityIdCall;
    search: CitySearchCall;
    /** Follow the next path until it is null. */
    list: (opts?: CityListOptions) => Promise<CityList>;
    nearbyCoordinates: (lat: number, lon: number, opts?: CityNearbyCoordinatesOptions) => Promise<CityNearbyCoordinates>;
    nearest: CityNearestCall;
    nearby: CityNearbyCall;
    /** Reviewed immediate children; coverage is partial. */
    children: (id: string, opts?: CityRelationsOptions) => Promise<CityRelations>;
    /** Immediate parent first, following only reviewed parent facts. */
    ancestors: (id: string, opts?: CityAncestorsOptions) => Promise<CityRelations>;
    siblings: (id: string, opts?: CityRelationsOptions) => Promise<CityRelations>;
    /** Great-circle distance between stored centers, not travel distance or containment. */
    distance: (from: string, to: string, opts?: CityDistanceOptions) => Promise<CityDistance>;
  };
  /** Look up a postal area. Pass country when known. Check nullable latitude/longitude before another location lookup. */
  postal: ((code: string, opts?: PostalOptions) => Promise<Postal>) & {
    nearby: (code: string, opts?: PostalNearbyOptions) => Promise<PostalNearby>;
    distance: (from: string, to: string, opts?: PostalDistanceOptions) => Promise<PostalDistance>;
  };
  address: ((address: string, opts?: AddressOptions) => Promise<Address>) & {
    /** Find address suggestions using the context supplied. Prefer postal, or city and state, from the form. ip is an optional end-user locality hint for server-side calls. An empty result has reason more_input, missing_context or no_matches. Suggestions have reason null. Operational failures are errors. */
    search: (query: string, opts?: AddressSearchOptions) => Promise<AddressSearch>;
  };
  company: NationalCompanyLookup & {
    domain: (domain: string, opts?: RequestOptions) => Promise<CompanyProfile>;
    ticker: (ticker: string, opts?: RequestOptions & {
      exchange?: string;
    }) => Promise<CompanyProfile>;
    cik: (cik: string, opts?: RequestOptions) => Promise<CompanyProfile>;
    /** Look up a stable directory ID. Requested deep belongs to this profile. */
    get: (id: string, opts?: CompanyIdOptions) => Promise<CompanyProfile>;
    id: (id: string, opts?: CompanyIdOptions) => Promise<CompanyProfile>;
    /** Return candidates without selecting a match. Use one selector, country, exact industry, filters. */
    search: (opts: CompanySearchOptions) => Promise<CompanySearch>;
  };
  /**
   * Parse an email and check its format and domain.
   * `deep: true` explicitly requests a metered deliverability check using included checks or enabled on-demand usage.
   * Deep checks default to one attempt. An explicit retry count can repeat paid usage.
   */
  email: ((email: string, opts?: EmailOptions) => Promise<Email>) & {
    verify: (email: string, opts?: RequestOptions) => Promise<EmailVerification>;
  };
  /** Parse a phone number and its formats. Pass country for national numbers when needed. Deep adds numbering-plan geography. */
  phone: (number: string, opts?: PhoneOptions) => Promise<Phone>;
  /** Request a metered carrier lookup. No automatic retries by default. */
  carrier: (number: string, opts?: CarrierOptions) => Promise<Carrier>;
  /** Request a metered caller-name lookup for a NANP number. No automatic retries by default. */
  caller: (number: string, opts?: CallerOptions) => Promise<Caller>;
  /** Look up phone status at the last check. Read assigned and reachable for the last check. Cached results may be returned. Null means unconfirmed. This check includes network diagnostics within the same metered lookup. No automatic retries by default. */
  hlr: (number: string, opts?: HlrOptions) => Promise<Hlr>;
  /** Identify technologies in static homepage HTML and response headers. */
  stack: (domain: string, opts?: StackOptions) => Promise<Stack>;
  /** Check the registrable domain for a hostname. Every plan includes available registration details. Use registered for the verdict and check registration before reading individual details. */
  domain: (domain: string, opts?: DomainOptions) => Promise<Domain>;
  asn: (asn: string | number, opts?: AsnOptions) => Promise<Asn>;
  /** Look up a 2-11 digit card prefix. Keep leading zeros in the input string. */
  card: (bin: string, opts?: CardOptions) => Promise<Card>;
  /** Look up DNS records with TTLs. Type selects the question and may include its CNAME chain. Pooled on every plan. */
  dns: (domain: string, opts?: DnsOptions) => Promise<Dns>;
  mx: (domain: string, opts?: MxOptions) => Promise<Mx>;
  useragent: (ua: string, opts?: UseragentOptions) => Promise<Useragent>;
  /** US NAICS 2022 definitions and hierarchy. */
  industry: ((code: string, opts?: IndustryOptions) => Promise<Industry>) & {
    search: (query: string, opts?: IndustrySearchOptions) => Promise<IndustrySearch>;
  };
  /** Compatibility name for industry. */
  naics: ((code: string, opts?: IndustryOptions) => Promise<Industry>) & {
    search: (query: string, opts?: IndustrySearchOptions) => Promise<IndustrySearch>;
  };
  language: ((code: string, opts?: LanguageOptions) => Promise<Language>) & {
    detect: (text: string, opts?: RequestOptions) => Promise<Record<string, unknown>>;
  };
  account: (opts?: RequestOptions) => Promise<Record<string, unknown>>;
  name: (name: string, opts?: NameOptions) => Promise<Name>;
  /** Current local time, UTC by default. With to, offsetless at is source wall time. */
  time: {
    (options?: TimeOptions): Promise<Time>;
    (timezone?: string, options?: TimeOptions): Promise<Time>;
  } & {
    /** Search serving timezone IDs. Omit query to list all. */
    zones: {
      (options?: TimeZonesOptions): Promise<TimeZones>;
      (query?: string, options?: TimeZonesOptions): Promise<TimeZones>;
    };
    at: (lat: number, lon: number, opts?: TimeAtOptions) => Promise<Time>;
  };
  timezone: ((id: string, opts?: TimezoneOptions) => Promise<Timezone>) & {
    at: (lat: number, lon: number, opts?: TimezoneAtOptions) => Promise<Timezone>;
  };
  date: ((date: string, opts?: DateOptions) => Promise<DateInfo>) & {
    today: (opts?: DateTodayOptions) => Promise<DateInfo>;
  };
  holiday: ((country: string, opts?: HolidayOptions) => Promise<HolidayYear>) & {
    calendar: (country: string, year: number, opts?: RequestOptions & {
      region?: string;
    }) => Promise<Record<string, unknown>>;
    range: (country: string, fromDate: string, toDate: string, opts?: RequestOptions & {
      region?: string;
    }) => Promise<Record<string, unknown>>;
    workdays: (country: string, fromDate: string, toDate: string, weekend: string, opts?: RequestOptions & {
      region?: string;
    }) => Promise<Record<string, unknown>>;
    businessDate: (country: string, startDate: string, businessDays: number, weekend: string, opts?: RequestOptions & {
      region?: string;
    }) => Promise<Record<string, unknown>>;
    month: (country: string, month: string, opts?: HolidayDateOptions) => Promise<HolidayYear>;
    date: (country: string, date: string, opts?: HolidayDateOptions) => Promise<HolidayDate>;
  };
  elevation: ((lat: number, lon: number, opts?: ElevationOptions) => Promise<Elevation>) & {
    /** Sample up to 512 coordinates in order. Accepts lat/lon tuples, a pipe list, or an enc: Google polyline. Long URLs use JSON POST automatically. */
    points: (points: Array<[number, number]> | string, opts?: ElevationOptions) => Promise<ElevationLocations>;
    /** Sample a path at 2-512 evenly spaced great-circle distances, including both endpoints. Accepts 2-512 vertices as lat/lon tuples, a pipe list, or an enc: Google polyline. Long URLs use JSON POST automatically. */
    path: (path: Array<[number, number]> | string, samples: number, opts?: ElevationOptions) => Promise<ElevationLocations>;
  };
  /** Resolve the country, state, county and timezone at coordinates. Eligible plans include terrain, compact nearest-city context and supported electoral detail on paid plans; existing accounts retain their current Deep access. The timezone ID stays in core. The nearest city is null when none is within 200 km. */
  point: (lat: number, lon: number, opts?: PointOptions) => Promise<Point>;
  /** Get current conditions in metric and imperial units. Eligible plans include specialist current measurements, forecasts and related detail. A date selects a past UTC day (YYYY-MM-DD) in history alongside current conditions. */
  weather: (lat: number, lon: number, opts?: WeatherOptions) => Promise<Weather>;
  emoji: ((emoji: string, opts?: EmojiOptions) => Promise<Emoji>) & {
    search: (query: string, opts?: EmojiSearchOptions) => Promise<EmojiSearch>;
    browse: (opts?: EmojiBrowseOptions) => Promise<EmojiBrowse>;
    categories: (opts?: RequestOptions) => Promise<EmojiCategories>;
    convert: (text: string, opts: EmojiConvertOptions) => Promise<EmojiConversion>;
    /** Extract complete sequences. Positions use UTF-16 code units; end is exclusive. */
    catalog: (opts?: EmojiCatalogOptions) => Promise<EmojiCatalogData>;
    parse: (text: string, opts?: EmojiParseOptions) => Promise<EmojiParse>;
  };
  currency: ((code: string, opts?: CurrencyOptions) => Promise<Currency>) & {
    rate: (base: string, quote: string, opts?: CurrencyRateOptions) => Promise<CurrencyRate>;
  };
};
export type ParseAPIClient = ReturnType<typeof parseAPI>;
/** Existing NAICS options remain source compatible. */
export type NaicsOptions = IndustryOptions;
export type NaicsSearchOptions = IndustrySearchOptions;
export type CityScopeOptions = {
  country?: string;
  state?: string;
  type?: string;
  level?: CityLevel;
  /** @deprecated Use level. */
  grain?: CityGrain;
  hierarchy?: boolean;
};
export type CityResponseOptions = {
  romanized?: boolean;
};
export type CityCollectionFilters = {
  minPopulation?: number;
  maxPopulation?: number;
  minElevation?: number;
  maxElevation?: number;
  countries?: string | readonly string[];
  excludeCountries?: string | readonly string[];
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
  limit?: number;
  cursor?: string;
  sort?: CitySort;
} & DeepOption & RequestOptions;
export type CityNearbyCoordinatesOptions = LanguageOption & CityScopeOptions & CityCollectionFilters & CityResponseOptions & {
  radius?: number;
  unit?: 'km' | 'mi';
  limit?: number;
  cursor?: string;
  sort?: CitySort;
} & DeepOption & RequestOptions;
export type CityRelationsOptions = LanguageOption & CityResponseOptions & {
  limit?: number;
  cursor?: string;
  hierarchy?: boolean;
} & DeepOption & RequestOptions;
export type CityAncestorsOptions = Omit<CityRelationsOptions, 'limit' | 'cursor'>;
export type CityDistanceOptions = RequestOptions;
export interface CityLookupCall {
  (name: string, opts?: CityOptions): Promise<City>;
}
export interface CityIdCall {
  (id: string, opts?: CityIdOptions): Promise<City>;
}
export interface CityNearestCall {
  (lat: number, lon: number, opts?: CityNearestOptions): Promise<CityNearest>;
}
export interface CitySearchCall {
  (query: string, opts?: CitySearchOptions): Promise<CitySearch>;
}
export interface CityNearbyCall {
  (name: string, opts?: CityNearbyOptions): Promise<CityNearby>;
  (city: {
    id: string;
  } | {
    city: string;
  }, opts?: Pick<CityNearbyOptions, 'radius' | 'unit' | 'limit' | 'type' | 'level' | 'sort' | keyof CityCollectionFilters | keyof CityPagingOptions | keyof LanguageOption | keyof RequestOptions>): Promise<CityNearby>;
}
export type CurrencyOptions = LanguageOption & DeepOption & RequestOptions;
export type CurrencyRateOptions = {
  date?: string;
  amount?: number;
} & RequestOptions;
export { ParseAPIError as BulkAPIError, type LookupConflict24, type LookupConflict25 };