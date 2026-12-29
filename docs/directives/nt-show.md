# nt-show

Shows the element when the condition is true and hides it (`display: none`) when it is false. The element stays in the page.

## Setup

`nt-show` is in the `display` module. Import it and install it with `use`, otherwise the attribute does nothing:

```js
import { createApp } from 'nitro-framework/core'
import display from 'nitro-framework/display'

const app = createApp().use(display)
app.mount('#app', scope)
```

Without a bundler: load the full bundle (`dist/nitro-framework-full.iife.min.js`, then `NitroFramework.createApp()`) or the ES module files `dist/core.esm.min.js` and `dist/display.esm.min.js` ([Modules](../guides/modules.md#browser-files-dist)).

## Syntax

```html
<p nt-show="open">Hello</p>
```

## Behavior

- Sets `style.display` to `''` (shown) or `'none'` (hidden) and writes the result into the attribute `nt-show-val="true|false"`.
- When an element that was not visible becomes visible, the context broadcasts the event `onElementDisplayChange` with `{ element, value }`. Listen with `app.on('onElementDisplayChange', callback)`.
- Content inside a hidden element is still compiled and kept up to date. If a block is expensive and often hidden, use [nt-if](nt-if.md), which does not create the content until it is needed.

## Example

**Template**

```html
<p nt-show="open">Hello</p>
```

**Scope**

```js
{ open: false }
```

**Result**

```html
<p style="display: none;">Hello</p>
```

**Change**

```js
scope.open = true
```

**Result after change**

```html
<p style="">Hello</p>
```

## Related

[nt-hide](nt-hide.md), [nt-if](nt-if.md)
