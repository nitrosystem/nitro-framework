# Writing directives

A directive is a function that returns an object. The framework calls `compile` once for every element that has the directive's attribute. Everything the built-in `nt-*` directives do is available to yours.

For the short version see [Extending](extending.md). This page is the complete recipe.

In every example, `app` is what `createApp()` returns (the directive and component examples work with any entry; `nt-show` and similar are only needed where a page uses them):

```js
import { createApp } from 'nitro-framework/core'

const app = createApp()
```

## The contract

```js
function BindSomething(app, expressionService) {
    return {
        priority: 0,     // optional: higher runs first (nt-if is 90, nt-for is 100, everything else 0)
        terminal: false, // optional: true = this directive compiles the element and its children itself
        compile(attrs, element, scope, controller) {
            // runs once per element
        },
    }
}
BindSomething.$inject = ['app', 'expressionService']
app.directive('app-something', BindSomething)
```

| Part | Meaning |
| --- | --- |
| Factory parameters | Injected **by name** ([Dependency injection](../concepts/dependency-injection.md)). `app` is the app (context) that is compiling; the rest are services. Declare `$inject`. |
| `attrs` | An object of all attributes of the element, by name **exactly as written in lower case, dashes kept**: `attrs['app-something']`, `attrs['image-options']`, `attrs.max`. A `data-` prefix is removed (`data-max` is read as `max`). Values are plain strings. |
| `element` | The DOM element. |
| `scope` | The data object visible to this element (inside `nt-for` it is the row scope). |
| `controller` | The object given to `mount(..., { controller })`, passed on to children you compile. Rarely used. |
| Return value | A non-terminal `compile` that returns `false` stops the processing of this element (its other directives and its children are skipped). |

What the framework does around `compile`:

- Directives of one element run in priority order. A **terminal** directive stops the scan of that element: the other directives on it and its children are **not** processed unless you do it yourself with `app.detectElements` (see example 4).
- Before a non-terminal `compile`, the `{{ }}` in the element's attributes is already bound, so `attrs` holds the rendered values.
- Guard against compiling the same element twice with a private flag: `if (element.__app_x_processed) return`.

## What you can use

| Need | Use |
| --- | --- |
| Evaluate an expression | `expressionService.evaluateExpression(expr, scope)` (a value) or `evaluateCondition(expr, scope)` (true/false) |
| Re-run when data changes | `expressionService.extractPropertyPaths(expr)`, then `app.watch(path, scope, render)` for each path |
| Skip listening for `::expr` | `extractPropertyPaths('::expr')` returns `[]`, so nothing is watched |
| Write a value | `app.updateModel(path, value, scope)` (listeners are notified) |
| Find the owner of a path | `app.resolvePropReference(path, scope)` returns `{ parent, key }` |
| Text with `{{ }}` | `app.interpolate(template, scope)`; `app.watchTemplate(template, scope, render)` |
| Create content (children) | `Object.create(scope)` for a child scope, `app.bindAttributes(el, childScope)` and `app.detectElements(el, childScope, controller, false)` |
| Release what you created | `app.createScopeLife(childScope)` returns a `dispose` function |
| Talk to other parts | `app.on(name, cb)` and `app.broadcast(name, ...args)` |
| Dates, sanitizing | `dateService` (module `date`), `htmlSanitizer` (module `html`): ask for them in `$inject`; the module must be installed |
| Visible-element check, animation frame | not services: copy the few lines you need (the core has no `globalService`) |

Rules for scopes you create: a row or child scope is `Object.create(scope)`. Put your own variables on it with `Object.defineProperty(rowScope, 'index', { value, writable: true, enumerable: true, configurable: true })`, **not** with a plain assignment (`rowScope.index = 0`): if the parent already made `index` reactive, a plain assignment would hit the parent's setter and overwrite the parent's value.

## Example 1: read an expression and watch it

`app-badge="count" max="9"` shows the count, `9+` above the limit, and hides itself at zero. `max` and `listen` are option attributes.

```js
function BindBadge(app, expressionService) {
    return {
        compile(attrs, element, scope) {
            if (element.__app_badge_processed) return
            element.__app_badge_processed = true

            const expr = attrs['app-badge']
            const max = Number(attrs.max) || 99

            const render = () => {
                const count = Number(expressionService.evaluateExpression(expr, scope)) || 0
                element.textContent = count > max ? max + '+' : String(count)
                element.hidden = count === 0
            }

            render()
            if (attrs.listen !== 'false')
                (expressionService.extractPropertyPaths(expr) ?? []).forEach((path) => app.watch(path, scope, render))
        },
    }
}
BindBadge.$inject = ['app', 'expressionService']
app.directive('app-badge', BindBadge)
```

```html
<span app-badge="unread" max="9"></span>
```

With `{ unread: 12 }` the span shows `9+`; after `scope.unread = 0` it is hidden.

## Example 2: write a value from an event

`app-toggle="menu.open"` flips a boolean when the element is clicked. It writes with `updateModel`, so everything that listens (`nt-show`, `{{ }}`) updates.

```js
function BindToggle(app) {
    return {
        compile(attrs, element, scope) {
            if (element.__app_toggle_processed) return
            element.__app_toggle_processed = true

            const path = attrs['app-toggle']
            element.addEventListener('click', () => {
                const { parent, key } = app.resolvePropReference(path, scope)
                if (!parent) return // the path cannot be resolved (a part of it is missing)
                app.updateModel(path, !parent[key], scope)
            })
        },
    }
}
BindToggle.$inject = ['app']
app.directive('app-toggle', BindToggle)
```

```html
<button app-toggle="menu.open">Menu</button>
<nav nt-show="menu.open">...</nav>
```

(`nt-show` comes from the `display` module: `createApp().use(display)`.)

## Example 3: a terminal directive that creates content

`app-repeat="n"` repeats its element `n` times. It is `terminal`, so it builds the copies and compiles them itself, and it frees the old copies on every change.

```js
function BindRepeat(app, expressionService) {
    const own = (target, key, value) =>
        Object.defineProperty(target, key, { value, writable: true, enumerable: true, configurable: true })

    return {
        priority: 100,
        terminal: true,
        compile(attrs, element, scope, controller) {
            if (element.__app_repeat_processed) return
            element.__app_repeat_processed = true

            const expr = attrs['app-repeat']
            const parent = element.parentElement
            const placeholder = document.createComment('app-repeat: ' + expr)
            parent.insertBefore(placeholder, element)
            parent.removeChild(element)

            let rows = []
            const render = () => {
                for (const row of rows) {
                    row.dispose() // removes every watch made inside the row
                    row.node.remove()
                }
                rows = []

                const count = Number(expressionService.evaluateExpression(expr, scope)) || 0
                let last = placeholder
                for (let index = 0; index < count; index++) {
                    const clone = element.cloneNode(true)
                    clone.removeAttribute('app-repeat')

                    const rowScope = Object.create(scope)
                    own(rowScope, 'index', index)
                    const dispose = app.createScopeLife(rowScope)

                    parent.insertBefore(clone, last.nextSibling)
                    app.bindAttributes(clone, rowScope)
                    app.detectElements(clone, rowScope, controller, false)

                    rows.push({ node: clone, dispose })
                    last = clone
                }
            }

            render()
            ;(expressionService.extractPropertyPaths(expr) ?? []).forEach((path) => app.watch(path, scope, render))
        },
    }
}
BindRepeat.$inject = ['app', 'expressionService']
app.directive('app-repeat', BindRepeat)
```

```html
<i app-repeat="n">{{ index }}</i>
```

With `{ n: 2 }` the page has `<i>0</i><i>1</i>`; after `scope.n = 3`, three items. Watches made inside the rows (the `{{ index }}`) are released by `dispose`, so nothing piles up. Study `nt-for` (`src/directives/structure/nt-for.directive.js`) for the keyed version.

## Example 4: option text and changing the element itself

`app-image="doctor.photo" image-options="{thumbnail:true,w:50,h:50}"` sets `src` of an `<img>`: the plain file name, or a thumbnail address when `thumbnail` is true.

Two things to know:

- **Text such as `{thumbnail:true,w:50,h:50}` is not an expression.** Expressions have no object literals, so the framework hands it to you as a plain string (`attrs['image-options']`) and you parse it. Separate attributes (`thumbnail="true" w="50" h="50"`) are simpler and need no parsing; use them when you can.
- **Change the element you are given** (`element.setAttribute('src', ...)`). Do not replace it with another element: the framework already holds this one, and a replaced element keeps its watches until the context is destroyed.

```js
function BindImage(app, expressionService) {
    // keys without quotes are allowed: {thumbnail:true,w:50}. Strings need double quotes.
    const parseOptions = (text) => {
        if (!text) return {}
        try {
            return JSON.parse(text.replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g, '$1"$2":'))
        } catch (error) {
            return {}
        }
    }

    return {
        compile(attrs, element, scope) {
            if (element.__app_image_processed) return
            element.__app_image_processed = true

            const expr = attrs['app-image']
            const options = parseOptions(attrs['image-options'])

            const render = () => {
                const file = expressionService.evaluateExpression(expr, scope)
                if (!file) element.removeAttribute('src')
                else if (options.thumbnail) {
                    element.setAttribute('src', `/thumbnail?file=${encodeURIComponent(file)}&w=${options.w}&h=${options.h}`)
                } else element.setAttribute('src', file)
            }

            render()
            ;(expressionService.extractPropertyPaths(expr) ?? []).forEach((path) => app.watch(path, scope, render))
        },
    }
}
BindImage.$inject = ['app', 'expressionService']
app.directive('app-image', BindImage)
```

```html
<img app-image="doctor.photo" image-options="{thumbnail:true,w:50,h:50}">
```

With `doctor.photo = 'xxx.jpg'` the result is `<img src="/thumbnail?file=xxx.jpg&w=50&h=50">`. With `thumbnail` false, `null` or missing it is `<img src="xxx.jpg">`; with no file the `src` attribute is removed. The address follows the data when `doctor.photo` changes. Note: `encodeURIComponent` encodes `/` in a path (`/a/b.jpg` becomes `%2Fa%2Fb.jpg`), which a server decodes again.

## Cleaning up

- **Watches** (`app.watch`, `{{ }}`, `watchTemplate`) are released when the context is destroyed (or when the scope life you created is disposed). **Removing or replacing the element yourself does not release them.** Inside content you create and remove yourself, use `app.createScopeLife(childScope)` and call the returned function.
- **DOM listeners on the element itself** go away with the element. You do not remove them.
- A directive has **no destroy hook**. If it must release something outside its element (a `window`/`document` listener, a timer, an observer), do that work in a component instead, in `$onDestroy` ([Writing components](writing-components.md)).

## Rules for AI assistants

- Show `compile(attrs, element, scope, controller)`; there is no separate `link` function, no `restrict`, no `scope: {}` option, no `template`.
- Always include the guard flag and `$inject`.
- Use the services through `$inject`; do not tell users to `import` services or to reach into `app._services`.
