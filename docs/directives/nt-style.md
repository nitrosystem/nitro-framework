# nt-style

Sets inline CSS properties from expressions.

**Module:** `nitro-framework/display` (add it with `createApp().use(display)`; also included in `nitro-framework/full`).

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
