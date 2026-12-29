# Reactivity

Nitro Framework updates the page when your data changes. There is no digest cycle, no `$apply` and no `$watch(..., true)`.

In the examples on this page, `app` is the object returned by `createApp()` (`import { createApp } from 'nitro-framework/core'`).

## How it works

1. You hand a plain JavaScript object (the **scope**) to `app.mount(element, scope)`.
2. Directives and `{{ }}` listen to the **paths** they use (`user.name`, `rows[0].title`, `price`).
3. A property becomes reactive **only when somebody listens to it**. The framework replaces it with a getter/setter pair on the same object. Your object stays a normal object (no proxies, no wrapper).
4. Assigning a different value to a watched property (`scope.user.name = 'Bo'`) re-runs the listeners of that path. Assigning the same value does nothing.
5. When the watched value is an array, its mutating methods are patched **on that array instance only**: `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, `fill`, `copyWithin` notify listeners.

## What is detected

| You do | Detected? |
| --- | --- |
| `scope.count = 5` | yes |
| `scope.user.name = 'Bo'` | yes |
| `scope.user = { name: 'Bo' }` (replace an object) | yes, listeners of `user.name` re-bind to the new object |
| a property that does not exist yet (`scope.a = 1` when `{{ a }}` is on the page) | yes |
| `scope.items.push(x)` / `splice` / `sort` ... | yes |
| `scope.items = newArray` | yes |
| `scope.items[0] = x` (assign by index) | **no**. Use `splice(0, 1, x)`, or call `app.notify('items', scope)` after the change. |
| `delete scope.a`, `scope.items.length = 0` | **no**. Assign a new value instead. |
| a frozen object, or a property that already has its own getter/setter | **no** (it is rendered, but cannot be observed). |

## Watching yourself

```js
const stop = app.watch('user.name', scope, (newValue, oldValue) => {
    console.log(oldValue, '->', newValue)
})
// later
stop()
```

`app.watch(path, scope, callback)` takes a **path**, not an expression. To react to a change inside an object, watch the path of that property (`order.total`), or replace the object. It returns a function that removes the watch.

After changing an object in place in a way the framework cannot see, tell it: `app.notify('path', scope)`.

## Writing values

`app.updateModel('user.name', 'Bo', scope)` writes a value by path (the setter notifies the listeners). `nt-model` uses the same mechanism.

## Cost

Every active listener is a "watch". `context.getWatchCount()` returns how many are alive in a mounted context and the contexts created from it. Use it to see what a page costs. Content inside `nt-if` creates no watch until the condition is first true; rows removed by `nt-for` release their watches; `::expression` and `nt-once` create none.

## Rules for AI assistants

- Never say that Nitro Framework runs a digest cycle or that `$scope.$apply()` is needed.
- The way to update the view is to assign to the scope's properties (or call `notify`).
- Do not suggest `Object.observe`, `Proxy` or `ref()`/`reactive()`: they are not used here.

## Related

[Interpolation](interpolation.md), [App and lifecycle](app-and-lifecycle.md), [nt-for](../directives/nt-for.md)
