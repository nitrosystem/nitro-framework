# Changelog

All notable changes to this project are written here. The format follows [Keep a Changelog](https://keepachangelog.com/) and the project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.4.0]

### Changed (BREAKING)

- **No default import.** `import ... from 'nitro-framework'` (no subpath) now throws an error that lists the entries. Import the engine from `nitro-framework/core` and add the modules you need with `use` (`basic`, `display`, `form`, `date`, `html`, `compile`), or import everything from `nitro-framework/full`. Migration from 0.3.0: `import { createApp } from 'nitro-framework'` becomes `import { createApp } from 'nitro-framework/core'`, `import basic from 'nitro-framework/basic'` and `createApp().use(basic)`.
- `dist/`: the files `nitro-framework.esm.js`, `nitro-framework.esm.min.js` and `nitro-framework.iife.min.js` (engine + basic) no longer exist. The classic-script file is `nitro-framework-full.iife.min.js` (everything); for modules use the `core`, `basic`, ... `*.esm.min.js` files.

### Added

- Every directive page has a Setup section with the exact import and `use` line of its module; the tests run each page's examples with that setup.
- Getting started: three ways to load the framework (classic script, ES module by URL, npm), a complete HTML page and a glossary. `docs/guides/troubleshooting.md`.
- Logo (`assets/logo.png`) and an avatar for GitHub and npm (`assets/logo-avatar-512.png`).

## [0.3.0]

The core is now tiny and everything else is an optional module, so a page pays only (in size and in security surface) for what it imports.

### Changed (BREAKING)

- **Entries.** `nitro-framework` = engine + `basic` directives; `nitro-framework/core` = engine only (`NitroApp`, `ExpressionService`); modules `basic`, `display`, `form`, `date`, `html`, `compile` (each `export default function install(app)` plus the `BindXxx` factories); `nitro-framework/full` = everything (what `createApp()` was in 0.2.0).
- `createApp()` no longer registers `dateService`, `htmlSanitizer` and the directives of the optional modules by default. The expression function `date()` exists only when the `date` module is installed.
- `dist/` has one file set per entry, each with its own size budget.

### Removed (BREAKING)

- `GlobalService` and the `globalService` service. Its two helpers became internal utilities (`utils/dom.util.js`) used by `nt-show`, `nt-hide`, `nt-disabled` and `nt-maxlength`. Application helpers belong to the application.

### Added

- `docs/guides/modules.md`, `docs/cheatsheet.md`, `docs/cheatsheet-api.md`, `docs/guides/writing-directives.md` and `docs/guides/writing-components.md`; `docs/api.json` lists the methods and fields of every service.
- The engine alone is about 8 KB gzipped, engine + `basic` about 11 KB (everything is about 16 KB).

### Changed

- Internal element markers renamed from `__b_*` to `__nt_*` (for example `__nt_attr_tpl`, `__nt_for_processed`), matching the `nt-` prefix. `nt-compile` uses `__nt_compile_processed` (it was `__b_element_processed`). These are private; nothing in the public API changes.

## [0.2.0]

### Removed (BREAKING)

- `GlobalService` keeps only the two methods the built-in directives use: `isElementVisible` and `nextAnimationFrame`. These methods were removed because they are application helpers, not core: `getParameterByName`, `parseJson`, `parseJsonItems`, `parseInlineOptions`, `clone`, `formatFileSize`, `getFileNameFromUrl`, `getFileExtension`, `nextMicroTask`, `nextMacroTask`, `nextIdle`. Migration: extend the class and register it as `globalService` (see `docs/services/global-service.md`).
- `nt-readonly` no longer asks for `globalService` (it never used it).

### Added

- Logo (`assets/logo.png`) and an avatar for GitHub and npm (`assets/logo-avatar-512.png`).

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
