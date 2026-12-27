# nt-link

Sets the `href` of an element.

**Module:** `basic`, included in the default `nitro-framework` entry and in `nitro-framework/full`.

## Syntax

```html
<a nt-link="item.Url">Open</a>
<a nt-link="/orders?id={{ row.Id }}">Order</a>
<a nt-link="/page/5">Page</a>
```

Three forms are accepted:

1. An expression that gives a string (`item.Url`, `'/page/' + id`). The `href` follows the data.
2. A text with `{{ }}` (`/orders?id={{ row.Id }}`). The `href` is rendered again when a used value changes.
3. A ready-made address (`/page/5`). It is used as it is. (It is not an expression; the expression service would read it as a division.)

## Example

**Template**

```html
<a nt-link="item.Url">Open</a>
```

**Scope**

```js
{ item: { Url: '/docs/1' } }
```

**Result**

```html
<a href="/docs/1">Open</a>
```

**Template**

```html
<a nt-link="/orders?id={{ row.Id }}">Order</a>
```

**Scope**

```js
{ row: { Id: 9 } }
```

**Result**

```html
<a href="/orders?id=9">Order</a>
```

**Change**

```js
scope.row.Id = 10
```

**Result after change**

```html
<a href="/orders?id=10">Order</a>
```

## Rules for AI assistants

- A plain `href="/orders?id={{ row.Id }}"` also works (attribute interpolation). `nt-link` is only needed for form 1.

## Related

[Interpolation](../concepts/interpolation.md)
