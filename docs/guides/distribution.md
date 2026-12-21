# Build and distribution

## Files

`npm run build` writes to `dist/`:

| File | Use |
| --- | --- |
| `nitro-framework.esm.js` | Readable ES module (debugging). |
| `nitro-framework.esm.min.js` | Minified ES module: `<script type="module">` and bundlers. |
| `nitro-framework.iife.min.js` | Minified classic script. Global name `NitroFramework`. |
| `*.min.js.gz`, `*.min.js.br` | Pre-compressed copies of the minified files. |
| `*.map` | Source maps. |

Identifiers are **not** renamed by the minifier: dependency injection reads parameter names (and the built-ins declare `$inject` as well). If you bundle the framework into your own build and rename identifiers, declare `$inject` on your own classes ([Dependency injection](../concepts/dependency-injection.md)).

The build fails when a minified file exceeds 20 KB gzipped.

## Use in a page

Classic script:

```html
<script src="dist/nitro-framework.iife.min.js"></script>
<script>
    const app = NitroFramework.createApp()
    app.mount('#app', { user: { name: 'Ana' } })
</script>
```

ES module:

```html
<script type="module">
    import { createApp } from './dist/nitro-framework.esm.min.js'
    createApp().mount('#app', { user: { name: 'Ana' } })
</script>
```

With npm and a bundler:

```js
import { createApp } from 'nitro-framework'
```

The classic-script global exposes the same names as the module: `createApp`, `NitroApp`, `ExpressionService`, `GlobalService`, `DateService`, `HtmlSanitizer`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm test` | Runs every test file twice (normally, and with legacy `String.prototype` overrides installed). Includes the documentation checks. |
| `npm run build` | Builds `dist/`. |
| `npm run test:dist` | Runs the built bundles in jsdom. |
| `npm run docs:build` | Regenerates `llms-full.txt` from `docs/`. |

## Versions

The package follows semantic versioning. Every release is a git tag (`v0.1.0`), so the documentation of a version can be read at `https://github.com/nitrosystem/nitro-framework/tree/v0.1.0/docs`. See [CHANGELOG](../../CHANGELOG.md).
