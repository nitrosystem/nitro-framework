# Changelog

All notable changes to this project are written here. The format follows [Keep a Changelog](https://keepachangelog.com/) and the project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- Internal element markers renamed from `__b_*` to `__nt_*` (for example `__nt_attr_tpl`, `__nt_for_processed`), matching the `nt-` prefix. `nt-compile` uses `__nt_compile_processed` (it was `__b_element_processed`). These are private; nothing in the public API changes.

### Added

- `docs/cheatsheet-api.md` (services and `app` API in one small page), `docs/guides/writing-directives.md` and `docs/guides/writing-components.md` (complete recipes with tested examples). `docs/api.json` now lists the methods and fields of every service.
- `docs/cheatsheet.md`: one small page (about 6 KB) with every directive, the rules and a complete example, for AI tools that truncate long files. It is the first page of `llms.txt` and `llms-full.txt`.

## [0.2.0]

### Removed (BREAKING)

- `GlobalService` keeps only the two methods the built-in directives use: `isElementVisible` and `nextAnimationFrame`. These methods were removed because they are application helpers, not core: `getParameterByName`, `parseJson`, `parseJsonItems`, `parseInlineOptions`, `clone`, `formatFileSize`, `getFileNameFromUrl`, `getFileExtension`, `nextMicroTask`, `nextMacroTask`, `nextIdle`. Migration: extend the class and register it as `globalService` (see `docs/services/global-service.md`).
- `nt-readonly` no longer asks for `globalService` (it never used it).

### Added

- Logo (`assets/logo.svg`, `assets/logo-mark.svg`).

### Changed

- The minified bundle is about 1.5 KB (gzip) smaller.

## [0.1.0]

First public version.

### Added

- Reactive engine (lazy getter/setter, array mutators, `watch`, `notify`, `getWatchCount`).
- 17 directives: `nt-text`, `nt-html`, `nt-compile`, `nt-date`, `nt-link`, `nt-class`, `nt-style`, `nt-show`, `nt-hide`, `nt-if`, `nt-for` (with `track by`), `nt-model`, `nt-disabled`, `nt-readonly`, `nt-maxlength`, `nt-click`, `nt-change`.
- `{{ }}` interpolation in text and attributes, one-time bindings (`::`, `nt-once`).
- Expression language with filters and functions registries.
- Services: `expressionService`, `globalService`, `dateService`, `htmlSanitizer`.
- `HtmlSanitizer`: allowlist cleaner used by `nt-html`; `trusted="true"` to skip it.
- Isolated contexts, `spawn` with `bindings`, `$onInit` / `$onDestroy`, plugins (`use`).
- Documentation in `docs/`, `llms.txt`, `llms-full.txt` and a machine-readable `docs/api.json`; examples in the docs are executed by the tests.

### Fixed

- `nt-link` with `{{ }}` in its value (`nt-link="/orders?id={{ row.Id }}"`) now follows the data.
