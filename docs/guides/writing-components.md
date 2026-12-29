# Writing components

A component is a **controller class with its own context**: one instance per use, destroyed together with its parent ([Components](../concepts/components.md) explains the mechanism). This page is the recipe: how to build one, use the services, and clean up.

In every example, `app` is what `createApp()` returns (the examples work with any entry):

```js
import { createApp } from 'nitro-framework/core'

const app = createApp()
```

## The shape

```js
class MyController {
    constructor(app, expressionService, element) {}  // injected by name: services, `app`, and anything in `locals`
    $onInit() {}                                      // optional: `bindings` are already copied onto `this`
    $onDestroy() {}                                   // optional: release what is not a Nitro watch
}
MyController.$inject = ['app', 'expressionService', 'element']

const view = app.spawn({ controller: MyController, bindings: ['rules'] }, { element, rules })
// view.controller is the instance; view.destroy() releases everything
```

- **`app` inside the constructor is the component's own context.** Watches made with it (`this.app.watch(...)`) are released by `view.destroy()`.
- `bindings` is an array of names copied **once** from `locals` onto the instance before `$onInit` (a missing name throws). It is not a live link: share an object (or pass a function) to stay in sync.
- Everything in `locals` can also be injected into the constructor by name (`element` above).

## Example 1: use the ExpressionService inside a component

A component that shows the messages of rules whose condition is true. Each rule is an expression text, so the component evaluates it with `expressionService` and re-evaluates it when the data it reads changes.

```js
class RuleListController {
    constructor(app, expressionService, element) {
        this.app = app
        this.expressionService = expressionService
        this.element = element
        this.render = this.render.bind(this)
    }

    $onInit() {
        this.render()
        for (const rule of this.rules)
            for (const path of this.expressionService.extractPropertyPaths(rule.when))
                this.app.watch(path, this.data, this.render) // released by view.destroy()
    }

    render() {
        const failed = this.rules.filter((rule) => this.expressionService.evaluateCondition(rule.when, this.data))

        this.element.innerHTML = ''
        for (const rule of failed) {
            const item = document.createElement('li')
            item.textContent = rule.message
            this.element.appendChild(item)
        }
    }
}
RuleListController.$inject = ['app', 'expressionService', 'element']

const data = { age: 15, name: '' }
const rules = [
    { when: 'age < 18', message: 'Must be an adult' },
    { when: '!name', message: 'Name is required' },
]

const view = app.spawn({ controller: RuleListController, bindings: ['rules', 'data'] }, { element: list, rules, data })

data.age = 20 // the list now shows only "Name is required"
view.destroy() // stops listening; the list is left as it is
```

## Example 2: release what is not a Nitro watch

Timers, `window`/`document` listeners and observers are **not** released by the framework. Release them in `$onDestroy`:

```js
class SizeController {
    constructor(element) {
        this.element = element
        this.onResize = this.onResize.bind(this)
    }
    $onInit() {
        window.addEventListener('resize', this.onResize)
        this.onResize()
    }
    onResize() {
        this.width = this.element.clientWidth
    }
    $onDestroy() {
        window.removeEventListener('resize', this.onResize)
    }
}
SizeController.$inject = ['element']
```

## Example 3: children and callbacks

A component can spawn children from its own context; destroying the parent destroys them first. To send something **up**, pass a function in `locals` and list it in `bindings`:

```js
class ParentController {
    constructor(app) {
        this.app = app
    }
    $onInit() {
        this.picked = null
        this.child = this.app.spawn({ controller: ChildController, bindings: ['onPick'] }, { onPick: (value) => (this.picked = value) })
    }
}
ParentController.$inject = ['app']

class ChildController {
    pick(value) {
        this.onPick(value)
    }
}
```

## Using a component with the DOM

Mount the controller on an element, with the controller as the scope, so `nt-*` directives in its markup can read its properties and call its methods:

```js
const view = app.spawn(CounterController, { element })
view.mount(element, view.controller)
```

`nt-click`/`nt-change` call a method with `this` set to the object that owns it, so bind the methods you use from the template: `this.inc = this.inc.bind(this)` in the constructor ([`this` in handlers](../concepts/components.md#this-in-handlers)).

## Events inside a context

```js
const off = this.app.on('saved', (id) => {})   // listeners belong to the component's context
this.app.broadcast('saved', 7)
```

They are removed with the context.

## Rules for AI assistants

- Use `app.spawn`, `bindings` (an array of names), `$onInit` and `$onDestroy`. Do not describe `.component()`, `templateUrl`, `$ctrl`, `require`, `transclude`, `$onChanges` or two-way bindings: none exist.
- The constructor's `app` is the component's own context; use it for `watch`, `on` and `broadcast`.
- Always add `$inject` to a class that takes parameters.
- To use an expression text from data, use `expressionService.evaluateExpression` / `evaluateCondition` ([ExpressionService](../services/expression-service.md)).
