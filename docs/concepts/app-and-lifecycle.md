# App, contexts and lifecycle

## The app

`createApp()` returns a `NitroApp` that has the `expressionService` and no directive when it comes from `nitro-framework/core`; you install directives with `use` ([Modules](../guides/modules.md)). `nitro-framework/full` returns an app with every module already installed. `NitroApp` alone is empty (it needs an `expressionService`); `createApp()` is what you normally use.

```js
import { createApp } from 'nitro-framework/core'

const app = createApp()
const view = app.mount('#app', { user: { name: 'Ana' } })
```

`mount(target, scope, options)`:

- `target`: a CSS selector or an element (throws if it is not found);
- `scope`: the data object (any object);
- `options.controller`: an object handed to the directives as the "controller";
- `options.context`: a context created earlier with `createIsolatedContext()`.

It scans the element and its children, compiles directives, binds `{{ }}`, and returns a **context**.

## Contexts

A context is the part of the app that belongs to **one mounted element**:

- it **shares** the registered services, directives and controllers with the app that created it;
- it **owns** its listeners (watches), its event listeners (`on`/`broadcast`) and its child contexts.

`app.mount(...)` creates one context per call, so two mounts on the same app do not interfere. `app.createIsolatedContext()` creates one without mounting anything.

## Destroying

```js
view.destroy()
```

`destroy()` removes every listener made through that context and destroys the contexts created from it first (components included), then runs the controller's `$onDestroy`. It is safe to call more than once. Call it when the mounted element is removed from the page. Elements removed by `nt-for` and `nt-if` release their own listeners automatically.

## Events between parts of a context

```js
const off = view.on('saved', (id) => console.log('saved', id))
view.broadcast('saved', 7)
off() // or view.clearListeners('saved')
```

Listeners are per context. A listener that throws is logged and the others still run. `nt-show` and `nt-hide` broadcast `onElementDisplayChange` (`{ element, value }`) when an element becomes visible.

## Scanning rules

- Attributes are read in lower case (`nt-model`, not `nt-Model`).
- Option attributes may be written with a `data-` prefix (`data-format="..."` is read as `format`). A directive itself is matched by its exact name.
- An element with the attribute `nt-controller` that is **not** the mount root is skipped by the parent's scan. Its owner (a component) is responsible for it.
- Children of a **terminal** directive (`nt-for`, `nt-if`) are compiled by that directive, not by the scan.

## Related

[Components](components.md), [Dependency injection](dependency-injection.md), [Reactivity](reactivity.md)
