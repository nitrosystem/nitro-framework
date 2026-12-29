# HtmlSanitizer

The default cleaner behind [nt-html](../directives/nt-html.md). It has no dependency.

**Module:** `nitro-framework/html`. `createApp().use(html)` registers `htmlSanitizer` and the directive `nt-html`. Also included in `nitro-framework/full`.

```js
const fragment = app._services.htmlSanitizer.sanitize('<b onclick="x()">Hi</b><script>alert(1)</script>')
// a DocumentFragment that contains only <b>Hi</b>
```

`sanitize(html)` returns a `DocumentFragment` that is safe to append to the page.

## How it works

1. The text is parsed in an inert `<template>`: no script runs and no image loads while parsing.
2. A **new** tree is built from the parsed one, creating only the tags and attributes that are on the allowlists. Everything else does not exist in the result.
3. The result is never converted back to a string, so it cannot be re-parsed into something different (mutation XSS).

## What stays

- **Tags**: `p div span br hr b strong i em u s del ins small mark sub sup abbr q cite kbd code pre blockquote h1-h6 ul ol li dl dt dd table caption colgroup col thead tbody tfoot tr th td a img figure figcaption`.
- **Attributes**: `class title lang dir` on every tag; `a`: `href target`; `img`: `src alt width height`; `ol`: `start type reversed`; `col`/`colgroup`: `span`; `td`/`th`: `colspan rowspan`.
- **URLs**: `href` may use `http`, `https`, `mailto`, `tel` or be relative. `src` may use `http`, `https` or be relative; an `img` may also use `data:image/png|gif|jpeg|webp;base64,...`. Control characters inside a URL are ignored first (`java\tscript:` is `javascript:`).
- A link with `target` always gets `rel="noopener noreferrer"`.

## What goes

- Removed **with their content**: `script style iframe frame frameset object embed applet noscript template svg math link meta base head title noembed noframes`, and anything outside the HTML namespace.
- Any other tag is removed but its text and allowed children stay (`<form>x</form>` gives `x`).
- Every attribute not listed above, including `on*`, `style`, `id`, `name`, `data-*` and every `nt-*`. (`id` and `name` are excluded on purpose: they can overwrite global variables, "DOM clobbering".)
- Comments. Nesting deeper than 100 levels.

## Replace or extend it

The contract is one method: `sanitize(html)` returns a `DocumentFragment`, or a string that is already safe.

```js
import { createApp } from 'nitro-framework/core'
import html, { HtmlSanitizer } from 'nitro-framework/html'

class MySanitizer extends HtmlSanitizer {
    constructor() {
        super()
        this.allowedTags.add('details')
        this.allowedTags.add('summary')
        this.allowedAttributes['*'].add('role')
    }
}
const app = createApp().use(html).service('htmlSanitizer', MySanitizer) // use(html) first, then replace the service
```

The lists are instance properties: `allowedTags` (a `Set`), `allowedAttributes` (an object: `'*'` and tag names, each a `Set`), `urlSchemes` (`{ href: [...], src: [...] }`) and `dropWithContent` (a `Set`). To use another library, register any class with a `sanitize(html)` method, for example one that calls DOMPurify.

## Related

[nt-html](../directives/nt-html.md), [Security guide](../guides/security.md)
