# nt-model

Two-way binding between a form control and a property of the scope.

## Setup

`nt-model` is in the `basic` module. Import it and install it with `use`, otherwise the attribute does nothing:

```js
import { createApp } from 'nitro-framework/core'
import basic from 'nitro-framework/basic'

const app = createApp().use(basic)
app.mount('#app', scope)
```

Without a bundler: load the full bundle (`dist/nitro-framework-full.iife.min.js`, then `NitroFramework.createApp()`) or the ES module files `dist/core.esm.min.js` and `dist/basic.esm.min.js` ([Modules](../guides/modules.md#browser-files-dist)).

## Syntax

```html
<input nt-model="user.name">
<input type="checkbox" nt-model="user.active">
<input type="radio" name="size" value="s" nt-model="size">
<select nt-model="country"><option value="us">US</option><option value="de">DE</option></select>
<textarea nt-model="note"></textarea>
```

The expression must be a **writable path** (`user.name`, `rows[0].title`), not a calculation.

## Behavior

| Control | Model value | Written when |
| --- | --- | --- |
| text, number, password, `textarea`, other | **string** (`element.value`) | the `input` event |
| `checkbox` | **boolean** | the `change` event |
| `radio` | the radio's `value` (string); only the selected radio writes | the `change` event |
| `select` | string (`element.value`) | the `change` event |

- The control shows the model value when the page is rendered and whenever the model changes.
- `type="number"` gives a **string** (like any `element.value`); convert it yourself (`Number(scope.qty)`).
- The value is written only if it really changed, and the model's setter notifies everybody who listens.
- There are no modifiers (`.number`, `.trim`, debounce) and no `$dirty`/`$valid` form state.
- If any part of the path is missing (`user` is undefined) the control does not write.

## Example

**Template**

```html
<input nt-model="user.name"><p>{{ user.name }}</p>
```

**Scope**

```js
{ user: { name: 'Ana' } }
```

**Result**

```html
<input><p>Ana</p>
```

**Change**

```js
const input = host.querySelector('input')
input.value = 'Bo'
input.dispatchEvent(new Event('input'))
```

**Result after change**

```html
<input><p>Bo</p>
```

**Template**

```html
<input type="checkbox" nt-model="done"><p>{{ done }}</p>
```

**Scope**

```js
{ done: false }
```

**Result**

```html
<input type="checkbox"><p>false</p>
```

**Change**

```js
host.querySelector('input').click()
```

**Result after change**

```html
<input type="checkbox"><p>true</p>
```

## Rules for AI assistants

- Initialise the property in the scope object before mounting (`{ user: { name: '' } }`).
- Do not write `nt-model="a + b"` or `nt-model="fn()"`.
- Combine with [nt-maxlength](nt-maxlength.md) for length limits; it fires `input` so the model stays in sync.

## Related

[nt-change](nt-change.md), [Reactivity](../concepts/reactivity.md)
