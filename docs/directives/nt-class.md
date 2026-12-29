# nt-class

Adds or removes CSS classes depending on conditions.

## Setup

`nt-class` is in the `basic` module. Import it and install it with `use`, otherwise the attribute does nothing:

```js
import { createApp } from 'nitro-framework/core'
import basic from 'nitro-framework/basic'

const app = createApp().use(basic)
app.mount('#app', scope)
```

Without a bundler: load the full bundle (`dist/nitro-framework-full.iife.min.js`, then `NitroFramework.createApp()`) or the ES module files `dist/core.esm.min.js` and `dist/basic.esm.min.js` ([Modules](../guides/modules.md#browser-files-dist)).

## Syntax

```html
<div nt-class="{'active': isOn, 'text-danger fw-bold': hasError}"></div>
```

An object-like text. Each item is `'class names': condition`:

- the class names are **in single quotes**; several classes can share one item, separated by spaces;
- the condition is an [expression](../reference/expressions.md) evaluated as true/false;
- a condition written as `::condition` is evaluated only the first time (one-time binding).

Classes written in the normal `class` attribute stay; `nt-class` only adds and removes its own.

## Limits

- Only single-quoted class names are read. `{active: isOn}` and `{"active": isOn}` are **not** understood.
- A condition cannot contain a comma or a `}` character. This means a function call with two or more arguments (`f(a, b)`) cannot be used as a condition; compute it in the data instead.
- Array and string forms (`nt-class="['a','b']"`) do not exist.

## Example

**Template**

```html
<div nt-class="{'active': isOn, 'text-danger fw-bold': hasError}"></div>
```

**Scope**

```js
{ isOn: true, hasError: false }
```

**Result**

```html
<div class="active"></div>
```

**Change**

```js
scope.hasError = true
```

**Result after change**

```html
<div class="active text-danger fw-bold"></div>
```

## Rules for AI assistants

- Write class names in single quotes. This is the most common mistake.
- For a class that is built from data, use attribute interpolation instead: `class="btn {{ kind }}"`.

## Related

[nt-style](nt-style.md), [Interpolation](../concepts/interpolation.md)
