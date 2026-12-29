# nt-maxlength

Limits the number of characters of a text `input` or `textarea`, with a limit that can come from data.

## Setup

`nt-maxlength` is in the `form` module. Import it and install it with `use`, otherwise the attribute does nothing:

```js
import { createApp } from 'nitro-framework/core'
import form from 'nitro-framework/form'

const app = createApp().use(form)
app.mount('#app', scope)
```

Without a bundler: load the full bundle (`dist/nitro-framework-full.iife.min.js`, then `NitroFramework.createApp()`) or the ES module files `dist/core.esm.min.js` and `dist/form.esm.min.js` ([Modules](../guides/modules.md#browser-files-dist)).

## Syntax

```html
<input nt-model="code" nt-maxlength="limit">
<textarea nt-maxlength="200"></textarea>
```

The expression gives a number. A value that is not a number or is negative becomes `0`.

## Behavior

- Works only on `input` and `textarea`; on other elements nothing happens.
- Sets the native `maxlength` attribute (on the next animation frame) and adds protection for typing, pasting and dropping text, cutting the part that does not fit. It also trims a value that is already too long when the limit changes.
- When it trims, it fires an `input` event so [nt-model](nt-model.md) updates the model.
- The limit is watched: changing the data changes the limit.

## Example

**Template**

```html
<input nt-maxlength="limit">
```

**Scope**

```js
{ limit: 5 }
```

**Result**

```html
<input maxlength="5">
```

**Change**

```js
scope.limit = 8
```

**Result after change**

```html
<input maxlength="8">
```

## Related

[nt-model](nt-model.md)
