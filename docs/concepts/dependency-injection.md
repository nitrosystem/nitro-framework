# Dependency injection

Services, directives and controllers receive what they need **by parameter name**.

In the examples on this page, `app` is the object returned by `createApp()` (`import { createApp } from 'nitro-framework/core'`).

```js
class OrderService {
    constructor(expressionService, dateService) { /* ... */ }
}
app.service('orderService', OrderService)
```

## Rules

- `app.service(name, Class)` builds the instance **immediately** and stores it under `name`. The services it needs must be registered before it (`createApp()` registers `expressionService` first; the `date` and `html` modules register `dateService` and `htmlSanitizer` when you `use` them).
- A directive is a function that receives its dependencies and returns the directive object. It is called once for every element that uses it.
- The special name `app` is the app (or the context) that is doing the injecting.
- Parameter names are read from the function's source and cached. A parameter with a default value (`options = {}`) is read as a name too (and finds no service, so the default applies); give the function an explicit `$inject` when you want to be exact.

## `$inject` and minifiers

A minifier that renames identifiers breaks name-based injection. Declare the names explicitly and the parameter names no longer matter:

```js
OrderService.$inject = ['expressionService', 'dateService']
function BindFoo(app, expressionService) { /* ... */ }
BindFoo.$inject = ['app', 'expressionService']
```

Every built-in directive and service declares `$inject`, and the distributed bundles keep identifiers unminified for the same reason. **Your own** classes need `$inject` if your build renames identifiers. Write it **after** the class (`X.$inject = [...]`, works in every browser) or inside the class as `static $inject = [...]` (needs static class fields, ES2022; the framework's own source avoids it only to stay at ES2020).

## Locals

`app.create(Class, locals)` and `app.spawn(def, locals)` inject a name from `locals` before looking at services:

```js
app.create(GridController, { element, field }) // constructor(element, field, expressionService)
```

## Related

[Extending](../guides/extending.md), [Components](components.md)
