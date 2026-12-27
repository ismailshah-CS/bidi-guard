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
