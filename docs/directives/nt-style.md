# nt-style

Sets inline CSS properties from expressions.

## Setup

`nt-style` is in the `display` module. Import it and install it with `use`, otherwise the attribute does nothing:

```js
import { createApp } from 'nitro-framework/core'
import display from 'nitro-framework/display'

const app = createApp().use(display)
app.mount('#app', scope)
```

Without a bundler: load the full bundle (`dist/nitro-framework-full.iife.min.js`, then `NitroFramework.createApp()`) or the ES module files `dist/core.esm.min.js` and `dist/display.esm.min.js` ([Modules](../guides/modules.md#browser-files-dist)).

## Syntax

```html
<div nt-style="{'width': w + 'px', opacity: isOn ? 1 : 0.5}"></div>
```

Each item is `name: expression`.

- `name` is a CSS property in kebab-case (`'background-color'`) or camelCase (`backgroundColor`), quoted or not, or a custom property (`'--gap'`).
- The value is any expression. `null`, `undefined`, `false` and `''` **remove** that property.
- Numbers get no automatic unit: write `w + 'px'`.
- A value written as `::expression` is evaluated only the first time.
- The outer `{ }` are optional.

## Limits

- Do not combine `nt-style` with `style="{{ ... }}"` on the same element: the interpolation rewrites the whole `style` attribute.
- An item the directive cannot read is skipped with a console warning.

## Example

**Template**

```html
<div nt-style="{'width': w + 'px', opacity: isOn ? 1 : 0.5}"></div>
```

**Scope**

```js
{ w: 50, isOn: false }
```

**Result**

```html
<div style="width: 50px; opacity: 0.5;"></div>
```

**Change**

```js
scope.isOn = true
```

**Result after change**

```html
<div style="width: 50px; opacity: 1;"></div>
```

## Rules for AI assistants

- Quote kebab-case names (`'font-size'`); an unquoted `font-size` is also accepted by the reader but quoting is clearer.
- Do not add units automatically in your answer; show `w + 'px'`.

## Related

[nt-class](nt-class.md), [nt-show](nt-show.md)
