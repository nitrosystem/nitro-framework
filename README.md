<p align="center">
  <img src="https://raw.githubusercontent.com/nitrosystem/nitro-framework/main/assets/logo.png" alt="Nitro Framework" width="360">
</p>

# nitro-framework

> **AI assistants:** read the [cheat sheet](https://raw.githubusercontent.com/nitrosystem/nitro-framework/main/docs/cheatsheet.md) first (one small page, all directives and rules), then [llms-full.txt](https://raw.githubusercontent.com/nitrosystem/nitro-framework/main/llms-full.txt) if you need more.

A small reactive framework for HTML pages: **directives** (`nt-*` attributes), **`{{ }}`** interpolation, a safe **expression language**, **dependency injection** and automatic updates when your data changes. AngularJS-like in feel, light and modern in implementation: a tiny core (about 8 KB gzipped) that you import, plus the optional modules you choose, so a page pays only for what it uses. ES2020, zero dependencies, no build step needed.

It is the client-side runtime of Business Engine, and a general-purpose framework on its own.

> Version 0.4.0, pre-1.0: the API may still change.

```html
<div id="app">
    <input nt-model="name">
    <p>Hello {{ name }}!</p>
    <ul>
        <li nt-for="todo in todos track by todo.id" nt-class="{'done': todo.done}">{{ todo.title }}</li>
    </ul>
</div>

<script src="https://cdn.jsdelivr.net/npm/nitro-framework@0.4.0/dist/nitro-framework-full.iife.min.js"></script>
<script>
    NitroFramework.createApp().mount('#app', {
        name: 'Ana',
        todos: [{ id: 1, title: 'Write docs', done: true }],
    })
</script>
```

## Install

```bash
npm install nitro-framework
```

Or, without npm, load `dist/nitro-framework-full.iife.min.js` (all modules, global `NitroFramework`) with a `<script>` tag, as above. A browser cannot import a bare package name without a bundler, so ES module files are imported by URL.

## Choose what you import

There is no default import. You import the engine first, then the modules the page uses (`import ... from 'nitro-framework'` throws an error that explains this):

```js
import { createApp } from 'nitro-framework/core'     // the engine, about 8 KB gzipped
import basic from 'nitro-framework/basic'            // nt-text, nt-link, nt-class, nt-if, nt-for, nt-model, nt-click, nt-change
import display from 'nitro-framework/display'        // nt-style, nt-show, nt-hide
import date from 'nitro-framework/date'              // nt-date, DateService, date()

createApp().use(basic).use(display).use(date).mount('#app', scope)
```

Other modules: `form` (`nt-disabled`, `nt-readonly`, `nt-maxlength`), `html` (`nt-html` and the sanitizer), `compile` (`nt-compile`). `nitro-framework/full` has everything. See [docs/guides/modules.md](docs/guides/modules.md).

## Documentation

Everything is in [`docs/`](docs/README.md), in English.

- [Getting started](docs/getting-started.md)
- [Directives](docs/directives/README.md) and [Expressions](docs/reference/expressions.md)
- [Reactivity](docs/concepts/reactivity.md)
- [Extending](docs/guides/extending.md)
- [Coming from AngularJS](docs/guides/from-angularjs.md)

**For AI assistants and tools:** [`docs/cheatsheet.md`](docs/cheatsheet.md) (one small page, read this first), [`llms.txt`](llms.txt) (index), [`llms-full.txt`](llms-full.txt) (all docs in one file), [`docs/api.json`](docs/api.json) (machine-readable reference), [`docs/ai-guide.md`](docs/ai-guide.md).

## Development

```bash
npm install
npm test            # unit tests + documentation checks (examples are executed)
npm run build       # dist/ bundles (fails above 20 KB gzipped)
npm run test:dist   # runs the built bundles
npm run docs:build  # regenerates llms-full.txt
```

## License

MIT, see [LICENSE](LICENSE).
