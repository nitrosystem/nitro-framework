# Security

Nitro Framework runs in the browser and works on HTML that already is in the page. These are the rules that keep it safe.

## Expressions are not code

Expressions are parsed by the framework; they are never passed to `eval` or `new Function`. They cannot call methods of your objects, assign values, or reach `constructor`, `prototype` or `__proto__`. Only functions that you register can be called.

## Text from data is safe by default

`{{ }}` and `nt-text` insert **text**. HTML in the value is shown as characters, not run.

## HTML from data is cleaned

`nt-html` passes the HTML through the [HtmlSanitizer](../services/html-sanitizer-service.md): scripts, event handlers, `style`, forms, frames, `svg`, `javascript:` URLs and every `nt-*` attribute are removed. The result is built from allowlists, not by deleting known bad things.

`trusted="true"` switches the cleaning off. Rules:

- Use it only for HTML written by the application's author. Never for text typed by a user or text from a store that users can edit.
- It must be written in the template. `trusted="{{ x }}"` is ignored, so data can never switch cleaning off.
- If no sanitizer is registered and `trusted="true"` is absent, `nt-html` throws instead of rendering.

## `nt-compile` is for trusted templates only

`nt-compile` inserts HTML **and runs the directives in it** (`nt-click`, `nt-html trusted`, ...). Never feed it text that a user can influence.

It lives in its own module (`nitro-framework/compile`) and is never installed unless you import it. A page that does not import it does not contain it, which is the simplest way to be sure it cannot be used. The same goes for `nt-html` and the sanitizer: they exist only if `nitro-framework/html` is imported (or `nitro-framework/full`).

## Attributes

`{{ }}` in attributes such as `href` and `src` is not filtered. A value like `javascript:...` coming from data into `href="{{ url }}"` would run when clicked. Validate URLs that come from users before putting them in the scope, or use `nt-html` for user-written links (the sanitizer checks the scheme).

## Content-Security-Policy

The framework does not use `eval`, `new Function` or inline event attributes, so it works with a strict CSP (`script-src 'self'`) when loaded as a file.

## Reporting

Report security problems privately to the maintainer ([nitrosystem](https://github.com/nitrosystem)) rather than in a public issue.
