# nt-disabled

Sets the `disabled` property of an element from a condition.

**Module:** `nitro-framework/form` (add it with `createApp().use(form)`; also included in `nitro-framework/full`).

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
