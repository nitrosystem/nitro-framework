# nt-disabled

Sets the `disabled` property of an element from a condition.

## Setup

`nt-disabled` is in the `form` module. Import it and install it with `use`, otherwise the attribute does nothing:

```js
import { createApp } from 'nitro-framework/core'
import form from 'nitro-framework/form'

const app = createApp().use(form)
app.mount('#app', scope)
```

Without a bundler: load the full bundle (`dist/nitro-framework-full.iife.min.js`, then `NitroFramework.createApp()`) or the ES module files `dist/core.esm.min.js` and `dist/form.esm.min.js` ([Modules](../guides/modules.md#browser-files-dist)).

## Syntax

```html
<button nt-disabled="busy">Save</button>
```

## Behavior

- The property is set on the **next animation frame** (`requestAnimationFrame`, with a timer fallback), not immediately. In tests wait a moment before checking it.
- Works on anything that has a `disabled` property (`button`, `input`, `select`, `textarea`, `fieldset`).
- The condition follows the usual rules: an [expression](../reference/expressions.md) evaluated as true/false.

## Example

**Template**

```html
<button nt-disabled="busy">Save</button>
```

**Scope**

```js
{ busy: true }
```

**Result**

```html
<button disabled="">Save</button>
```

**Change**

```js
scope.busy = false
```

**Result after change**

```html
<button>Save</button>
```

## Related

[nt-readonly](nt-readonly.md)
