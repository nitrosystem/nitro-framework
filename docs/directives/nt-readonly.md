# nt-readonly

Adds the `readonly` attribute to an input from a condition.

**Module:** `nitro-framework/form` (add it with `createApp().use(form)`; also included in `nitro-framework/full`).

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
