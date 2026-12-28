# Changelog

## [0.7.1] - 2026-12-29

### Fixed

- Config rules named after inherited `Object.prototype` members
  (`"constructor"`, `"toString"`, `"__proto__"`, ...) are now rejected with
  a `ConfigError` instead of being silently accepted.
- `requiredCategories()` / `missingCategories()` no longer crash on
  inherited `Object.prototype` names passed as a language; they are treated
  as unknown languages.

## [0.7.0] - 2026-12-29

### Added

- Scan ERB templates (`.erb`) for hardcoded UI text, skipping
  `<script>` and `<style>` blocks (#17).

### Fixed

- Documented that the package is ESM only (no CommonJS build;
  `require()` fails with `ERR_PACKAGE_PATH_NOT_EXPORTED`), with a
  dynamic-`import()` workaround for CommonJS projects. Added
  `publishConfig.access: "public"` and `sideEffects: false`.

## v0.6.1 — 2026-12-28

- Docs/metadata: expanded npm keywords and description, and added
  Related packages cross-links for discoverability. No runtime changes.

All notable changes to this project will be documented in this file.


## [0.6.0] - 2026-12-27

### Added

- Scan Twig templates for hardcoded UI text. Thanks @SaltGardenia (#16).
- Text tools: `isolateLtrRuns`, `stripBidiControls`/`countBidiControls`, `convertDigits`, `detectTextDirection`, `normalizeArabicText`, and `extractPlaceholders`.

## [0.5.0] - 2026-12-27

### Fixed

- Astro and HTML source scanning now skips script and style blocks, preserving original line numbers. Thanks @karabarez (#8).

## [0.4.0] - 2026-12-26

### Fixed

- Svelte source scanning now skips script and style blocks, preserving original line numbers. Thanks to @karabarez (#6).

## [0.3.0] - 2026-12-25

### Fixed

- Vue SFC (`.vue`) source scanning now skips `<script>`, `<script setup>`, and `<style>` blocks (including template-less SFCs), preserving original line numbers, so script/style content no longer produces false positives. Thanks to @MikelasYuri (#4).

## [0.2.0] - 2026-12-25

### Added

- Astro (`.astro`) source scanning with frontmatter skipping, preserving original line numbers. Thanks to @MikelasYuri (#2).

## [0.1.0] - 2026-12-25

### Added

- Initial release: bidirectional-text checks for Arabic/Hebrew UI strings, CLI, and source scanning for hardcoded Arabic/UI text in markup and source files.
