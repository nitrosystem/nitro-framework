# Modules and imports

Nitro Framework is a small **core** plus **optional modules**. You import only what a page uses, so you pay (in size and in security surface) only for that. Everything is one npm package with several entries.

## The entries

| Import | Contains | gzip |
| --- | --- | --- |
| `nitro-framework` | engine + the `basic` directives (the default; enough for most pages) | about 11 KB |
| `nitro-framework/core` | engine + `ExpressionService`, **no directive** | about 8 KB |
| `nitro-framework/basic` | `nt-text`, `nt-link`, `nt-class`, `nt-if`, `nt-for`, `nt-model`, `nt-click`, `nt-change` | about 3 KB |
| `nitro-framework/display` | `nt-style`, `nt-show`, `nt-hide` | about 1.4 KB |
| `nitro-framework/form` | `nt-disabled`, `nt-readonly`, `nt-maxlength` | about 1.1 KB |
| `nitro-framework/date` | `DateService`, `nt-date` and the expression function `date()` | about 2.5 KB |
| `nitro-framework/html` | `HtmlSanitizer` and `nt-html` | about 1.6 KB |
| `nitro-framework/compile` | `nt-compile` (HTML templates whose directives run; trusted templates only) | about 0.4 KB |
| `nitro-framework/full` | everything above | about 16 KB |

The "engine" is `NitroApp` (reactivity, `{{ }}` interpolation, dependency injection, contexts) and the `ExpressionService` (the expression language). It never knows anything about your application.

## Using them

```js
import { createApp } from 'nitro-framework'           // engine + basic
import display from 'nitro-framework/display'
import date from 'nitro-framework/date'

const app = createApp().use(display).use(date)        // add the modules this page needs
app.mount('#app', scope)
```

- `createApp()` of `nitro-framework` and `nitro-framework/full` returns an app that already has the directives of that entry.
- `createApp()` of `nitro-framework/core` returns an app with **no directive**: add modules with `use`.
- A module's default export is its `install(app)` function: `app.use(module)`. `use` returns the app, so calls chain.
- Each directive factory is also a named export (`import { BindIf } from 'nitro-framework/basic'`), so a bundler drops what you do not import.
- A directive that is not installed is simply ignored: its attribute stays in the HTML and nothing happens. **If a directive does nothing, check that its module is installed.**
- `date` needs an app that has the `expressionService` (every `createApp()` does).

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

- Do not mix a `core` file with the default or `full` file in one page: each of them contains its own engine. Use `core` + modules, or one of `nitro-framework` / `nitro-framework-full`.
- Modules do not import the engine; they receive the app in `install(app)`, so any module file works with any engine file of the same version.
- A classic `<script>` (global `NitroFramework`) exists for the default and the full bundle only. See [Build and distribution](distribution.md).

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
