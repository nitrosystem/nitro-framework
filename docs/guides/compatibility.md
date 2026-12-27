# Compatibility

## Browsers and language level

- The source and the bundles are **ES2020**. They need a browser with `Map`, `Set`, `WeakMap`, classes, optional chaining and nullish coalescing: current Chrome, Edge, Firefox and Safari. Internet Explorer is not supported.
- Optional browser features are used when present and have a fallback: `checkVisibility`, `structuredClone`, `requestIdleCallback`, `queueMicrotask`, `Intl.RelativeTimeFormat`.
- `nt-date` uses `Intl` for month names, weekday names, digits and relative text; wording depends on the browser's locale data.
- `nt-maxlength` uses `document.execCommand('insertText')` to cut pasted and dropped text.

## No build step needed

`dist/nitro-framework.iife.min.js` is a classic script (global `NitroFramework`); the `dist/*.esm.min.js` files are ES modules (one per entry: `core`, `basic`, `display`, ...). See [Build and distribution](distribution.md) and [Modules](modules.md).

## Pages with old scripts (ASP.NET MS Ajax, legacy libraries)

Some legacy page scripts replace `String.prototype.trim`, `startsWith` and `endsWith` with incompatible versions (for example a `startsWith` that ignores its second argument). The framework **does not call those native methods** in its core paths; it uses its own helpers (`utils/string.util.js`) and `indexOf`/regular expressions. The test suite runs twice, the second time with such overrides installed, so this stays true.

If you write directives or services for such pages, avoid `String.prototype.trim/startsWith/endsWith` with unusual arguments too.

## Size

The default entry (engine + basic directives) is about 11 KB gzipped, `core` alone about 8 KB, everything (`full`) about 16 KB. Every file has a size budget and the build fails above it. There are no runtime dependencies. See [Modules](modules.md).
