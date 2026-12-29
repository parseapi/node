"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  BULK_CHECKS: () => BULK_CHECKS,
  BulkAPIError: () => ParseAPIError,
  EmojiCatalog: () => EmojiCatalog,
  EmojiCatalogError: () => EmojiCatalogError,
  ParseAPIError: () => ParseAPIError,
  createBulkClient: () => createBulkClient,
  parseAPI: () => parseAPI
});
module.exports = __toCommonJS(index_exports);

// src/version.ts
var API_VERSION = "2.6.0";

// src/errors.ts
var ParseAPIError = class _ParseAPIError extends Error {
  /** HTTP status */
  status;
  /** Machine-readable error code, e.g. 'not_found', 'invalid_api_key', 'rate_limited' */
  code;
  /** Link to the docs section for this error */
  docs;
  /** Send this if you contact support */
  requestId;
  /** Original Retry-After response header, when supplied. */
  retryAfter;
  /** After this check, code narrows matches to the corresponding resource type. */
  hasMatches() {
    return this.status === 409 && this.matches !== void 0;
  }
  /** Decode a parsed HTTP error, including when using raw 2.4 requests with fetch. */
  static fromResponse(status, payload, retryAfter = null) {
    const body = payload && typeof payload === "object" && !Array.isArray(payload) ? payload : {};
    const error = new _ParseAPIError(
      status,
      typeof body.code === "string" ? body.code : "unknown_error",
      typeof body.message === "string" ? body.message : `Request failed with status ${status}`,
      typeof body.docs === "string" ? body.docs : null,
      typeof body.request_id === "string" ? body.request_id : null,
      retryAfter
    );
    if (status === 409 && error.code === "ambiguous_postal" && Array.isArray(body.countries)) {
      error.countries = body.countries.filter((code) => typeof code === "string" && /^[A-Z]{2}$/.test(code));
    } else if (status === 409 && Array.isArray(body.matches)) {
      const matches = lookupMatches(error.code, body.matches);
      if (matches) error.matches = matches;
    } else if (status === 409 && error.code === "ambiguous_city") {
      const candidates = cityErrorCandidates(body.candidates);
      if (candidates) error.candidates = candidates;
    }
    return error;
  }
  constructor(status, code, message, docs = null, requestId = null, retryAfter = null) {
    super(message);
    this.name = "ParseAPIError";
    this.status = status;
    this.code = code;
    this.docs = docs;
    this.requestId = requestId;
    this.retryAfter = retryAfter;
  }
};
function cityErrorCandidates(input) {
  if (!Array.isArray(input)) return void 0;
  const fields = ["name", "name_local", "country", "country_name", "state", "state_name", "type"];
  return input.slice(0, 2).flatMap((row) => {
    if (!row || typeof row !== "object" || typeof row.id !== "string" || Object.hasOwn(row, "object") && row.object !== "city" || !/^city_[23456789abcdefghjkmnpqrstuvwxyz]{12}$/.test(row.id)) return [];
    const candidate = { id: row.id, object: "city" };
    for (const field of fields) if (Object.hasOwn(row, field) && (row[field] === null || typeof row[field] === "string" && row[field].length <= 255)) candidate[field] = row[field];
    return [candidate];
  });
}
function lookupMatches(code, rows) {
  if (code === "ambiguous_city") {
    const normalized = rows.map((row) => row && typeof row === "object" && "city" in row ? { ...row, id: row.city } : row);
    return cityErrorCandidates(normalized)?.map(({ object: _object, id: city, ...fields }) => ({ city, ...fields }));
  }
  const records = rows.filter((row) => typeof row === "object" && row !== null);
  switch (code) {
    case "ambiguous_company":
      return records.slice(0, 2).flatMap((row) => {
        const company = "company" in row ? row.company : row.id;
        return typeof company === "string" && typeof row.name === "string" ? [{ company, name: row.name }] : [];
      });
    case "ambiguous_state":
      return records.flatMap(({ country, state, name, type }) => typeof country === "string" && typeof state === "string" && typeof name === "string" && (type === null || typeof type === "string") ? [{ country, state, name, type }] : []);
    case "ambiguous_county":
      return records.flatMap(({ country, state, county, name }) => typeof country === "string" && (state === null || typeof state === "string") && typeof county === "string" && typeof name === "string" ? [{ country, state, county, name }] : []);
    case "ambiguous_emoji":
      return records.flatMap(({ emoji, name }) => typeof emoji === "string" && typeof name === "string" ? [{ emoji, name }] : []);
  }
}

// src/bulk.ts
var BULK_CHECKS = ["email", "phone", "carrier", "caller", "hlr", "ip", "domain", "useragent", "country", "postal", "address", "name", "date"];
var MAX_RESPONSE_BYTES = 256 * 1024;
var jobId = /^job_[23456789abcdefghjkmnpqrstuvwxyz]{14}$/;
var invalidResponse = () => new ParseAPIError(502, "invalid_api_response", "The Bulk service returned an invalid response.");
function origin(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new TypeError("ParseAPI Bulk webUrl must be an HTTPS origin.");
  }
  const loopback = url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "[::1]";
  if (url.protocol !== "https:" && !(url.protocol === "http:" && loopback) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new TypeError("ParseAPI Bulk webUrl must be an HTTPS origin, or HTTP on loopback.");
  }
  return url.origin;
}
async function boundedJson(response) {
  const length = response.headers.get("content-length");
  if (length && /^\d+$/.test(length) && Number(length) > MAX_RESPONSE_BYTES) {
    await response.body?.cancel().catch(() => {
    });
    throw invalidResponse();
  }
  if (!response.body) throw invalidResponse();
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let size = 0, text = "";
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > MAX_RESPONSE_BYTES) {
        await reader.cancel().catch(() => {
        });
        throw invalidResponse();
      }
      text += decoder.decode(part.value, { stream: true });
    }
    text += decoder.decode();
  } finally {
    reader.releaseLock();
  }
  try {
    const data = JSON.parse(text);
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch {
  }
  throw invalidResponse();
}
function object(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function createBulkClient(apiKey, options = {}) {
  const key = apiKey || (typeof process !== "undefined" ? process.env.PARSEAPI_KEY : void 0);
  if (!key) throw new Error("createBulkClient: missing API key. Pass one or set PARSEAPI_KEY.");
  const webUrl = origin(options.webUrl ?? (typeof process !== "undefined" ? process.env.PARSEAPI_WEB_URL : void 0) ?? "https://parseapi.com");
  const timeout = options.timeoutMs ?? 1e4;
  if (!Number.isSafeInteger(timeout) || timeout <= 0) throw new TypeError("ParseAPI Bulk timeoutMs must be a positive integer.");
  const doFetch = options.fetch ?? fetch;
  function path(id) {
    if (typeof id !== "string" || !jobId.test(id)) throw new TypeError("ParseAPI Bulk requires a valid job ID.");
    return `/api/agent/bulk/${id}`;
  }
  async function request(path2, input, controls) {
    const signal = controls?.signal;
    signal?.throwIfAborted();
    const controller = new AbortController();
    const onAbort = () => controller.abort(signal?.reason);
    signal?.addEventListener("abort", onAbort, { once: true });
    const timer = setTimeout(() => controller.abort(new DOMException("Request timed out", "TimeoutError")), timeout);
    try {
      const response = await doFetch(`${webUrl}${path2}`, {
        method: input === void 0 ? "GET" : "POST",
        redirect: "manual",
        credentials: "omit",
        headers: { "X-API-Key": key, "X-API-Version": API_VERSION, "Accept": "application/json", ...input === void 0 ? {} : { "Content-Type": "application/json" } },
        ...input === void 0 ? {} : { body: JSON.stringify(input) },
        signal: controller.signal
      });
      signal?.throwIfAborted();
      if (response.status >= 300 && response.status < 400) {
        await response.body?.cancel().catch(() => {
        });
        throw new ParseAPIError(response.status, "unexpected_redirect", "The Bulk service returned an unexpected redirect.");
      }
      const data = await boundedJson(response);
      signal?.throwIfAborted();
      if (!response.ok) throw new ParseAPIError(
        response.status,
        typeof data.code === "string" ? data.code : "bulk_request_failed",
        typeof data.message === "string" ? data.message : typeof data.error === "string" ? data.error : `Bulk request failed with status ${response.status}`,
        typeof data.docs === "string" ? data.docs : null,
        typeof data.request_id === "string" ? data.request_id : null,
        response.headers.get("retry-after")
      );
      return data;
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
    }
  }
  async function workflow(target, id, input, controls) {
    const data = await request(target, input, controls);
    if (!object(data.job) || data.job.id !== id || typeof data.job.status !== "string") throw invalidResponse();
    return data;
  }
  async function prepareUpload(input, controls) {
    if (!object(input) || typeof input.filename !== "string" || !input.filename.trim() || input.filename.length > 200 || !Number.isSafeInteger(input.file_size) || input.file_size <= 0) throw new TypeError("Provide a filename and positive file_size in bytes.");
    if (input.country !== void 0 && (typeof input.country !== "string" || !/^[A-Za-z]{2}$/.test(input.country))) throw new TypeError("Bulk country must be an ISO2 code.");
    if (input.lang !== void 0 && (typeof input.lang !== "string" || input.lang.length < 2 || input.lang.length > 64)) throw new TypeError("Provide a valid Bulk display language.");
    const data = await request("/api/agent/bulk", { filename: input.filename, file_size: input.file_size, ...input.country === void 0 ? {} : { country: input.country }, ...input.lang === void 0 ? {} : { lang: input.lang } }, controls);
    if (typeof data.id !== "string" || !jobId.test(data.id) || typeof data.upload_url !== "string" || data.upload_method !== "PUT" || typeof data.upload_expires_at !== "string" || !object(data.upload_headers) || Object.values(data.upload_headers).some((value) => typeof value !== "string")) throw invalidResponse();
    return data;
  }
  return {
    prepareUpload,
    upload: prepareUpload,
    preview: async (id, input = {}, controls) => {
      if (!object(input) || input.checks !== void 0 && (!Array.isArray(input.checks) || input.checks.length < 1 || input.checks.length > BULK_CHECKS.length || input.checks.some((check) => !BULK_CHECKS.includes(check)) || new Set(input.checks).size !== input.checks.length)) throw new TypeError("Provide distinct public Bulk checks.");
      const data = await workflow(`${path(id)}/preview`, id, input.checks === void 0 ? {} : { checks: input.checks }, controls);
      if (data.quote !== null && (!object(data.quote) || typeof data.quote.id !== "string" || data.quote.currency !== "USD" || !Number.isSafeInteger(data.quote.cost_cents) || data.quote.cost_cents < 0 || data.quote.expires_at !== null && typeof data.quote.expires_at !== "string")) throw invalidResponse();
      return data;
    },
    start: (id, input, controls) => {
      if (!object(input) || typeof input.quote_id !== "string" || !input.quote_id || input.quote_id.length > 512 || !Number.isSafeInteger(input.max_cost_cents) || input.max_cost_cents < 0) throw new TypeError("Provide the current quote_id and approved max_cost_cents.");
      return workflow(`${path(id)}/start`, id, { quote_id: input.quote_id, max_cost_cents: input.max_cost_cents }, controls);
    },
    status: (id, controls) => workflow(path(id), id, void 0, controls),
    result: async (id, controls) => {
      const data = await request(`${path(id)}/result`, void 0, controls);
      if (data.id !== id || typeof data.download_url !== "string" || typeof data.expires_at !== "string") throw invalidResponse();
      return data;
    }
  };
}

// src/emoji-catalog.ts
var EmojiCatalogError = class extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
    this.name = "EmojiCatalogError";
  }
};
var sources = ["cldr", "github", "slack", "discord"];
var stripColons = (value) => value.trim().replace(/^:+|:+$/g, "");
var normalizeName = (value) => stripColons(value).toLowerCase().replace(/[\s_-]+/g, "_");
var normalizeSearch = (value) => normalizeName(value).normalize("NFD").replace(new RegExp("\\p{M}", "gu"), "").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/ß/g, "ss");
var legacyName = (value) => stripColons(value).toLowerCase().replace(/\s+/g, "_");
var filterKey = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
var versionCompare = (a, b) => {
  const left = a.split(".").map(Number), right = b.split(".").map(Number);
  return (left[0] ?? 0) - (right[0] ?? 0) || (left[1] ?? 0) - (right[1] ?? 0);
};
var invalid = (message) => {
  throw new EmojiCatalogError("validation_error", message);
};
var EmojiCatalog = class {
  data;
  byGlyph = /* @__PURE__ */ new Map();
  names = /* @__PURE__ */ new Map();
  aliases = /* @__PURE__ */ new Map();
  sourceAliases = /* @__PURE__ */ new Map();
  encodings = /* @__PURE__ */ new Map();
  searchFacts = /* @__PURE__ */ new Map();
  categoryKeys = /* @__PURE__ */ new Set();
  subcategoryKeys = /* @__PURE__ */ new Set();
  filterCache = /* @__PURE__ */ new Map();
  searchReady = false;
  compareNames;
  segmenter;
  constructor(data) {
    if (!data || !Array.isArray(data.emojis) || !data.forms || !data.shortcodes || !data.legacy || !(data.metadata?.source_version || data.metadata?.edition)) {
      throw new EmojiCatalogError("invalid_catalog", "Use the JSON response from GET /emoji/catalog.");
    }
    this.data = structuredClone(data);
    this.compareNames = new Intl.Collator(this.data.localization?.resolved_locale ?? void 0).compare;
    const add = (map, key, glyph) => {
      if (!key) return;
      if (!map.has(key)) map.set(key, /* @__PURE__ */ new Set());
      map.get(key).add(glyph);
    };
    for (const row of this.data.emojis) {
      if (!row?.emoji || !row?.version || !Array.isArray(row.keywords)) {
        throw new EmojiCatalogError("invalid_catalog", "This catalog has no offline detail for the selected account.");
      }
      this.byGlyph.set(row.emoji, row);
      if (row.name) add(this.names, normalizeName(row.name), row.emoji);
      for (const alias of row.shortcodes) add(this.aliases, normalizeName(alias), row.emoji);
      this.categoryKeys.add(filterKey(row.category ?? ""));
      this.subcategoryKeys.add(filterKey(row.subcategory ?? ""));
    }
    for (const source of sources) {
      if (!this.data.shortcodes[source]) throw new EmojiCatalogError("invalid_catalog", `Catalog is missing the ${source} shortcode map.`);
    }
  }
  /** Build once on first search; shared normalized strings avoid repeated annotation copies. */
  ensureSearch() {
    if (this.searchReady) return;
    const cache = /* @__PURE__ */ new Map(), normal = (value) => {
      let result = cache.get(value);
      if (result === void 0) {
        result = normalizeSearch(value);
        cache.set(value, result);
      }
      return result;
    };
    for (const source of sources) for (const [alias, glyphs] of Object.entries(this.data.shortcodes[source])) {
      const value = normal(alias);
      for (const glyph of glyphs) if (this.byGlyph.has(glyph)) {
        if (!this.sourceAliases.has(glyph)) this.sourceAliases.set(glyph, /* @__PURE__ */ new Set());
        this.sourceAliases.get(glyph).add(value);
      }
    }
    const localizedKeywords = new Set(this.data.search?.localized_keywords ?? []);
    for (const row of this.data.emojis) {
      const native = this.data.search?.native[row.emoji];
      const names = [...new Set([row.name, native?.name].filter((name) => typeof name === "string").map(normal))];
      const primaryShorts = [...new Set(row.shortcodes.map(normal))];
      const shorts = [.../* @__PURE__ */ new Set([...primaryShorts, ...this.sourceAliases.get(row.emoji) ?? []])];
      const keywords = [...new Set([...row?.keywords ?? [], ...native?.keywords ?? []].map(normal))];
      const allNames = [...names, ...shorts];
      this.searchFacts.set(row.emoji, { names, primaryShorts, shorts, keywords, translatedKeywords: this.data.localization?.resolved_locale && localizedKeywords.has(row.emoji) ? (row?.keywords ?? []).map(normal) : [], allNames, blob: [.../* @__PURE__ */ new Set([...allNames, ...keywords])].join(" ") });
    }
    this.sourceAliases.clear();
    this.searchReady = true;
  }
  encoding(source) {
    let map = this.encodings.get(source);
    if (!map) {
      map = /* @__PURE__ */ new Map();
      for (const [alias, glyphs] of Object.entries(this.data.shortcodes[source])) if (glyphs.length === 1 && this.byGlyph.has(glyphs[0]) && !map.has(glyphs[0])) map.set(glyphs[0], `:${stripColons(alias)}:`);
      this.encodings.set(source, map);
    }
    return map;
  }
  /** Evidence for the full server inventory; scope() identifies this downloaded subset. */
  metadata() {
    return structuredClone(this.data.metadata);
  }
  /** Filters, local record count and whether this download contains the full server inventory. */
  scope() {
    return structuredClone({ ...this.data.scope, filters: this.data.scope?.filters ?? {}, total: this.data.total, complete_inventory: this.data.scope?.complete_inventory ?? this.data.total === this.data.metadata.total });
  }
  lookup(input, options = {}) {
    if (typeof input !== "string" || !input.trim() || input.trim().length > 512) invalid("Emoji input must contain 1\u2013512 characters.");
    const value = input.trim(), source = options.shortcodeSource;
    if (source && !sources.includes(source)) invalid("shortcodeSource must be cldr, github, slack or discord.");
    let glyph = this.byGlyph.has(value) ? value : void 0;
    if (!glyph && !source && Object.hasOwn(this.data.legacy, legacyName(value))) glyph = this.data.legacy[legacyName(value)];
    if (!glyph) {
      let form = value;
      if (/^(?:U\+)?[0-9A-F]{4,6}(?:[\s,-]+(?:U\+)?[0-9A-F]{4,6})*$/i.test(value)) {
        const points = value.split(/[\s,-]+/).map((part) => Number.parseInt(part.replace(/^U\+/i, ""), 16));
        if (points.length > 32 || points.some((cp) => cp > 1114111 || cp >= 55296 && cp <= 57343)) invalid("Unicode codepoints must be valid scalar values.");
        form = String.fromCodePoint(...points);
      } else if (/^U\+/i.test(value)) invalid("Use Unicode codepoints such as U+1F680 or U+2764 U+FE0F.");
      const canonical = Object.hasOwn(this.data.forms, form) ? this.data.forms[form] : form;
      if (canonical && this.byGlyph.has(canonical)) glyph = canonical;
    }
    if (!glyph) {
      const candidates = /* @__PURE__ */ new Set();
      for (const key of /* @__PURE__ */ new Set([stripColons(value).toLowerCase(), normalizeName(value)])) {
        for (const name of source ? [source] : sources) {
          const dictionary = this.data.shortcodes[name];
          if (Object.hasOwn(dictionary, key)) {
            for (const candidate of dictionary[key] ?? []) if (this.byGlyph.has(candidate)) candidates.add(candidate);
          }
        }
      }
      if (!source) for (const candidate of this.aliases.get(normalizeName(value)) ?? []) candidates.add(candidate);
      if (!source || !candidates.size && !/^:.*:$/.test(value)) for (const candidate of this.names.get(normalizeName(value)) ?? []) candidates.add(candidate);
      if (candidates.size > 1) invalid("Emoji shortcode is ambiguous. Set shortcodeSource to cldr, github, slack or discord.");
      glyph = candidates.values().next().value;
    }
    const row = glyph ? this.byGlyph.get(glyph) : void 0;
    if (!row) throw new EmojiCatalogError("not_found", "Emoji not found in this downloaded catalog.");
    return this.project(row, options.deep === true);
  }
  search(query, options = {}) {
    if (typeof query !== "string" || !query.trim() || query.trim().length > 256) invalid("Search query must contain 1\u2013256 characters.");
    return this.page(query.trim(), options);
  }
  browse(options = {}) {
    const { q, ...result } = this.page("", options);
    return result;
  }
  /** Unknown and ambiguous inputs remain literal; positions refer to untouched input. */
  convert(text, options) {
    if (!options || !["to_shortcodes", "to_emoji"].includes(options.direction)) invalid("Direction must be to_shortcodes or to_emoji.");
    if (!sources.includes(options.shortcodeSource)) invalid("shortcodeSource must be cldr, github, slack or discord.");
    const parsed = this.parse(text), replacements = [], unresolved = [];
    if (options.direction === "to_shortcodes") {
      const encodings = this.encoding(options.shortcodeSource);
      for (const row of parsed.emojis) {
        const shortcode = encodings.get(row.emoji);
        for (const position of row.positions) if (shortcode) replacements.push({ emoji: row.emoji, shortcode, ...position });
        else unresolved.push({ emoji: row.emoji, ...position, reason: "unavailable" });
      }
    } else for (const match of text.matchAll(/:[^:\s]{1,128}:/gu)) {
      const shortcode = match[0], start = match.index, end = start + shortcode.length;
      try {
        const row = this.lookup(shortcode, { shortcodeSource: options.shortcodeSource });
        replacements.push({ emoji: row.emoji, shortcode, start, end });
      } catch (error) {
        if (!(error instanceof EmojiCatalogError)) throw error;
        unresolved.push({ shortcode, start, end, reason: error.code === "not_found" ? "unknown" : "ambiguous" });
      }
    }
    replacements.sort((a, b) => a.start - b.start);
    unresolved.sort((a, b) => a.start - b.start);
    let cursor = 0;
    const chunks = [];
    for (const row of replacements) {
      chunks.push(text.slice(cursor, row.start), options.direction === "to_shortcodes" ? row.shortcode : row.emoji);
      cursor = row.end;
    }
    chunks.push(text.slice(cursor));
    return { text: chunks.join(""), unresolved };
  }
  /** Whole-grapheme predicate. Use parse() to extract emoji from prose with positions. */
  regex(options = {}) {
    const forms = options.qualifiedOnly ? [...this.byGlyph.keys()] : Object.keys(this.data.forms).filter((form) => this.byGlyph.has(this.data.forms[form]));
    if (options.components) forms.push(...["\u{1F3FB}", "\u{1F3FC}", "\u{1F3FD}", "\u{1F3FE}", "\u{1F3FF}", "\u{1F9B0}", "\u{1F9B1}", "\u{1F9B2}", "\u{1F9B3}"]);
    const escaped = [...new Set(forms)].sort((a, b) => b.length - a.length || (a < b ? -1 : 1)).map((form) => form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    return new RegExp(`^(?:${escaped.length ? escaped.join("|") : "(?!)"})$`, "u");
  }
  categories() {
    const groups = /* @__PURE__ */ new Map();
    for (const row of this.data.emojis) {
      if (!row.category) continue;
      if (!groups.has(row.category)) groups.set(row.category, /* @__PURE__ */ new Set());
      if (row?.subcategory) groups.get(row.category).add(row.subcategory);
    }
    return { categories: [...groups].map(([category, subcategories]) => ({ category, subcategories: [...subcategories] })) };
  }
  parse(text, options = {}) {
    if (typeof text !== "string" || text.length > 16e3) invalid("Text must be a string of at most 16000 UTF-16 code units.");
    const found = /* @__PURE__ */ new Map();
    this.segmenter ??= new Intl.Segmenter("en", { granularity: "grapheme" });
    for (const { segment, index } of this.segmenter.segment(text)) {
      const canonical = Object.hasOwn(this.data.forms, segment) ? this.data.forms[segment] : segment;
      const row = canonical ? this.byGlyph.get(canonical) : void 0;
      if (!row) continue;
      if (!found.has(row.emoji)) found.set(row.emoji, { ...this.project(row, options.deep === true), positions: [] });
      const result = found.get(row.emoji);
      result.positions.push({ start: index, end: index + segment.length });
    }
    return { emojis: [...found.values()] };
  }
  project(row, deep) {
    const { emoji, name, shortcodes, category } = row;
    return { emoji, name, shortcodes: [...shortcodes], category, ...deep ? structuredClone(row) : {} };
  }
  page(query, options) {
    if (options.limit !== void 0 && (!Number.isSafeInteger(options.limit) || options.limit < 1)) invalid("Limit must be a positive integer.");
    const limit = Math.min(options.limit ?? 20, 50), offset = options.offset ?? 0;
    if (!Number.isSafeInteger(offset) || offset < 0 || offset > 1e5) invalid("Offset must be an integer between 0 and 100000.");
    for (const [key, known] of [["category", this.categoryKeys], ["subcategory", this.subcategoryKeys]]) {
      if (options[key] !== void 0 && (!options[key].trim() || !known.has(filterKey(options[key])))) invalid(`Unknown emoji ${key}. Use categories() to find supported values.`);
    }
    for (const key of ["version", "maxVersion"]) if (options[key] !== void 0 && (!/^\d{1,2}\.\d{1,2}$/.test(options[key]) || versionCompare(options[key], this.data.metadata.source_version || this.data.metadata.max_version || "0.0") > 0)) invalid(`${key} must be an Emoji version no newer than ${this.data.metadata.source_version || this.data.metadata.max_version || "0.0"}.`);
    let rows = this.filtered(options);
    if (query) {
      this.ensureSearch();
      const needle = normalizeSearch(query), words = needle.split("_").filter(Boolean);
      const scored = rows.flatMap((row) => {
        const { names, primaryShorts, shorts, keywords, translatedKeywords, allNames, blob } = this.searchFacts.get(row.emoji);
        if (!blob.includes(needle) && !(words.length > 1 && words.every((word) => blob.includes(word)))) return [];
        const score = primaryShorts.includes(needle) || names.includes(needle) ? 0 : shorts.includes(needle) ? 0.5 : allNames.some((value) => value.startsWith(needle)) ? 1 : translatedKeywords.includes(needle) ? 1.5 : allNames.some((value) => value.includes(needle)) ? 2 : words.length > 1 && allNames.some((value) => words.every((word) => value.includes(word))) ? 2.5 : keywords.some((value) => value.includes(needle)) ? 3 : words.length > 1 && words.every((word) => blob.includes(word)) ? 4 : 100;
        return score === 100 ? [] : [{ row, score }];
      });
      rows = scored.sort((a, b) => a.score - b.score || (this.data.localization?.resolved_locale ? this.compareNames(a.row.name ?? a.row.emoji, b.row.name ?? b.row.emoji) || a.row.emoji.localeCompare(b.row.emoji) : (a.row.name ?? a.row.emoji).localeCompare(b.row.name ?? b.row.emoji))).map(({ row }) => row);
    }
    const page = rows.slice(offset, offset + limit);
    const end = offset + page.length;
    return { q: query, emojis: page.map((row) => this.project(row, options.deep === true)), total: rows.length, next_offset: end < rows.length ? end : null };
  }
  filtered(options) {
    for (const [key2, known] of [["category", this.categoryKeys], ["subcategory", this.subcategoryKeys]]) {
      if (options[key2] !== void 0 && (!options[key2].trim() || !known.has(filterKey(options[key2])))) invalid(`Unknown emoji ${key2}. Use categories() to find supported values.`);
    }
    for (const key2 of ["version", "maxVersion"]) if (options[key2] !== void 0 && (!/^\d{1,2}\.\d{1,2}$/.test(options[key2]) || versionCompare(options[key2], this.data.metadata.source_version || this.data.metadata.max_version || "0.0") > 0)) invalid(`${key2} must be an Emoji version no newer than ${this.data.metadata.source_version || this.data.metadata.max_version || "0.0"}.`);
    if (options.includeSkinTones !== false && options.category === void 0 && options.subcategory === void 0 && options.version === void 0 && options.maxVersion === void 0) return this.data.emojis;
    const key = JSON.stringify([options.includeSkinTones === false, options.category === void 0 ? null : filterKey(options.category), options.subcategory === void 0 ? null : filterKey(options.subcategory), options.version, options.maxVersion]);
    const cached = this.filterCache.get(key);
    if (cached) return cached;
    const rows = this.data.emojis.filter((row) => (options.includeSkinTones !== false || !/[\u{1F3FB}-\u{1F3FF}]/u.test(row.emoji)) && (options.category === void 0 || filterKey(row.category ?? "") === filterKey(options.category)) && (options.subcategory === void 0 || filterKey(row?.subcategory ?? "") === filterKey(options.subcategory)) && (options.version === void 0 || versionCompare(row.version, options.version) === 0) && (options.maxVersion === void 0 || versionCompare(row.version, options.maxVersion) <= 0));
    if (this.filterCache.size >= 32) this.filterCache.delete(this.filterCache.keys().next().value);
    this.filterCache.set(key, rows);
    return rows;
  }
};

// src/index.ts
var VERSION = "1.19.0";
var DEFAULT_BASE_URL = "https://api.parseapi.com";
var DEFAULT_TIMEOUT_MS = 1e4;
var DEFAULT_RETRIES = 2;
var RETRY_STATUS = /* @__PURE__ */ new Set([429, 500, 502, 503, 504]);
var RETRY_AFTER_CAP_MS = 5e3;
var requestControls = (opts) => ({ signal: opts?.signal, timeoutMs: opts?.timeoutMs, retries: opts?.retries });
function env(name) {
  return typeof process !== "undefined" ? process.env?.[name] : void 0;
}
function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}
function validateTimeout(value) {
  if (!Number.isInteger(value) || value <= 0 || value > 2147483647) {
    throw new RangeError("parseAPI: timeoutMs must be an integer from 1 to 2147483647.");
  }
}
function validateRetries(value) {
  if (value !== void 0 && (!Number.isInteger(value) || value < 0)) {
    throw new RangeError("parseAPI: retries must be a non-negative integer.");
  }
}
function metered(path, deep) {
  const product = path.split("/")[1];
  return ["carrier", "caller", "hlr"].includes(product ?? "") || path === "/email/verify" || ["email", "vat", "address"].includes(product ?? "") && deep === true;
}
function retryDelayMs(attempt, retryAfter) {
  if (retryAfter) {
    const value = retryAfter.trim();
    if (/^[0-9]+(?:\.[0-9]+)?$/.test(value)) {
      const seconds = Number(value);
      return seconds > RETRY_AFTER_CAP_MS / 1e3 ? null : seconds * 1e3;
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
function parseAPI(apiKey, options = {}) {
  const key = apiKey || env("PARSEAPI_KEY");
  if (!key) {
    throw new Error("parseAPI: missing API key. Pass one or set PARSEAPI_KEY.");
  }
  const baseUrl = (options.baseUrl ?? env("PARSEAPI_BASE_URL") ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
  const configuredTimeoutMs = options.timeoutMs;
  const timeoutMs = configuredTimeoutMs ?? DEFAULT_TIMEOUT_MS;
  const configuredRetries = options.retries;
  validateTimeout(timeoutMs);
  validateRetries(configuredRetries);
  const doFetch = options.fetch ?? fetch;
  const lookupFields = {
    "/language/detect": "text",
    "/useragent": "ua",
    "/email/verify": "email",
    "/emoji/parse": "text",
    "/emoji/convert": "text"
  };
  async function request(path, query, headers, controls = {}, json) {
    const signal = controls.signal;
    signal?.throwIfAborted();
    const attemptTimeout = controls.timeoutMs ?? configuredTimeoutMs ?? (path.startsWith("/stack/") ? 35e3 : timeoutMs);
    const retries = controls.retries ?? configuredRetries ?? (metered(path, controls.deep) ? 0 : DEFAULT_RETRIES);
    validateTimeout(attemptTimeout);
    validateRetries(retries);
    const lookupField = lookupFields[path];
    const lookupValue = lookupField ? query?.[lookupField] : void 0;
    if (json === void 0 && lookupField && typeof lookupValue !== "string") {
      json = { [lookupField]: lookupValue };
      query = { ...query };
      delete query[lookupField];
    }
    let body = json === void 0 ? void 0 : JSON.stringify(json);
    const url = new URL(baseUrl + path);
    if (controls.lang !== void 0) url.searchParams.set("lang", controls.lang);
    for (const [name, value] of Object.entries(query ?? {})) {
      if (value !== void 0) url.searchParams.set(name, String(value));
    }
    if (json === void 0 && lookupField && (url.href.length > 8e3 || url.searchParams.get(lookupField) !== lookupValue)) {
      json = { [lookupField]: lookupValue };
      body = JSON.stringify(json);
      url.searchParams.delete(lookupField);
    }
    for (let attempt = 0; ; attempt++) {
      signal?.throwIfAborted();
      const controller = new AbortController();
      const onAbort = () => controller.abort(signal.reason);
      signal?.addEventListener("abort", onAbort, { once: true });
      const timer = setTimeout(() => controller.abort(new DOMException("Request timed out", "TimeoutError")), attemptTimeout);
      let retryDelay;
      try {
        let res;
        try {
          res = await doFetch(url, {
            redirect: "manual",
            ...body === void 0 ? {} : { method: "POST", body },
            headers: { "X-API-Key": key, "User-Agent": `parseapi-node/${VERSION}`, ...body === void 0 ? {} : { "Content-Type": "application/json" }, ...headers, "X-API-Version": API_VERSION },
            signal: controller.signal
          });
        } catch (error) {
          signal?.throwIfAborted();
          if (attempt >= retries) throw error;
        }
        signal?.throwIfAborted();
        if (res?.ok) {
          try {
            const result = await res.json();
            signal?.throwIfAborted();
            return result;
          } catch (error) {
            signal?.throwIfAborted();
            if (error instanceof SyntaxError || attempt >= retries) throw error;
            res = void 0;
          }
        }
        if (res) retryDelay = retryDelayMs(attempt, res.headers.get("Retry-After"));
        if (res && RETRY_STATUS.has(res.status) && attempt < retries && retryDelay !== null) {
          await res.body?.cancel().catch(() => {
          });
        } else if (res) {
          let body2;
          try {
            body2 = await res.json();
          } catch {
            controller.signal.throwIfAborted();
          }
          signal?.throwIfAborted();
          throw ParseAPIError.fromResponse(res.status, body2, res.headers.get("Retry-After"));
        }
      } finally {
        clearTimeout(timer);
        signal?.removeEventListener("abort", onAbort);
      }
      await sleep(retryDelay ?? retryDelayMs(attempt, null), signal);
    }
  }
  const enc = encodeURIComponent;
  function elevationSamples(selector, coordinates, opts, samples) {
    const value = typeof coordinates === "string" ? coordinates : coordinates.map(([lat, lon]) => `${lat},${lon}`).join("|");
    const numericJson = typeof coordinates !== "string" && coordinates.some((point) => point.some((value2) => /e/i.test(String(value2))));
    const sampling = samples === void 0 ? {} : { samples };
    const query = { [selector]: value, ...sampling };
    const url = new URL(baseUrl + "/elevation");
    for (const [name, value2] of Object.entries(query)) url.searchParams.set(name, String(value2));
    return !numericJson && url.href.length <= 8e3 ? request("/elevation", query, void 0, opts) : request("/elevation", void 0, void 0, opts, { [selector]: coordinates, ...sampling });
  }
  function getTime(input, options2) {
    const timezone = typeof input === "string" ? input : void 0;
    const opts = typeof input === "object" ? input : options2;
    return request(timePath(timezone), { ...timeSource(timezone, opts), ...clockInstant(opts), to: timeTargets(opts?.targets, opts?.to), disambiguation: opts?.disambiguation }, void 0, opts);
  }
  function listTimeZones(input, options2) {
    const query = typeof input === "string" ? input : void 0;
    const opts = typeof input === "object" ? input : options2;
    return request("/time/zones", { q: query, country: opts?.country, area: opts?.area, offset: opts?.offset, abbreviation: opts?.abbreviation, dst: opts?.dst === void 0 ? void 0 : String(opts.dst), observes_dst: opts?.observes_dst === void 0 ? void 0 : String(opts.observes_dst), ...clockInstant(opts), sort: opts?.sort }, void 0, opts);
  }
  function getCity(id, opts) {
    return request(`/city/id/${enc(id)}`, {}, void 0, opts);
  }
  const nationalCompany = (number, opts) => request(`/company/${enc(number)}`, { country: opts?.country }, void 0, opts);
  function getCompany(id, opts) {
    return request(`/company/id/${enc(id)}`, void 0, void 0, requestControls(opts));
  }
  function createTask(input, requestId, opts) {
    return request("/agent/task", void 0, { "Idempotency-Key": requestId }, opts, input);
  }
  const industry = Object.assign(
    (code, opts) => request(`/industry/${enc(code)}`, void 0, void 0, opts),
    {
      search: (query, opts) => request("/industry", { q: query, limit: opts?.limit }, void 0, opts)
    }
  );
  return {
    /** Create a bounded task. Reuse the same request ID and inputs on retries. */
    task: Object.assign(
      createTask,
      {
        create: createTask,
        get: (id, opts) => request(`/agent/task/${enc(id)}`, void 0, void 0, opts),
        cancel: (id, opts) => request(`/agent/task/${enc(id)}/cancel`, void 0, void 0, opts, {}),
        /** Reuse requestId with identical inputs to recover the saved result without another lookup or charge. */
        lookup: (id, input, requestId, opts) => request(`/agent/task/${enc(id)}/lookup`, void 0, { "Idempotency-Key": requestId }, opts, input)
      }
    ),
    /** Estimate task access, capacity and additional charges. Requires a secret key. Reserves no units or money and does not enforce the supplied budget. */
    preflight: (task, opts) => request("/agent/preflight", void 0, void 0, opts, task),
    /** Look up an IP with the enrichment included in the plan. */
    ip: Object.assign(
      (ip, opts) => request(`/ip/${enc(ip)}`, void 0, void 0, opts),
      {
        /** Look up the public IP making this request. On a server, this is the server's IP. */
        self: (opts) => request("/ip", void 0, void 0, opts)
      }
    ),
    continent: Object.assign(
      (code, opts) => request(`/continent/${enc(code)}`, void 0, void 0, opts),
      {
        list: (opts) => request(`/continent`, void 0, void 0, opts),
        countries: (code, opts) => request(`/continent/${enc(code)}/countries`, void 0, void 0, opts)
      }
    ),
    country: Object.assign(
      (code, opts) => request(`/country/${enc(code)}`, void 0, void 0, opts),
      {
        list: (opts) => request(`/country`, void 0, void 0, opts),
        states: (code, opts) => request(`/country/${enc(code)}/states`, void 0, void 0, opts)
      }
    ),
    state: Object.assign(
      (code, opts) => request(`/state/${enc(code)}`, { country: opts?.country }, void 0, opts),
      {
        counties: (code, opts) => request(`/state/${enc(code)}/counties`, { country: opts?.country }, void 0, opts),
        /** @deprecated Use counties. The result uses counties/county on API 2.2. */
        districts: (code, opts) => request(`/state/${enc(code)}/districts`, { country: opts?.country }, void 0, opts)
      }
    ),
    county: (code, opts) => request(`/county/${enc(code)}`, { country: opts?.country, state: opts?.state }, void 0, opts),
    /** @deprecated Use county. The result uses county on API 2.2. */
    district: (code, opts) => request(`/district/${enc(code)}`, { country: opts?.country, state: opts?.state }, void 0, opts),
    city: Object.assign(
      ((name, opts) => request(`/city/${enc(name)}`, { ...cityScopeQuery(opts), aliases: opts?.aliases ? "true" : void 0, ambiguity: opts?.ambiguity }, void 0, opts)),
      {
        get: getCity,
        id: getCity,
        search: (async (query, opts) => {
          const spelling = opts?.match !== void 0 || opts?.maxDistance !== void 0;
          return request(spelling ? "/city/search" : "/city", { q: query, match: opts?.match, max_distance: opts?.maxDistance, ...cityScopeQuery(opts), ...cityCollectionQuery(opts), aliases: opts?.aliases ? "true" : void 0, limit: opts?.limit }, void 0, opts);
        }),
        /** Follow the next path until it is null. */
        list: (opts) => request("/city", { ...cityScopeQuery(opts), ...cityCollectionQuery(opts), limit: opts?.limit }, void 0, opts),
        nearbyCoordinates: (lat, lon, opts) => request("/city", {
          lat,
          lon,
          nearby: "true",
          radius: opts?.radius,
          unit: opts?.unit,
          ...cityScopeQuery(opts),
          ...cityCollectionQuery(opts),
          limit: opts?.limit
        }, void 0, opts),
        nearest: ((lat, lon, opts) => request("/city", { lat, lon, ...cityScopeQuery(opts) }, void 0, opts)),
        nearby: ((name, opts) => typeof name === "object" ? request(`/city/id/${enc("city" in name ? name.city : name.id)}/nearby`, { radius: opts?.radius, unit: opts?.unit, limit: opts?.limit, type: opts?.type, level: opts?.level, ...cityCollectionQuery(opts) }, void 0, opts) : request(`/city/${enc(name)}/nearby`, {
          radius: opts?.radius,
          unit: opts?.unit,
          ...cityScopeQuery(opts),
          ...cityCollectionQuery(opts),
          aliases: opts?.aliases ? "true" : void 0,
          ambiguity: opts?.ambiguity,
          limit: opts?.limit
        }, void 0, opts)),
        /** Reviewed immediate children; coverage is partial. */
        children: (id, opts) => request(`/city/id/${enc(id)}/children`, { limit: opts?.limit, cursor: opts?.cursor }, void 0, opts),
        /** Immediate parent first, following only reviewed parent facts. */
        ancestors: (id, opts) => request(`/city/id/${enc(id)}/ancestors`, {}, void 0, opts),
        siblings: (id, opts) => request(`/city/id/${enc(id)}/siblings`, { limit: opts?.limit, cursor: opts?.cursor }, void 0, opts),
        /** Great-circle distance between stored centers, not travel distance or containment. */
        distance: (from, to, opts) => request(`/city/id/${enc(from)}/distance/${enc(to)}`, void 0, void 0, opts)
      }
    ),
    /** Look up a postal area. Pass country when known. Check nullable latitude/longitude before another location lookup. */
    postal: Object.assign(
      (code, opts) => request(`/postal/${enc(code)}`, { country: opts?.country }, void 0, opts),
      {
        nearby: (code, opts) => request(`/postal/${enc(code)}/nearby`, {
          country: opts?.country,
          radius: opts?.radius,
          unit: opts?.unit
        }, void 0, opts),
        distance: (from, to, opts) => request(`/postal/${enc(from)}/distance/${enc(to)}`, { country: opts?.country }, void 0, opts)
      }
    ),
    address: Object.assign(
      (address, opts) => request(`/address/${enc(address)}`, { country: opts?.country }, void 0, opts),
      {
        /** Find address suggestions using the context supplied. Prefer postal, or city and state, from the form. ip is an optional end-user locality hint for server-side calls. An empty result has reason more_input, missing_context or no_matches. Suggestions have reason null. Operational failures are errors. */
        search: (query, opts) => request("/address", { q: query, country: opts?.country, postal: opts?.postal, city: opts?.city, state: opts?.state, ip: opts?.ip }, void 0, opts)
      }
    ),
    company: Object.assign(
      nationalCompany,
      {
        domain: (domain, opts) => request(`/company/domain/${enc(domain)}`, void 0, void 0, opts),
        ticker: (ticker, opts) => request(`/company/ticker/${enc(ticker)}`, { exchange: opts?.exchange }, void 0, opts),
        cik: (cik, opts) => request(`/company/cik/${enc(cik)}`, void 0, void 0, opts),
        /** Look up a stable directory ID. Requested deep belongs to this profile. */
        get: getCompany,
        id: getCompany,
        /** Return candidates without selecting a match. Use one selector, country, exact industry, filters. */
        search: (opts) => request("/company", { q: opts.query, domain: opts.domain, ticker: opts.ticker, identifier: opts.identifier, country: opts.country, industry: opts.industry, industry_type: opts.industry_type, exchange: opts.exchange, authority: opts.authority, limit: opts.limit, cursor: opts.cursor }, void 0, requestControls(opts))
      }
    ),
    /**
     * Parse an email and check its format and domain.
     * `deep: true` explicitly requests a metered deliverability check using included checks or enabled on-demand usage.
     * Deep checks default to one attempt. An explicit retry count can repeat paid usage.
     */
    email: Object.assign(
      (email, opts) => opts?.deep ? request("/email/verify", { email }, void 0, opts) : request(`/email/${enc(email)}`, void 0, void 0, opts),
      { verify: (email, opts) => request("/email/verify", { email }, void 0, opts) }
    ),
    /** Parse a phone number and its formats. Pass country for national numbers when needed. Deep adds numbering-plan geography. */
    phone: (number, opts) => request(`/phone/${enc(number)}`, { country: opts?.country }, void 0, opts),
    /** Request a metered carrier lookup. No automatic retries by default. */
    carrier: (number, opts) => request(`/carrier/${enc(number)}`, { country: opts?.country }, void 0, opts),
    /** Request a metered caller-name lookup for a NANP number. No automatic retries by default. */
    caller: (number, opts) => request(`/caller/${enc(number)}`, { country: opts?.country }, void 0, opts),
    /** Look up phone status at the last check. Read assigned and reachable for the last check. Cached results may be returned. Null means unconfirmed. This check includes network diagnostics within the same metered lookup. No automatic retries by default. */
    hlr: (number, opts) => request(`/hlr/${enc(number)}`, { country: opts?.country }, void 0, opts),
    /** Identify technologies in static homepage HTML and response headers. */
    stack: (domain, opts) => request(`/stack/${enc(domain)}`, { pretty: opts?.pretty }, void 0, opts),
    /** Check the registrable domain for a hostname. Every plan includes available registration details. Use registered for the verdict and check registration before reading individual details. */
    domain: (domain, opts) => request(`/domain/${enc(domain)}`, void 0, void 0, opts),
    asn: (asn, opts) => request(`/asn/${enc(asn)}`, void 0, void 0, opts),
    /** Look up a 2-11 digit card prefix. Keep leading zeros in the input string. */
    card: async (bin, opts) => {
      if (typeof bin !== "string" || bin.length > 64 || !/^[0-9]{2,11}$/.test(bin.replace(/[ \t\r\n-]/g, ""))) {
        throw new TypeError("parseAPI: Card requires a string containing 2 to 11 digits. Send a prefix only.");
      }
      return request(`/card/${enc(bin)}`, void 0, void 0, opts);
    },
    /** Look up DNS records with TTLs. Type selects the question and may include its CNAME chain. Pooled on every plan. */
    dns: (domain, opts) => request(`/dns/${enc(domain)}`, { type: opts?.type }, void 0, opts),
    mx: (domain, opts) => request(`/mx/${enc(domain)}`, void 0, void 0, opts),
    useragent: (ua, opts) => request("/useragent", { ua }, void 0, opts),
    /** US NAICS 2022 definitions and hierarchy. */
    industry,
    /** Compatibility name for industry. */
    naics: industry,
    language: Object.assign(
      (code, opts) => request(`/language/${enc(code)}`, void 0, void 0, opts),
      {
        detect: (text, opts) => request(`/language/detect`, { text }, void 0, opts)
      }
    ),
    account: (opts) => request(`/account`, void 0, void 0, opts),
    name: (name, opts) => request(`/name/${enc(name)}`, { country: opts?.country, name_locale: opts?.name_locale }, void 0, opts),
    /** Current local time, UTC by default. With to, offsetless at is source wall time. */
    time: Object.assign(
      getTime,
      {
        /** Search serving timezone IDs. Omit query to list all. */
        zones: listTimeZones,
        at: (lat, lon, opts) => request("/time", { lat, lon, ...clockInstant(opts), to: timeTargets(opts?.targets, opts?.to), disambiguation: opts?.disambiguation }, void 0, opts)
      }
    ),
    timezone: Object.assign(
      (id, opts) => request(`/timezone/${enc(id)}`, { ...clockInstant(opts), to: timeTargets(void 0, opts?.to) }, void 0, opts),
      {
        at: (lat, lon, opts) => request("/timezone", { lat, lon, ...clockInstant(opts), to: timeTargets(void 0, opts?.to) }, void 0, opts)
      }
    ),
    date: Object.assign(
      (date, opts) => request(`/date/${enc(date)}`, { format: opts?.format, to: opts?.to }, void 0, opts),
      {
        today: (opts) => request("/date", { to: opts?.to }, void 0, opts)
      }
    ),
    holiday: Object.assign(
      (country, opts) => request(`/holiday/${enc(country)}`, { year: opts?.year }, void 0, opts),
      {
        calendar: (country, year, opts) => request(`/holiday/${enc(country)}/calendar`, { year, region: opts?.region }, void 0, opts),
        range: (country, fromDate, toDate, opts) => request(`/holiday/${enc(country)}/range`, { from: fromDate, to: toDate, region: opts?.region }, void 0, opts),
        workdays: (country, fromDate, toDate, weekend, opts) => request(`/holiday/${enc(country)}/workdays`, { from: fromDate, to: toDate, weekend, region: opts?.region }, void 0, opts),
        businessDate: (country, startDate, businessDays, weekend, opts) => request(`/holiday/${enc(country)}/business-date`, { start_date: startDate, business_days: businessDays, weekend, region: opts?.region }, void 0, opts),
        month: (country, month, opts) => request(`/holiday/${enc(country)}/${enc(month)}`, void 0, void 0, opts),
        date: (country, date, opts) => request(`/holiday/${enc(country)}/${enc(date)}`, void 0, void 0, opts)
      }
    ),
    elevation: Object.assign(
      (lat, lon, opts) => request("/elevation", { lat, lon }, void 0, opts),
      {
        /** Sample up to 512 coordinates in order. Accepts lat/lon tuples, a pipe list, or an enc: Google polyline. Long URLs use JSON POST automatically. */
        points: (points, opts) => elevationSamples("points", points, opts),
        /** Sample a path at 2-512 evenly spaced great-circle distances, including both endpoints. Accepts 2-512 vertices as lat/lon tuples, a pipe list, or an enc: Google polyline. Long URLs use JSON POST automatically. */
        path: (path, samples, opts) => elevationSamples("path", path, opts, samples)
      }
    ),
    /** Resolve the country, state, county and timezone at coordinates. Eligible plans include terrain, compact nearest-city context and supported electoral detail on paid plans; existing accounts retain their current Deep access. The timezone ID stays in core. The nearest city is null when none is within 200 km. */
    point: (lat, lon, opts) => request("/point", { lat, lon }, void 0, opts),
    /** Get current conditions in metric and imperial units. Eligible plans include specialist current measurements, forecasts and related detail. A date selects a past UTC day (YYYY-MM-DD) in history alongside current conditions. */
    weather: (lat, lon, opts) => request("/weather", { lat, lon, date: opts?.date }, void 0, opts),
    emoji: Object.assign(
      (emoji, opts) => request(`/emoji/${enc(emoji)}`, { shortcode_source: opts?.shortcodeSource }, void 0, opts),
      {
        search: (query, opts) => request("/emoji", { q: query, ...emojiFilters(opts) }, void 0, opts),
        browse: (opts) => request("/emoji", { ...emojiFilters(opts) }, void 0, opts),
        categories: (opts) => request("/emoji/categories", void 0, void 0, requestControls(opts)),
        convert: (text, opts) => request("/emoji/convert", { text, direction: opts.direction, shortcode_source: opts.shortcodeSource ?? "cldr" }, void 0, opts),
        /** Extract complete sequences. Positions use UTF-16 code units; end is exclusive. */
        catalog: (opts) => request("/emoji/catalog", { ...emojiFilters(opts) }, void 0, opts),
        parse: (text, opts) => request("/emoji/parse", { text }, void 0, opts)
      }
    ),
    currency: Object.assign(
      (code, opts) => request(`/currency/${enc(code)}`, void 0, void 0, opts),
      {
        rate: (base, quote, opts) => request(`/currency/${enc(base)}/${enc(quote)}`, {
          date: opts?.date,
          amount: opts?.amount
        }, void 0, opts)
      }
    )
  };
}
function emojiFilters(opts) {
  return { limit: opts?.limit, category: opts?.category, subcategory: opts?.subcategory, version: opts?.version, max_version: opts?.maxVersion, include_skin_tones: opts?.includeSkinTones, offset: opts?.offset };
}
function timeSource(timezone, options = {}) {
  const values = { ip: options.ip, city: options.city, country: options.country, state: options.state, iata: options.iata, icao: options.icao, unlocode: options.unlocode, address: options.address };
  const primary = [options.ip, options.city, options.iata, options.icao, options.unlocode, options.address].filter((value) => value !== void 0);
  const present = Object.values(values).some((value) => value !== void 0);
  if (Object.values(values).some((value) => value !== void 0 && (typeof value !== "string" || !value.trim())) || timezone !== void 0 && present || primary.length > 1 || options.country !== void 0 && primary.length > 0 && options.city === void 0 && options.address === void 0 || options.state !== void 0 && (options.city === void 0 && options.address === void 0 || options.country === void 0) || options.address !== void 0 && options.country === void 0) throw new TypeError("Pass one Time source, using country only with city or address and state only with city or address and country.");
  return values;
}
function timePath(timezone) {
  if (timezone !== void 0 && ["zones", "help"].includes(timezone.trim().toLowerCase())) throw new TypeError("Time source must be an IANA timezone ID. Use timezone discovery to list IDs.");
  return timezone === void 0 ? "/time" : `/time/${encodeURIComponent(timezone)}`;
}
function clockInstant(opts) {
  return { datetime: opts?.datetime ?? opts?.at };
}
function timeTargets(targets, to) {
  if (targets === void 0) {
    if (typeof to === "string" || to === void 0) return to;
    targets = to;
    to = void 0;
  }
  if (to !== void 0 || !Array.isArray(targets) || targets.length < 1 || targets.length > 10 || Array.from(targets).some((zone) => typeof zone !== "string" || !zone.trim() || zone.includes(","))) {
    throw new TypeError("Time targets requires 1 to 10 timezone IDs and cannot be combined with to.");
  }
  return targets.join(",");
}
function cityCsv(value) {
  return typeof value === "string" ? value : value?.join(",");
}
function cityScopeQuery(opts) {
  return { country: opts?.country, state: opts?.state, type: opts?.type, level: opts?.level ?? opts?.grain };
}
function cityCollectionQuery(opts) {
  return {
    min_population: opts?.minPopulation,
    max_population: opts?.maxPopulation,
    min_elevation: opts?.minElevation,
    max_elevation: opts?.maxElevation,
    countries: cityCsv(opts?.countries),
    exclude_countries: cityCsv(opts?.excludeCountries),
    timezones: cityCsv(opts?.timezones),
    bbox: opts?.bbox,
    cursor: opts?.cursor,
    sort: opts?.sort
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BULK_CHECKS,
  BulkAPIError,
  EmojiCatalog,
  EmojiCatalogError,
  ParseAPIError,
  createBulkClient,
  parseAPI
});
/*! You found Dev. https://parseapi.com/dev */
