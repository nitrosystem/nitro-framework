# Troubleshooting

Find the symptom, read the cause, apply the fix. Most problems are one of the first three.

## A directive does nothing

The attribute stays in the HTML and nothing happens.

**Cause:** the directive's [module](modules.md) is not installed. `createApp()` from `nitro-framework/core` has **no** directive: you install `basic` (`nt-text`, `nt-link`, `nt-class`, `nt-if`, `nt-for`, `nt-model`, `nt-click`, `nt-change`) and every other module yourself.

**Fix:** import the module and `use` it.

```js
import { createApp } from 'nitro-framework/core'
import basic from 'nitro-framework/basic'
import display from 'nitro-framework/display'

const app = createApp().use(basic).use(display)
```

| If this does nothing | Add |
| --- | --- |
| `nt-text`, `nt-link`, `nt-class`, `nt-if`, `nt-for`, `nt-model`, `nt-click`, `nt-change` | `nitro-framework/basic` |
| `nt-style`, `nt-show`, `nt-hide` | `nitro-framework/display` |
| `nt-disabled`, `nt-readonly`, `nt-maxlength` | `nitro-framework/form` |
| `nt-date`, `date()` | `nitro-framework/date` |
| `nt-html` | `nitro-framework/html` |
| `nt-compile` | `nitro-framework/compile` |

Or import everything: `import { createApp } from 'nitro-framework/full'`. Spelling counts too: the name must be exactly `nt-...` in lower case, and there is no `nt-else`, `nt-switch` or `nt-src`.

## `{{ }}` is shown as text on the page

**Causes:**

- The text is **outside** the element you gave to `mount`. Only that element and its children are scanned.
- `mount` did not run: the script is before the element in the page, or an earlier error stopped the script (look at the browser console).
- The element is below an element with the attribute `nt-controller`, which a parent's scan skips.

**Fix:** mount an element that contains the text, and put the script after it (at the end of `<body>`).

## `mount(): element "#app" was not found.`

**Cause:** no element matches the selector when `mount` runs, usually because the script runs before the element exists, or the id is misspelled.

**Fix:** put the script after the element, or run `mount` inside `document.addEventListener('DOMContentLoaded', ...)`.

## `Failed to resolve module specifier "nitro-framework"`

**Cause:** a browser cannot import a bare package name without a bundler or an import map. (Also: the package has no default import; the names are `nitro-framework/core`, `nitro-framework/basic`, ...)

**Fix:** load the framework by URL or as a classic script ([Getting started](../getting-started.md)), or use a bundler.

## The page does not update

You changed the data and the page stayed the same.

- `items[0] = x`, `delete obj.key` and `items.length = 0` are **not detected**. Use `items.splice(0, 1, x)`, assign a new array or object, or call `app.notify('items', scope)` afterwards ([Reactivity](../concepts/reactivity.md)).
- You changed a copy, not the object you passed to `mount`. The page follows **that** object.
- The value is used inside an expression the framework cannot read as a path (`items.filter(...)` is not supported at all; see [Expressions](../reference/expressions.md)).

## `nt-click` does nothing, or `this` is wrong

- The function must exist on the scope (`scope.save`), spelled exactly as in the attribute.
- There is no `$event`: the clicked element is the last argument ([nt-click](../directives/nt-click.md)).
- For an instance of a class, a method on the class prototype gets the prototype as `this`. Bind it in the constructor: `this.save = this.save.bind(this)` ([Components](../concepts/components.md#this-in-handlers)).

## `nt-class` does nothing

Class names need **single quotes**: `nt-class="{'active': isOn}"`. `{active: isOn}` and `"active"` are not understood ([nt-class](../directives/nt-class.md)).

## `Cannot read properties of undefined` in my own directive, service or component

**Cause:** dependency injection read the wrong parameter names. A bundler renamed `app` to `app2` (this happens when the bundle also has a top-level variable called `app`), so the framework found no service with that name and passed `undefined`.

**Fix:** declare the names on every class or function that has injected parameters ([Dependency injection](../concepts/dependency-injection.md)):

```js
MyService.$inject = ['app', 'expressionService']
```

## `{{ name | upper }}` shows the value unchanged and a warning appears

**Cause:** there are **no built-in filters**. A filter must be registered first (`app.filter('upper', ...)`), or compute the value in the data ([Extending](extending.md)).

## `nt-model` on a number field gives a string

`element.value` is always text. Convert it yourself: `Number(scope.qty)` ([nt-model](../directives/nt-model.md)).

## `function "double" must be a function.`

`app.function(name, fn)` was called with something that is not a function. The same goes for `app.filter`.

## Two engines on one page

Each file that contains the engine (`nitro-framework-full`, `core`) has its own copy. Do not load both on a page; use `core` plus modules, or the full file ([Modules](modules.md)).

## Still stuck?

Check the exact text of the error in the browser console, then search these docs for it. For a directive, open its page (`docs/directives/<name>.md`): each one lists its setup, options and the mistakes people make.
