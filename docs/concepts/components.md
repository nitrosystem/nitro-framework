# Components

A component is a **controller class with its own context**: one instance per element, destroyed together with its parent. There is no template language for components; the host code decides what to do with the element.

In the examples on this page, `app` is the object returned by `createApp()` (`import { createApp } from 'nitro-framework/core'`).

## Register and create

```js
app.controller('Grid', GridController) // register a class by name (optional)
app.hasController('Grid')              // true
app.create('Grid', { element })        // build an instance with dependencies injected, no new context
```

`create(def, locals)` builds a controller (a registered name or a class). Each constructor parameter is injected by **name**: `app` is the app/context it is called on; a name found in `locals` comes from `locals`; any other name is a service (`expressionService`, `dateService`, ...).

## spawn: a controller in its own context

```js
class ChartController {
    constructor(app, expressionService) {
        this.app = app // the context created for this instance
    }
    $onInit() {
        this.title = 'Sales: ' + this.label // `label` is already set here
    }
    $onDestroy() {
        // release things that are not Nitro listeners (timers, third-party widgets)
    }
}

const view = app.spawn({ controller: ChartController, bindings: ['label'] }, { label: 'Q4' })

view.controller.label // 'Q4'
view.destroy()        // runs $onDestroy, removes every watch the component made
```

Rules:

- `def` is a class, or `{ controller, bindings }`.
- Every name in `bindings` is copied from `locals` onto the controller **before `$onInit`** (not inside the constructor). A name missing from `locals` throws: `spawn(): binding "x" was not provided.`
- `bindings` is an **array of names**, not the AngularJS `'<'`/`'@'` map: a binding is a one-time copy, not a live link. To keep two sides in sync, share an object or use `watch`.
- The hooks `$onInit()` and `$onDestroy()` are optional. They may be `async`; a rejected promise is logged.
- If the constructor or a binding fails, the context is destroyed and the error is rethrown; the controller never existed, so it gets no `$onDestroy`. If `$onInit` throws, the context is destroyed (`$onDestroy` runs) and the error is rethrown.
- The returned context is `view`: `view.controller` is the instance, `view.destroy()` releases everything. Destroying the parent context destroys it too.
- Inside the controller, `this.app` (injected as `app`) is the component's own context: `this.app.watch(...)` listeners die with the component.

## Using a component with the DOM

A component can mount directives on its own element and use itself as the scope:

```js
class CounterController {
    constructor(element) {
        this.element = element
        this.n = 0
        this.inc = this.inc.bind(this) // see "this in handlers" below
    }
    inc() {
        this.n++
    }
}

const view = app.spawn(CounterController, { element })
view.mount(element, view.controller) // <button nt-click="inc()">+</button> <b>{{ n }}</b>
```

### `this` in handlers

`nt-click`/`nt-change` call `path(args)` with `this` set to the **object that owns the property**. For a plain object this is the object itself. For an instance of a class, a method that lives on the class prototype is owned by the *prototype*, so `this` would be the prototype, not your instance. Make the method an own property of the instance (as `this.inc = this.inc.bind(this)` above, or an arrow function assigned in the constructor) and `this` is correct.

## Rules for AI assistants

- Do not describe `.component()`, `templateUrl`, `$ctrl`, `require` or `transclude`: they do not exist.
- Controllers are plain classes. Handlers used by `nt-click` must be reachable from the **scope**, so the usual pattern is to mount with the controller as the scope, with its handlers bound as own properties.

## Related

[App and lifecycle](app-and-lifecycle.md), [Dependency injection](dependency-injection.md)
