import { FSI, PDI, hasArabicLetters, maskPlaceholders } from './text.js';

/**
 * Wrap Latin-script runs (brand names, emails, URLs, signed numbers) inside
 * Arabic text in FSI…PDI isolates so punctuation and word order survive
 * rendering. Already-isolated runs and interpolation placeholders are left
 * untouched, and text without Arabic letters is returned unchanged, so the
 * function is idempotent and safe to run over a whole locale file.
 */
export function isolateLtrRuns(value: string): string {
  if (!hasArabicLetters(value)) return value;
  // Split out placeholders and existing isolates; only transform plain segments.
  const protectedRe = /(\{\{[^{}]*\}\}|\{[^{}]*\}|:[A-Za-z_]\w*|\u2066[^\u2069]*\u2069|\u2067[^\u2069]*\u2069|\u2068[^\u2069]*\u2069)/g;
  const ltrRun = /[+\-]?[A-Za-z0-9][A-Za-z0-9._%+\-]*@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}|https?:\/\/\S+|[+\-]\d[\d\s\-]*\d|[A-Za-z][A-Za-z0-9]*(?:[ .\-_][A-Za-z0-9]+)*/g;
  return value.split(protectedRe).map((segment, i) => {
    if (i % 2 === 1) return segment; // protected segment
    return segment.replace(ltrRun, (run) => {
      const trimmed = run.replace(/\s+$/, '');
      const trail = run.slice(trimmed.length);
      return `${FSI}${trimmed}${PDI}${trail}`;
    });
  }).join('');
}

const BIDI_CONTROLS = /[\u202A-\u202E\u2066-\u2069]/g;
const BIDI_MARKS = /[\u200E\u200F\u061C]/g;

export interface StripBidiOptions { /** Also remove LRM/RLM/ALM marks. Default false. */ marks?: boolean }

/**
 * Remove Unicode bidi control characters (embeddings, overrides and
 * isolates) from untrusted or copied text — the Trojan-Source cleanup.
 * Directional marks (LRM/RLM/ALM) are kept unless `marks: true`.
 */
export function stripBidiControls(value: string, options: StripBidiOptions = {}): string {
  const withoutControls = value.replace(BIDI_CONTROLS, '');
  return options.marks ? withoutControls.replace(BIDI_MARKS, '') : withoutControls;
}

/** Count bidi controls by family, for reporting before stripping. */
export function countBidiControls(value: string): {
  isolates: number; embeddings: number; overrides: number; marks: number;
} {
  const count = (re: RegExp) => (value.match(re) ?? []).length;
  return {
    isolates: count(/[\u2066-\u2069]/g),
    embeddings: count(/[\u202A\u202B\u202C]/g),
    overrides: count(/[\u202D\u202E]/g),
    marks: count(/[\u200E\u200F\u061C]/g),
  };
}

export type DigitSystem = 'latin' | 'arabic-indic' | 'extended';
const DIGIT_BASES: Record<DigitSystem, number> = {
  latin: 0x0030, 'arabic-indic': 0x0660, extended: 0x06f0,
};

/**
 * Convert every digit in a string to one digit system (Latin 0-9,
 * Arabic-Indic ٠-٩, or Extended/Persian ۰-۹) — the fix for the
 * mixed-systems and wrong-script findings. Non-digit characters,
 * including Arabic letters, are untouched.
 */
export function convertDigits(value: string, target: DigitSystem): string {
  const base = DIGIT_BASES[target];
  return value.replace(/[0-9\u0660-\u0669\u06F0-\u06F9]/g, (ch) => {
    const code = ch.codePointAt(0) ?? 0x30;
    const digit = code <= 0x39 ? code - 0x30
      : code <= 0x0669 ? code - 0x0660 : code - 0x06f0;
    return String.fromCodePoint(base + digit);
  });
}

export interface TextDirection {
  direction: 'rtl' | 'ltr' | 'neutral';
  /** Strong RTL letters (Arabic/Hebrew scripts). */
  rtlLetters: number;
  /** Strong LTR letters (Latin and other LTR scripts). */
  ltrLetters: number;
}

/**
 * Detect paragraph direction the way Unicode bidi rule P2/P3 does: the
 * first strong character decides. Placeholders are masked first so a
 * leading `{{name}}` does not force LTR. Pure numbers/punctuation are
 * `neutral` (callers should inherit the surrounding direction).
 */
export function detectTextDirection(value: string): TextDirection {
  const masked = maskPlaceholders(value, ' ');
  let rtlLetters = 0; let ltrLetters = 0;
  let direction: TextDirection['direction'] = 'neutral';
  for (const ch of masked) {
    const isRtl = /\p{Script=Arabic}|\p{Script=Hebrew}/u.test(ch) && /\p{L}/u.test(ch);
    const isLtr = /\p{L}/u.test(ch) && !isRtl;
    if (isRtl) { rtlLetters += 1; if (direction === 'neutral') direction = 'rtl'; }
    else if (isLtr) { ltrLetters += 1; if (direction === 'neutral') direction = 'ltr'; }
  }
  return { direction, rtlLetters, ltrLetters };
}

export interface NormalizeArabicOptions {
  /** Remove tatweel/kashida (U+0640). Default true. */
  tatweel?: boolean;
  /** Remove harakat/diacritics. Default true. */
  diacritics?: boolean;
  /** Fold أ إ آ ٱ to ا. Default true. */
  alefForms?: boolean;
  /** Fold ى to ي and ة to ه. Default false (changes meaning in display text). */
  yaAndTaMarbuta?: boolean;
}

/**
 * Normalize Arabic text for search/comparison: strips tatweel and
 * diacritics and folds alef variants, so "ٱلسَّلَامُ" matches "السلام".
 * Intended for indexing and equality checks, not for display.
 */
export function normalizeArabicText(
  value: string, options: NormalizeArabicOptions = {},
): string {
  const { tatweel = true, diacritics = true, alefForms = true,
    yaAndTaMarbuta = false } = options;
  let out = value;
  if (tatweel) out = out.replace(/\u0640/g, '');
  if (diacritics) out = out.replace(/[\u064B-\u0652\u0670]/g, '');
  if (alefForms) out = out.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627');
  if (yaAndTaMarbuta) out = out.replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647');
  return out;
}

export interface PlaceholderToken {
  raw: string;
  /** Variable name where the syntax has one (`name` in {{name}} / {name} / :name). */
  name: string | null;
  kind: 'double-brace' | 'brace' | 'laravel' | 'printf' | 'markup';
  index: number;
}

const PLACEHOLDER_TOKEN_RE =
  /\{\{\s*([\w.-]+)[^{}]*\}\}|\{\s*([\w.-]+)\s*(?:,(?:[^{}]|\{[^{}]*\})*)?\}|(?<=^|[\s([\"']):([A-Za-z_]\w*)|%(?:\d+\$)?[sdif]|<\/?[A-Za-z][^>]*>/g;

/**
 * List interpolation placeholders in a locale string, in order, with their
 * kind and offset — the building block for placeholder-parity checks
 * between locales and for editor highlighting.
 */
export function extractPlaceholders(value: string): PlaceholderToken[] {
  const tokens: PlaceholderToken[] = [];
  for (const m of value.matchAll(PLACEHOLDER_TOKEN_RE)) {
    const raw = m[0];
    const kind: PlaceholderToken['kind'] = raw.startsWith('{{') ? 'double-brace'
      : raw.startsWith('{') ? 'brace'
      : raw.startsWith(':') ? 'laravel'
      : raw.startsWith('%') ? 'printf' : 'markup';
    tokens.push({ raw, name: m[1] ?? m[2] ?? m[3] ?? null, kind, index: m.index ?? 0 });
  }
  return tokens;
}
