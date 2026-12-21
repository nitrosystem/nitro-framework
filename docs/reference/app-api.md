# NitroApp API

`createApp()` returns a `NitroApp`. A **context** (returned by `mount`, `spawn` and `createIsolatedContext`) has the same methods; methods that touch listeners act on that context only.

## Registering parts

| Method | Purpose |
| --- | --- |
| `service(name, Class)` | Builds `new Class(...deps)` now and stores it as `name`. Returns the app. |
| `directive(name, factory)` | Registers a directive factory under the attribute name (`'nt-foo'`). Returns the app. |
| `filter(name, fn)` | Registers a filter `fn(value, args[])` on the `expressionService`. Returns the app. |
| `function(name, fn)` | Registers a function callable inside expressions. Must be a function, otherwise `TypeError`. Returns the app. |
| `controller(name, Class)` | Registers a controller class by name. Returns the app. |
| `use(plugin, options)` | `plugin` is a function `(app, options)` or an object with `install(app, options)`. Returns the app. |
| `hasController(name)` | `true` when a controller is registered under that name. |

## Mounting and lifecycle

| Method | Purpose |
| --- | --- |
| `mount(target, scope, options?)` | Scans an element (selector or node), returns the context. |
| `createIsolatedContext()` | A new context linked to this one (shares services, owns listeners). |
| `create(def, locals?)` | Builds a controller (registered name or class) with dependencies injected. |
| `spawn(def, locals?)` | Builds a controller in its own context (`{ controller, bindings }` or a class). Returns the context. |
| `destroy()` | Removes every listener of this context and of its children, runs `$onDestroy`. Safe to call twice. |
| `detectElements(element, scope, controller, isRoot, skipSelfDirection)` | The scan used by `mount`. Directive authors call it for the children they create. |

## Reactivity

| Method | Purpose |
| --- | --- |
| `watch(path, scope, callback)` | `callback(newValue, oldValue)` when the value at the path changes. Returns a function that stops the watch. |
| `notify(path, scope)` | Tells the listeners that `path` changed (after an in-place change the framework cannot see). |
| `notifyResolved(parent, key, force?)` | Low-level: notify the listeners of `parent[key]`. |
| `updateModel(path, value, scope)` | Writes a value by path; listeners are notified by the setter. |
| `resolvePropReference(path, scope)` | `{ parent, key }` of a path (`{ parent: undefined }` when it cannot be resolved). |
| `createScopeLife(scope)` | Returns a function that removes everything subscribed with `scope` (or a child scope). |
| `getWatchCount()` | Number of live watches in this context and its child contexts. |

## Interpolation and attributes

| Method | Purpose |
| --- | --- |
| `interpolate(template, scope)` | Final text of a template with `{{ }}`. |
| `watchTemplate(template, scope, render)` | Calls `render` when any path used in the template changes. |
| `bindAttributes(element, scope)` | Binds the `{{ }}` of the attributes of an element. |

## Events

| Method | Purpose |
| --- | --- |
| `on(name, callback)` | Subscribes; returns a function that unsubscribes. |
| `broadcast(name, ...args)` | Calls the listeners of this context. A throwing listener is logged. |
| `clearListeners(name?)` | Removes the listeners of one event, or all of them. |

## Reaching a registered service

There is no public getter. Inside a service, directive or controller, ask for it by name (dependency injection). From outside, the registry is `app._services.<name>`, for example `app._services.dateService`.

## `mount` options

```js
app.mount('#app', scope, { controller, context })
```

`controller` is handed to the directives; `context` is a context created earlier with `createIsolatedContext()`.

## Package exports

```js
import { NitroApp, createApp, ExpressionService, GlobalService, DateService, HtmlSanitizer } from 'nitro-framework'
```

Browser bundles: `dist/nitro-framework.esm.js` (readable), `dist/nitro-framework.esm.min.js` (ES module), `dist/nitro-framework.iife.min.js` (classic script, global `NitroFramework`). See [Build and distribution](../guides/distribution.md).

## Related

[App and lifecycle](../concepts/app-and-lifecycle.md), [Reactivity](../concepts/reactivity.md)
