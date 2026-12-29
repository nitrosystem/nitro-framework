# ExpressionService

Parses and evaluates [expressions](../reference/expressions.md). Registered as `expressionService`. Directives use it for every value; you use it to evaluate an expression text against your own data.

In the examples on this page, `app` is the object returned by `createApp()` (`import { createApp } from 'nitro-framework/core'`).

## Methods

| Method | Returns |
| --- | --- |
| `evaluateExpression(expr, data)` | The value of the expression (filters applied). A non-string or empty `expr` is returned as it is (`''`, `null`, `5`); a whitespace-only text gives `undefined`; a failure gives `undefined` (see Behavior). |
| `evaluateCondition(expr, data)` | `true`/`false`. An empty or missing `expr` gives `false`; an error gives `false`. |
| `extractPropertyPaths(expr)` | The property paths the expression reads (`'a + b.c'` gives `['a', 'b.c']`), without function names, filter names, constants or string contents. Used to decide what to listen to. A one-time `::expr` gives `[]`. |
| `isOneTime(expr)` | `true` when the text starts with `::`. |

```js
const es = app._services.expressionService
es.evaluateExpression("qty * price", { qty: 2, price: 5 }) // 10
es.evaluateCondition('age >= 18 && !banned', { age: 20 })    // true
es.extractPropertyPaths('user.name + suffix')                // ['user.name', 'suffix']
```

## Using it in your own directive or component

Evaluate an expression text, and run again when the data it reads changes (this is what every built-in directive does):

```js
const render = () => {
    target.textContent = expressionService.evaluateExpression(expr, scope)
}
render()
;(expressionService.extractPropertyPaths(expr) ?? []).forEach((path) => app.watch(path, scope, render))
```

- Ask for it by name: `constructor(app, expressionService)` plus `Class.$inject = ['app', 'expressionService']`.
- `app.watch` takes a **path**. `extractPropertyPaths` turns an expression such as `a + b.c` into the paths `['a', 'b.c']`, so you can watch each of them.
- `evaluateCondition` is for yes/no values (`'age < 18'`); an empty or missing text and any error give `false`.
- A one-time expression (`'::x'`) has no paths, so nothing is watched.

Complete examples: [Writing directives](../guides/writing-directives.md), [Writing components](../guides/writing-components.md).

## Registries

```js
es.functions.double = (n) => n * 2 // same as app.function('double', ...)
es.filters.upper = (value, args) => String(value).toUpperCase() // same as app.filter('upper', ...)
```

Only functions and filters that you register are callable. Names such as `constructor` or `toString` are never callable. Nothing is registered by default; the `date` module registers one function, `date` (by the DateService).

## Behavior

- The parsed form of each expression is cached (500 expressions by default), so repeated evaluation is cheap.
- An error while evaluating logs one warning per distinct message and returns `undefined` (`false` for conditions).
- Options of the class (`new ExpressionService(options)`): `allowLegacyKeywords` (default `true`: `and`/`or` work as `&&`/`||`), `throwOnError` (default `false`: rethrow instead of logging), `cacheSize` (default `500`, `0` disables the cache).

## Related

[Expressions](../reference/expressions.md), [Extending](../guides/extending.md)
