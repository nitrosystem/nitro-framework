# nt-click

Calls a function from the scope when the element is clicked.

## Setup

`nt-click` is in the `basic` module. Import it and install it with `use`, otherwise the attribute does nothing:

```js
import { createApp } from 'nitro-framework/core'
import basic from 'nitro-framework/basic'

const app = createApp().use(basic)
app.mount('#app', scope)
```

Without a bundler: load the full bundle (`dist/nitro-framework-full.iife.min.js`, then `NitroFramework.createApp()`) or the ES module files `dist/core.esm.min.js` and `dist/basic.esm.min.js` ([Modules](../guides/modules.md#browser-files-dist)).

## Syntax

```html
<button nt-click="save()">Save</button>
<button nt-click="add(2)">+2</button>
<button nt-click="cart.remove(row.Id, 'now')">Remove</button>
```

`path(arg1, arg2, ...)`

## Behavior

- The function is looked up on the **scope** by path (`save`, `cart.remove`). It is called with the object that **owns** the property as `this` (`cart` for `cart.remove`; your scope object for `save`). For class instances see [`this` in handlers](../concepts/components.md#this-in-handlers).
- An argument that is a literal (a quoted string, a number, `true`/`false`/`null`, a simple JSON object) is passed as it is. Anything else (`row.Id`, `a + b`) is evaluated against the scope when the click happens. Arguments are split on top-level commas only, so `'a, b'` is one argument.
- The DOM element is always passed as the **last** argument.
- The click **event object is not passed**. `$event` does not exist.
- If the target is missing or is not a function, nothing happens and no error is thrown.
- The scope is any object, so handlers live on the data object you mount, or on a controller (see [Components](../concepts/components.md)) that you expose through the scope.

## Example

**Template**

```html
<button nt-click="add(2)">+2</button><p>{{ total }}</p>
```

**Scope**

```js
{ total: 0, add: function (n) { this.total += n } }
```

**Result**

```html
<button>+2</button><p>0</p>
```

**Change**

```js
host.querySelector('button').click()
```

**Result after change**

```html
<button>+2</button><p>2</p>
```

## Rules for AI assistants

- Write a call with parentheses: `nt-click="save()"`. A bare name (`nt-click="save"`) also resolves the function and calls it, but always show the parentheses.
- Do not pass `$event` and do not write inline statements (`nt-click="count = count + 1"`): assignments are not expressions. Put the logic in a function.
- If the handler needs the element, read the last argument.

## Related

[nt-change](nt-change.md), [Expressions](../reference/expressions.md)
