# nt-readonly

Adds the `readonly` attribute to an input from a condition.

## Setup

`nt-readonly` is in the `form` module. Import it and install it with `use`, otherwise the attribute does nothing:

```js
import { createApp } from 'nitro-framework/core'
import form from 'nitro-framework/form'

const app = createApp().use(form)
app.mount('#app', scope)
```

Without a bundler: load the full bundle (`dist/nitro-framework-full.iife.min.js`, then `NitroFramework.createApp()`) or the ES module files `dist/core.esm.min.js` and `dist/form.esm.min.js` ([Modules](../guides/modules.md#browser-files-dist)).

## Syntax

```html
<input nt-model="name" nt-readonly="locked">
```

## Behavior

- Condition true: `readonly="readonly"` is set. Condition false: the attribute is removed.
- Unlike [nt-disabled](nt-disabled.md), it is applied immediately (no animation frame).

## Example

**Template**

```html
<input nt-readonly="locked">
```

**Scope**

```js
{ locked: true }
```

**Result**

```html
<input readonly="readonly">
```

**Change**

```js
scope.locked = false
```

**Result after change**

```html
<input>
```

## Related

[nt-disabled](nt-disabled.md), [nt-model](nt-model.md)
