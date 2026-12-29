# Modules and imports

Nitro Framework is a small **core** plus **optional modules**. You import only what a page uses, so you pay (in size and in security surface) only for that. Everything is one npm package with several entries.

## The entries

| Import | Contains | gzip |
| --- | --- | --- |
| `nitro-framework/core` | the engine (`NitroApp`, `ExpressionService`): **always import this first**, it has no directive | about 8 KB |
| `nitro-framework/basic` | `nt-text`, `nt-link`, `nt-class`, `nt-if`, `nt-for`, `nt-model`, `nt-click`, `nt-change` | about 3 KB |
| `nitro-framework/display` | `nt-style`, `nt-show`, `nt-hide` | about 1.4 KB |
| `nitro-framework/form` | `nt-disabled`, `nt-readonly`, `nt-maxlength` | about 1.1 KB |
| `nitro-framework/date` | `DateService`, `nt-date` and the expression function `date()` | about 2.5 KB |
| `nitro-framework/html` | `HtmlSanitizer` and `nt-html` | about 1.6 KB |
| `nitro-framework/compile` | `nt-compile` (HTML templates whose directives run; trusted templates only) | about 0.4 KB |
| `nitro-framework/full` | everything above | about 16 KB |

The "engine" is `NitroApp` (reactivity, `{{ }}` interpolation, dependency injection, contexts) and the `ExpressionService` (the expression language). It never knows anything about your application.

## Using them

There is **no default import**: `import ... from 'nitro-framework'` (no subpath) throws an error that lists the entries. You always import the engine first, then each module the page needs:

```js
import { createApp } from 'nitro-framework/core'      // the engine: always first
import basic from 'nitro-framework/basic'             // the directives most pages need
import display from 'nitro-framework/display'
import date from 'nitro-framework/date'

const app = createApp().use(basic).use(display).use(date)   // install what this page uses
app.mount('#app', scope)
```

- `createApp()` of `nitro-framework/core` returns an app with **no directive**; `use` installs a module. `nitro-framework/full` is the same call with every module already installed.
- A module's default export is its `install(app)` function: `app.use(module)`. `use` returns the app, so calls chain.
- Each directive factory is also a named export (`import { BindIf } from 'nitro-framework/basic'`), so a bundler drops what you do not import.
- A directive that is not installed is simply ignored: its attribute stays in the HTML and nothing happens. **If a directive does nothing, check that its module is installed.**
- `date` needs an app that has the `expressionService` (every `createApp()` has it).

Which module has which directive: see the table in [Directives](../directives/README.md) (and `docs/api.json`, field `module`).

## Security surface

- `nt-html` and the sanitizer exist only if you import `nitro-framework/html`.
- `nt-compile` runs the directives inside HTML and does not clean it. It is a module of its own on purpose: a page that does not import `nitro-framework/compile` does not have it. See [Security](security.md).

## Browser files (`dist/`)

Every entry is also a separate file, so a page without a bundler downloads only what it uses:

```html
<script type="module">
    import { createApp } from './dist/core.esm.min.js'
    import basic from './dist/basic.esm.min.js'
    import date from './dist/date.esm.min.js'

    createApp().use(basic).use(date).mount('#app', scope)
</script>
```

- Do not mix a `core` file with the `full` file in one page: each of them contains its own engine. Use `core` + modules, or `nitro-framework-full` alone.
- Modules do not import the engine; they receive the app in `install(app)`, so any module file works with any engine file of the same version.
- A classic `<script>` (global `NitroFramework`) exists for the full bundle only (`dist/nitro-framework-full.iife.min.js`). See [Build and distribution](distribution.md).

## Write your own module

A module is a function that registers parts:

```js
import { BindTitle } from './bind-title.js'
import { OrderService } from './order-service.js'

export default function install(app, options) {
    app.service('orderService', OrderService)
    app.directive('app-title', BindTitle)
    app.function('orderTotal', (order) => order.qty * order.price)
}

// createApp().use(install, { currency: 'USD' })
```

The rules that keep the core clean: a module never changes the engine; it only calls `app.service`, `app.directive`, `app.filter`, `app.function` and `app.controller`. The framework itself never contains code that knows your product (DNN, Business Engine, your API); that code lives in your own modules. See [Extending](extending.md).
