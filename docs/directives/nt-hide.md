# nt-hide

The opposite of [nt-show](nt-show.md): hides the element (`display: none`) when the condition is true.

## Setup

`nt-hide` is in the `display` module. Import it and install it with `use`, otherwise the attribute does nothing:

```js
import { createApp } from 'nitro-framework/core'
import display from 'nitro-framework/display'

const app = createApp().use(display)
app.mount('#app', scope)
```

Without a bundler: load the full bundle (`dist/nitro-framework-full.iife.min.js`, then `NitroFramework.createApp()`) or the ES module files `dist/core.esm.min.js` and `dist/display.esm.min.js` ([Modules](../guides/modules.md#browser-files-dist)).

## Syntax

```html
<p nt-hide="loading">Content</p>
```

## Behavior

- Sets `style.display` to `'none'` (condition true) or `''` and writes `nt-hide-val="true|false"`.
- When an element that was not visible becomes visible, the context broadcasts `onElementDisplayChange` with `{ element, value }` (same event as `nt-show`).

## Example

**Template**

```html
<p nt-hide="loading">Content</p>
```

**Scope**

```js
{ loading: true }
```

**Result**

```html
<p style="display: none;">Content</p>
```

**Change**

```js
scope.loading = false
```

**Result after change**

```html
<p style="">Content</p>
```

## Related

[nt-show](nt-show.md), [nt-if](nt-if.md)
