# nt-hide

The opposite of [nt-show](nt-show.md): hides the element (`display: none`) when the condition is true.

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
