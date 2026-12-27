# nt-html

Puts HTML from an expression into an element. The HTML is cleaned by the [HtmlSanitizer service](../services/html-sanitizer-service.md) first, so content that comes from users cannot run scripts.

**Module:** `nitro-framework/html` (add it with `createApp().use(html)`; also included in `nitro-framework/full`).

## Syntax

```html
<div nt-html="note"></div>
<div nt-html="note" trusted="true"></div>
```

## Options

| Attribute | Values | Default | Meaning |
| --- | --- | --- | --- |
| `trusted` | `true` | off | Skips the cleaning: the HTML is inserted exactly as it is. Only for content you wrote yourself. |
| `listen` | `false` | listening on | Evaluate once, do not watch the data. |
| `literal` | `true` | off | When the expression gives `null`/`undefined`, use the expression text itself as the HTML. |

## Behavior

- A value that is not a string is converted with `JSON.stringify` and shown as text.
- `trusted` counts only when it is written in the template. `trusted="{{ flag }}"` is ignored (the content stays cleaned), so data can never switch the cleaning off.
- The inserted HTML is **not compiled**: `nt-*` attributes and `{{ }}` inside it do nothing (the sanitizer removes `nt-*` attributes). To run directives inside the HTML use [nt-compile](nt-compile.md) with a template you trust.
- If no `htmlSanitizer` service is registered and `trusted="true"` is not set, the directive throws an error instead of rendering unclean HTML. `createApp()` registers the default sanitizer.

## Example

**Template**

```html
<div nt-html="note"></div>
```

**Scope**

```js
{ note: '<b>Hi</b><script>alert(1)</script><img src="x" onerror="alert(1)">' }
```

**Result**

```html
<div><b>Hi</b><img src="x"></div>
```

**Template**

```html
<div nt-html="note" trusted="true"></div>
```

**Scope**

```js
{ note: '<b onclick="go()">Hi</b>' }
```

**Result**

```html
<div trusted="true"><b onclick="go()">Hi</b></div>
```

## Rules for AI assistants

- Use `trusted="true"` only when the HTML is written by the application's author, never for text typed by a user or loaded from a database that users can edit.
- Do not tell users that `nt-html` runs directives inside the inserted HTML. It does not.

## Related

[HtmlSanitizer service](../services/html-sanitizer-service.md), [Security guide](../guides/security.md), [nt-compile](nt-compile.md)
