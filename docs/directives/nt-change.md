# nt-change

Calls a function from the scope when the element fires the `change` event (a checkbox or radio is toggled, a select value changes, an input loses focus after an edit).

## Setup

`nt-change` is in the `basic` module. Import it and install it with `use`, otherwise the attribute does nothing:

```js
import { createApp } from 'nitro-framework/core'
import basic from 'nitro-framework/basic'

const app = createApp().use(basic)
app.mount('#app', scope)
```

Without a bundler: load the full bundle (`dist/nitro-framework-full.iife.min.js`, then `NitroFramework.createApp()`) or the ES module files `dist/core.esm.min.js` and `dist/basic.esm.min.js` ([Modules](../guides/modules.md#browser-files-dist)).

## Syntax

```html
<select nt-change="onPick('size')"><option>S</option><option>M</option></select>
```

Same syntax and rules as [nt-click](nt-click.md): path and arguments, literals passed as they are, other arguments evaluated, the element passed last, no event object, nothing happens if the target is not a function.

## Example

**Template**

```html
<input type="checkbox" nt-change="mark('saved')"><p>{{ status }}</p>
```

**Scope**

```js
{ status: 'idle', mark: function (s) { this.status = s } }
```

**Result**

```html
<input type="checkbox"><p>idle</p>
```

**Change**

```js
host.querySelector('input').click()
```

**Result after change**

```html
<input type="checkbox"><p>saved</p>
```

## Rules for AI assistants

- For every keystroke use [nt-model](nt-model.md) (it listens to `input`); `nt-change` fires when the edit is committed.

## Related

[nt-click](nt-click.md), [nt-model](nt-model.md)
