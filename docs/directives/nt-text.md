# nt-text

Sets the text of an element from an expression. The text is inserted as plain text (never as HTML) and is updated when the data changes.

## Setup

`nt-text` is in the `basic` module. Import it and install it with `use`, otherwise the attribute does nothing:

```js
import { createApp } from 'nitro-framework/core'
import basic from 'nitro-framework/basic'

const app = createApp().use(basic)
app.mount('#app', scope)
```

Without a bundler: load the full bundle (`dist/nitro-framework-full.iife.min.js`, then `NitroFramework.createApp()`) or the ES module files `dist/core.esm.min.js` and `dist/basic.esm.min.js` ([Modules](../guides/modules.md#browser-files-dist)).

## Syntax

```html
<p nt-text="user.name"></p>
<p nt-text="price * qty"></p>
```

The value is any [expression](../reference/expressions.md). A string is shown as it is; any other value that is not `null`/`undefined` is shown as JSON (`JSON.stringify`).

## Options

| Attribute | Values | Default | Meaning |
| --- | --- | --- | --- |
| `listen` | `false` | listening on | `listen="false"`: evaluate once, do not watch the data. |
| `literal` | `true` | off | When the expression gives `null`/`undefined`, show the expression text itself instead of leaving the element unchanged. |

Without `literal="true"`, an expression that gives `null` or `undefined` leaves the element's current content untouched (it does not clear it).

## Example

**Template**

```html
<p nt-text="user.name"></p>
<p nt-text="price * qty"></p>
```

**Scope**

```js
{ user: { name: 'Ana' }, price: 4, qty: 3 }
```

**Result**

```html
<p>Ana</p><p>12</p>
```

**Change**

```js
scope.user.name = 'Bo'
```

**Result after change**

```html
<p>Bo</p><p>12</p>
```

## Rules for AI assistants

- For text inside an element, `{{ user.name }}` does the same job; use `nt-text` when the element must contain only that value.
- `nt-text` never renders HTML. To render HTML use [nt-html](nt-html.md).
- Do not use filters (`| uppercase`): the framework has no built-in filters.

## Related

[nt-html](nt-html.md), [Interpolation](../concepts/interpolation.md), [Expressions](../reference/expressions.md)
