/** Headless entry point: no fetch client, DOM, storage, eval or import-time work. */
/** API 2.2 response types. Optional requested detail lives at its natural resource home. */
/** Optional requested detail fields are nullable and live on the resource. */
type Deep<T> = Partial<{ [K in keyof T]: T[K] | null; }>;
interface EmojiSkin {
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
interface EmojiVariant {
  emoji: string;
  tones: string[];
}
interface EmojiArtwork {
  svg?: string;
  png?: Record<string, string>;
  /** Only present when this asset has different rights from its provider. */
  license?: string;
  license_url?: string;
  attribution?: string;
}
interface EmojiSource {
  id: string;
  version: string | null;
  source_url: string;
  license: string;
  license_url: string;
}
interface EmojiNotice {
  id: string;
  license: string;
  notice: string;
}
interface EmojiArtworkSource {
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
interface EmojiMetadata {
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
interface EmojiCatalogScope {
  filters: Record<string, string>;
  total: number;
  complete_inventory: boolean;
}
interface EmojiNativeSearchFacts {
  name: string | null;
  keywords: string[];
  order?: number | null;
}
interface EmojiCatalogSearchFacts {
  native: Record<string, EmojiNativeSearchFacts>;
  localized_keywords?: string[];
}
interface EmojiCatalogData {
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
interface EmojiCatalogLocalization {
  requested_locale: string | null;
  resolved_locale: string | null;
  translated_names: number;
  translated_keywords: number;
  fallback_names: number;
  fallback_keywords: number;
}
interface EmojiCategory {
  category: string;
  subcategories: string[];
}
interface EmojiCategories {
  categories: EmojiCategory[];
}
/** UTF-16 code-unit positions. End is exclusive. */
interface EmojiPosition {
  start: number;
  end: number;
}
/** Original input UTF-16 positions; end is exclusive. */
interface EmojiUnresolved extends EmojiPosition {
  emoji?: string;
  shortcode?: string;
  reason: 'unknown' | 'ambiguous' | 'unavailable';
}
interface EmojiDeep {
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
interface EmojiConversion {
  text: string;
  unresolved: EmojiUnresolved[];
}
interface EmojiVariant24 extends EmojiVariant {
  unicode?: string | null;
  hex?: string | null;
}
/** When profile details are included, variants contains the entire tone family in catalog order. */
type Emoji24 = Omit<EmojiFields, 'variants' | 'skins'> & {
  variants?: EmojiVariant24[];
};
type EmojiParse24 = {
  emojis: (Emoji24 & {
    positions: EmojiPosition[];
  })[];
};
type EmojiBrowse24 = Omit<EmojiBrowseFields, 'emojis' | 'next_offset'> & {
  emojis: Emoji24[];
  next: string | null;
};
type EmojiSearch24 = Omit<EmojiSearchFields, 'emojis' | 'total' | 'next_offset'> & {
  emojis: Emoji24[];
  total: number;
  next: string | null;
};
type Emoji = Emoji24;
type EmojiSearch = EmojiSearch24;
type EmojiBrowse = EmojiBrowse24;
type EmojiParse = EmojiParse24;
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
export type { Emoji, EmojiBrowse, EmojiCatalogData, EmojiCatalogScope, EmojiConversion, EmojiDeep, EmojiMetadata, EmojiParse, EmojiSearch };