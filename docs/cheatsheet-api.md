# Cheat sheet: services and the `app` API

For people (and AI assistants) who write directives, components or services. One small page; each section links to the full page. For the directives themselves see [cheatsheet.md](cheatsheet.md).

`app` below is what `createApp()` returns (`import { createApp } from 'nitro-framework/core'`; `nitro-framework/core` and `nitro-framework/full` work the same way).

Services are asked for **by parameter name** (and `$inject`): `app`, `expressionService` (core), `dateService` (module `date`), `htmlSanitizer` (module `html`).

```js
function BindTitle(app, expressionService) { /* ... */ }
BindTitle.$inject = ['app', 'expressionService'] // required when a bundler renames identifiers
```

## expressionService ([page](services/expression-service.md))

| Method | Does |
| --- | --- |
| `evaluateExpression(expr, data)` | Value of an expression text against `data`, with filters applied. A falsy `expr` (`''`, `null`) is returned as it is; whitespace-only gives `undefined`; a failure logs a warning once and gives `undefined`. |
| `evaluateCondition(expr, data)` | `true`/`false`. Empty or missing `expr` and errors give `false`. |
| `extractPropertyPaths(expr)` | The data paths the expression reads: `'user.name + sfx'` gives `['user.name', 'sfx']`. `'::x'` gives `[]`. |
| `isOneTime(expr)` | `true` for `'::...'`. |
| `functions`, `filters` | Registries: `es.functions.double = (n) => n * 2`, `es.filters.upper = (value, args) => ...` (same as `app.function` / `app.filter`). |

The standard idiom (evaluate, and re-evaluate when the data changes):

```js
const render = () => { target.textContent = expressionService.evaluateExpression(expr, scope) }
render()
expressionService.extractPropertyPaths(expr).forEach((path) => app.watch(path, scope, render))
```

## app / context ([page](reference/app-api.md))

| Method | Does |
| --- | --- |
| `watch(path, scope, cb)` | `cb(newValue, oldValue)` when the value at **path** (not an expression) changes. Not called at once. Returns a function that stops it. |
| `notify(path, scope)` | Calls the listeners of `path` even if the value did not change (after an in-place change). |
| `updateModel(path, value, scope)` | Writes by path and notifies. Does nothing if a part of the path is missing. |
| `resolvePropReference(path, scope)` | `{ parent, key }` of a path; no `parent` when it cannot be resolved. |
| `interpolate(text, scope)` | Final text of a template with `{{ }}`. |
| `watchTemplate(text, scope, render)` | Calls `render(finalText)` when a path used in the text changes. Returns nothing. |
| `bindAttributes(el, scope)` | Binds the `{{ }}` of the element's attributes. |
| `detectElements(el, scope, controller, isRoot, skip)` | Compiles an element and its children. Use `isRoot = false` for content you create. |
| `createScopeLife(scope)` | Returns `dispose` for everything watched with `scope` or a child of it. Nested lives are disposed with their parent. |
| `mount(target, scope)` | Scans an element (selector or node), returns a context. |
| `spawn(def, locals)` / `create(def, locals)` | A controller in its own context / a controller only. |
| `on(name, cb)` / `broadcast(name, ...args)` / `clearListeners(name?)` | Events inside one context. `on` returns an unsubscribe function. |
| `destroy()` | Releases every watch and child context of this context; runs `$onDestroy`. |

Registering: `use(module, options)` where a module is `export default function install(app, options) {...}` ([Modules](guides/modules.md)), `service(name, Class)`, `directive(name, factory)`, `filter(name, fn)`, `function(name, fn)`, `controller(name, Class)`.

## Other services

- **dateService** ([page](services/date-service.md), `use(date)` from `nitro-framework/date`): `format(value, format?, { calendar, locale, digits })`, `relative(value, options?)`, `parse(value, calendar?)`, `registerCalendar(name, calendar)`. Also available inside expressions as `date(value, format, calendar, locale)`.
- **htmlSanitizer** ([page](services/html-sanitizer-service.md), `use(html)` from `nitro-framework/html`): `sanitize(html)` returns a safe `DocumentFragment`; lists `allowedTags`, `allowedAttributes`, `urlSchemes`, `dropWithContent`.

## Write a directive (complete recipe: [Writing directives](guides/writing-directives.md))

```js
function BindTitle(app, expressionService) {
    return {
        compile(attrs, element, scope) {
            if (element.__title_processed) return // never compile the same element twice
            element.__title_processed = true

            const expr = attrs['nt-title']
            const render = () => {
                const value = expressionService.evaluateExpression(expr, scope)
                element.setAttribute('title', value ?? '')
            }

            render()
            ;(expressionService.extractPropertyPaths(expr) ?? []).forEach((path) => app.watch(path, scope, render))
        },
    }
}
BindTitle.$inject = ['app', 'expressionService']

app.directive('nt-title', BindTitle)
```

Details that are easy to get wrong ([more](guides/writing-directives.md)):

- `attrs` holds every attribute by its name **as written, lower case, dashes kept**: `attrs['image-options']`, `attrs.max`. A `data-` prefix is removed. Values are strings.
- Option text like `image-options="{thumbnail:true,w:50}"` is **not an expression** (no object literals): you receive a string and parse it yourself (see [Example 4](guides/writing-directives.md#example-4-option-text-and-changing-the-element-itself)). Separate attributes (`thumbnail="true" w="50"`) need no parsing.
- Change the element you are given (`element.setAttribute('src', url)`); do not replace it. Removing or replacing it yourself does **not** release its watches (they live until the context is destroyed).
- `{{ }}` in your own option attributes is rendered before `compile` runs.

`priority` (higher first) and `terminal: true` (the directive compiles the element and its children itself) are optional. A directive has **no destroy hook**: use a component for `window` listeners and timers.

## Write a component (complete recipe: [Writing components](guides/writing-components.md))

```js
class Greeting {
    constructor(app, expressionService, element) {
        this.app = app // the component's own context: watches made with it die with the component
    }
    $onInit() {} // `bindings` are already on `this`
    $onDestroy() {} // release timers and window listeners here
}
Greeting.$inject = ['app', 'expressionService', 'element']

const view = app.spawn({ controller: Greeting, bindings: ['name'] }, { element, name: 'Ana' })
view.destroy()
```

## Not available

`$scope`, `$apply`, `$watch`, `$http`, `$q`, `.component()`, `templateUrl`, `$ctrl`, a directive `link` function, a destroy hook for directives, built-in filters, `globalService`.
