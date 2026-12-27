# nt-if

Keeps the element in the page only while the condition is true. When it is false the element is removed from the DOM (a comment marks its place).

**Module:** `basic`, included in the default `nitro-framework` entry and in `nitro-framework/full`.

## Syntax

```html
<p nt-if="user.isAdmin">Admin tools</p>
<p nt-if="::page.IsParent">Shown once, never re-checked</p>
```

## Behavior

- **Terminal, priority 90.** Everything else on the same element (other directives, `{{ }}` in attributes) and everything inside it is compiled **lazily**: the first time the condition becomes true, and only once. While the condition is false, nothing inside is bound and no listener exists.
- After the first compile the content stays reactive; hiding and showing again moves the same element in and out of the DOM.
- The attribute `nt-if-val="true|false"` shows the last result.
- `nt-for` has a higher priority (100), so `nt-for` and `nt-if` on the same element work as "for every row, show only if": the condition is evaluated per row.
- `::condition` evaluates once and does not watch the data.

## Example

**Template**

```html
<p nt-if="user.isAdmin">Admin tools</p>
```

**Scope**

```js
{ user: { isAdmin: false } }
```

**Result** (a comment marks the place; the element is not in the page)

```html
<!-- nt-if -->
```

**Change**

```js
scope.user.isAdmin = true
```

**Result after change**

```html
<p>Admin tools</p>
```

## Rules for AI assistants

- The condition is an [expression](../reference/expressions.md), not JavaScript: no assignments, no method calls (`list.includes(x)`), no object literals.
- There is no `nt-else`. Use two elements with opposite conditions.

## Related

[nt-show](nt-show.md), [nt-for](nt-for.md)
