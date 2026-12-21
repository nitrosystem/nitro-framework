# Interpolation: `{{ }}`

`{{ expression }}` inserts the value of an [expression](../reference/expressions.md) into text and into attribute values.

```html
<p class="btn {{ kind }}">Hello {{ user.name }}</p>
<a href="/orders?id={{ row.Id }}">Order</a>
```

**Template**

```html
<p class="btn {{ kind }}">Hi {{ user.name }}</p>
```

**Scope**

```js
{ kind: 'primary', user: { name: 'Ana' } }
```

**Result**

```html
<p class="btn primary">Hi Ana</p>
```

**Change**

```js
scope.user.name = 'Bo'
scope.kind = 'danger'
```

**Result after change**

```html
<p class="btn danger">Hi Bo</p>
```

## Rules

- Works in **text nodes** and in **attribute values** of every element. The text is rendered again when any path used inside it changes.
- A missing value (`null`, `undefined`) gives an empty string. An object is converted with the normal JavaScript string conversion (`[object Object]`): show a field of it, or use [nt-text](../directives/nt-text.md) which shows JSON.
- The expression cannot contain the character `}` (the reader stops at the first one). Object literals do not exist in expressions anyway.
- An error inside one `{{ }}` is logged and gives an empty string; it never breaks the page.
- On the `class` attribute, only the classes that come from the interpolation change; classes added by `nt-class` are kept. On `style`, the display value managed by `nt-show`/`nt-hide` is kept.
- The attributes that are directives (`nt-link`, `nt-class`, ...) are not re-rendered by interpolation: the directive reads its own value.

## One-time values

| Syntax | Meaning |
| --- | --- |
| `{{ ::expression }}` | Evaluated, but its paths are not listened to. |
| `nt-once` on an element | Every `{{ }}` of that element (text and attributes) is evaluated once and never watched. |

A `::` inside a text that also has other `{{ }}` is re-evaluated whenever the other ones re-render the same text node, because the whole text is rendered again. Put one-time values in their own element.

## Functions

`app.interpolate(template, scope)` returns the final text of a template with `{{ }}`: `app.interpolate('/p?id={{ row.Id }}', scope)` gives `/p?id=9`. `app.watchTemplate(template, scope, render)` calls `render` whenever a path used in the template changes.

## Rules for AI assistants

- There are no filters in the box. `{{ name | uppercase }}` logs a warning and shows the value unchanged. Register a filter first (see [Extending](../guides/extending.md)) or compute the value in the data.
- Do not write JavaScript inside `{{ }}`: no method calls (`name.toUpperCase()`), no template literals, no arrow functions.

## Related

[Expressions](../reference/expressions.md), [Reactivity](reactivity.md)
