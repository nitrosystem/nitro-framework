# Extending the framework

The core knows nothing about your application. Everything specific to it is added from outside with `service`, `directive`, `filter`, `function`, `controller` and `use`. Register your parts **after** `createApp()` and **before** `mount()`.

## A function

```js
app.function('double', (n) => n * 2)
```

```html
<p>{{ double(qty) }}</p>
```

## A filter

```js
app.filter('upper', (value, args) => String(value).toUpperCase() + (args[0] ?? ''))
```

```html
<p>{{ name | upper:'!' }}</p>
```

## A service

```js
class OrderService {
    constructor(expressionService) {
        this.expressionService = expressionService
    }
    total(order) {
        return this.expressionService.evaluateExpression('qty * price', order)
    }
}
OrderService.$inject = ['expressionService']
app.service('orderService', OrderService)
```

Services are built immediately, in the order you register them. Other services and directives then receive it by name.

## A directive

A short example follows. For everything a directive can do (options, writing values, content creation, cleanup) see [Writing directives](writing-directives.md).

A directive is a **factory function**: it receives its dependencies and returns an object with `compile`.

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

```html
<span nt-title="user.name">hover</span>
```

The contract:

- `compile(attrs, element, scope, controller)` is called once per element. `attrs` is an object of the element's attributes (a `data-` prefix is removed from the names).
- `priority` (number, default `0`): higher runs first. `terminal: true`: the directive takes over the element and its children; the rest of the element is not compiled by the scan (this is how `nt-for` and `nt-if` work). A non-terminal `compile` that returns `false` stops the processing of that element.
- Listen with `app.watch(path, scope, callback)`; use `expressionService.extractPropertyPaths(expr)` to find the paths inside an expression. Watches made through `app` are released when the context is destroyed.
- To compile children you create (as `nt-for` does), call `app.detectElements(child, childScope, controller, false)` and release their listeners with `app.createScopeLife(childScope)`.
- Set `$inject` on every directive and service you write if your build renames identifiers.
- Name the directive with the `nt-` prefix only for framework-style directives; use your own prefix (`app-`) for application directives, so they cannot collide with future built-in names.

## A controller or component

See [Components](../concepts/components.md) and the recipe [Writing components](writing-components.md).

## A module (plugin)

A module bundles several registrations. The built-in modules (`basic`, `date`, `html`, ...) are written exactly like this ([Modules](modules.md)):

```js
const orders = {
    install(app, options) {
        app.service('orderService', OrderService)
        app.function('orderTotal', (o) => o.qty * o.price)
        app.directive('nt-title', BindTitle)
    },
}
app.use(orders, { currency: 'USD' })
```

`use(plugin, options)` accepts a function `(app, options)` or an object with `install(app, options)`.

## Another calendar

```js
app._services.dateService.registerCalendar('myCalendar', calendar)
```

See [DateService](../services/date-service.md) for the shape of a calendar.

## Rules for AI assistants

- Show the real registration API above. Do not invent `app.component()`, `app.filter` chains with `$filter`, `module.directive` or `link` functions.
- A directive's `compile` function is also its "link": there is no separate link phase.
