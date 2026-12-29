# NitroApp API

`createApp()` (from `nitro-framework/core` or `nitro-framework/full`) returns a `NitroApp`. A **context** (returned by `mount`, `spawn` and `createIsolatedContext`) has the same methods; methods that touch listeners act on that context only.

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

## Exact behavior (for directive and component authors)

- **`watch(path, scope, cb)`** takes a property **path**, not an expression (`'a + 1'` never fires). `cb(newValue, oldValue)` is called only when the value **changes**, never at registration. It also fires when a part of the path is replaced (`scope.user = {...}` fires a watch on `user.name`) and when a path that did not exist appears. For an array it fires on `push`, `splice`, ... and on replacing the array.
- **`notify(path, scope)`** calls the listeners even if the value is the same (use it after an in-place change the framework cannot see, such as `items[0] = x`).
- **`updateModel(path, value, scope)`** assigns by path; the listeners of that path run. If a part of the path is missing it does nothing (it does not create objects).
- **`resolvePropReference(path, scope)`** returns `{ parent, key }`; when the path cannot be resolved there is no `parent`.
- **`watchTemplate(text, scope, render)`** returns nothing: its listeners are released with the scope's life or the context.
- **`createScopeLife(scope)`** marks `scope`; every `watch`/`{{ }}` made with `scope` or a child scope (`Object.create(scope)`) is released when you call the returned function. A life created inside another life is released with its parent. Watches made with a scope that has no life are released when the context is destroyed.
- **`detectElements(element, scope, controller, isRoot, skipSelfDirection)`**: `isRoot` defaults to `true`; pass `false` for content you create (an element with `nt-controller` is skipped when `isRoot` is `false`). `skipSelfDirection` is the name of one attribute to ignore on that element (used by terminal directives that re-compile their own element).
- A directive has **no destroy hook**; use a component's `$onDestroy` for anything outside the element.

## Reaching a registered service

There is no public getter. Inside a service, directive or controller, ask for it by name (dependency injection). From outside, the registry is `app._services.<name>`, for example `app._services.dateService`.

## `mount` options

```js
app.mount('#app', scope, { controller, context })
```

`controller` is handed to the directives; `context` is a context created earlier with `createIsolatedContext()`.

## Package exports

| Import | Names |
| --- | --- |
| `nitro-framework` | nothing: there is no default import, importing it throws an error that lists the entries |
| `nitro-framework/core` | `createApp` (engine only), `NitroApp`, `ExpressionService` |
| `nitro-framework/full` | `createApp` (everything), `NitroApp`, `ExpressionService`, `DateService`, `HtmlSanitizer` |
| `nitro-framework/basic` | default `install(app)`; `BindText`, `BindLink`, `BindClass`, `BindIf`, `BindFor`, `BindModel`, `BindClick`, `BindChange` |
| `nitro-framework/display` | default `install(app)`; `BindStyle`, `BindShow`, `BindHide` |
| `nitro-framework/form` | default `install(app)`; `BindDisabled`, `BindReadonly`, `BindMaxLength` |
| `nitro-framework/date` | default `install(app)`; `DateService`, `BindDate` |
| `nitro-framework/html` | default `install(app)`; `HtmlSanitizer`, `BindHtml` |
| `nitro-framework/compile` | default `install(app)`; `BindCompile` |

Browser files for every entry are in `dist/`. See [Modules](../guides/modules.md) and [Build and distribution](../guides/distribution.md).

## Related

[App and lifecycle](../concepts/app-and-lifecycle.md), [Reactivity](../concepts/reactivity.md)
