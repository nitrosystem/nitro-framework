# Build and distribution

## Files

`npm run build` writes one set of files for **every entry** of the package (see [Modules](modules.md)):

| Entry | Files in `dist/` |
| --- | --- |
| default (engine + basic) | `nitro-framework.esm.js`, `nitro-framework.esm.min.js`, `nitro-framework.iife.min.js` |
| everything | `nitro-framework-full.esm.js`, `.esm.min.js`, `.iife.min.js` |
| engine only | `core.esm.js`, `core.esm.min.js` |
| modules | `basic`, `display`, `form`, `date`, `html`, `compile`: each `<name>.esm.js` and `<name>.esm.min.js` |

- `*.esm.js` is a readable ES module (debugging); `*.esm.min.js` is the minified ES module for `<script type="module">` and bundlers; `*.iife.min.js` is a minified classic script (global `NitroFramework`), built for the default and the full entry only.
- `*.min.js.gz` and `*.min.js.br` are pre-compressed copies; `*.map` are source maps.

Identifiers are **not** renamed by the minifier: dependency injection reads parameter names (and the built-ins declare `$inject` as well). If you bundle the framework into your own build and rename identifiers, declare `$inject` on your own classes ([Dependency injection](../concepts/dependency-injection.md)).

Every minified file has a size budget (gzipped) and the build fails above it: default 12 KB, full 20 KB, core 9 KB, `basic` 4 KB, `date` 4 KB, `display`/`form`/`html` 3 KB, `compile` 2 KB.

## Use in a page

Classic script (default bundle: engine + basic directives):

```html
<script src="dist/nitro-framework.iife.min.js"></script>
<script>
    const app = NitroFramework.createApp()
    app.mount('#app', { user: { name: 'Ana' } })
</script>
```

Use `dist/nitro-framework-full.iife.min.js` instead for every directive.

ES modules, only what the page needs:

```html
<script type="module">
    import { createApp } from './dist/core.esm.min.js'
    import basic from './dist/basic.esm.min.js'
    import display from './dist/display.esm.min.js'

    createApp().use(basic).use(display).mount('#app', { w: 40 })
</script>
```

Do not mix the default or full file with `core.esm.min.js` in one page: each contains its own engine.

With npm and a bundler:

```js
import { createApp } from 'nitro-framework'
import display from 'nitro-framework/display'

const app = createApp().use(display)
```

The classic-script global (default and full bundles) exposes `createApp`, `NitroApp` and `ExpressionService`; the full bundle also `DateService` and `HtmlSanitizer`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm test` | Runs every test file twice (normally, and with legacy `String.prototype` overrides installed). Includes the documentation checks. |
| `npm run build` | Builds `dist/`. |
| `npm run test:dist` | Runs the built bundles in jsdom. |
| `npm run docs:build` | Regenerates `llms-full.txt` from `docs/`. |

## Versions

The package follows semantic versioning. Every release is a git tag (`v0.3.0`), so the documentation of a version can be read at `https://github.com/nitrosystem/nitro-framework/tree/v0.3.0/docs`. See [CHANGELOG](../../CHANGELOG.md).
