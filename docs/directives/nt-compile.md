# nt-compile

Puts an HTML template from an expression into an element and then **runs the directives and `{{ }}` inside it**, using the current scope. Use it for templates that are stored as data (for example a template loaded from a server) and need data binding.

**Module:** `nitro-framework/compile` (add it with `createApp().use(compile)`; also included in `nitro-framework/full`). It is a separate module on purpose: the HTML is not cleaned.

## Syntax

```html
<div nt-compile="tpl"></div>
```

## Options

| Attribute | Values | Default | Meaning |
| --- | --- | --- | --- |
| `listen` | `false` | listening on | Compile once, do not watch the template expression. |

## Behavior

- Every time the expression changes, the element content is replaced and compiled again. The listeners of the old content are removed first, so nothing piles up.
- The new content gets its own child scope (`Object.create(scope)`), so it can read everything of the outer scope.
- A value of `null`/`undefined` gives an empty element.

## Security

**The HTML is not cleaned.** The directives inside it can run code (for example `nt-click`) and the HTML itself is inserted as it is. Use `nt-compile` only with templates written or reviewed by the application's author, never with text that a user can type.

## Example

**Template**

```html
<div nt-compile="tpl"></div>
```

**Scope**

```js
{ tpl: '<span nt-text="user.name"></span>', user: { name: 'Ana' } }
```

**Result**

```html
<div><span>Ana</span></div>
```

## Rules for AI assistants

- Prefer [nt-html](nt-html.md) for content from users. Suggest `nt-compile` only for trusted templates.
- It was named `nt-element` in early development; `nt-element` does not exist.

## Related

[nt-html](nt-html.md), [Security guide](../guides/security.md)
