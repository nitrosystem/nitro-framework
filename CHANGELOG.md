# Changelog

All notable changes to this project are written here. The format follows [Keep a Changelog](https://keepachangelog.com/) and the project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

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
