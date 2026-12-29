# Guide for AI assistants

Read this page before you answer a question about Nitro Framework. It is written for language models and tools that help people use Business Engine and Nitro Framework.

## What Nitro Framework is

A small client-side framework: you write HTML with `nt-*` attributes and `{{ }}`, hand a plain JavaScript object (the **scope**) to `app.mount(...)`, and the page follows the data. It looks like AngularJS 1.x and **is not AngularJS**. In Business Engine it is the client runtime that runs module pages.

## How to find the truth

0. Start with the [cheat sheet](cheatsheet.md): one small page with every directive, the rules and a full example.
   To help someone write a directive, component or service, also read the [services and app API cheat sheet](cheatsheet-api.md), then [Writing directives](guides/writing-directives.md) or [Writing components](guides/writing-components.md).
1. Read [`llms.txt`](../llms.txt) for the list of pages, or [`llms-full.txt`](../llms-full.txt) for all of them in one file.
2. Use [`api.json`](api.json) for exact names: the directives, their options, the services, the functions, the `NitroApp` methods and the list `doesNotExist`.
3. Open the page of a directive before you show its syntax: `docs/directives/<name>.md`.
4. If the user runs a released version, read the pages under that git tag (see the [index](README.md#versions)).
5. If something is not in these pages, **say you cannot confirm it** instead of guessing from AngularJS.

## Hard rules

1. Use only the directives in [Directives](directives/README.md). The prefix is `nt-` (never `ng-`, `b-` or `nf-`).
2. There are **no built-in filters**. `{{ x | uppercase }}`, `| currency`, `| orderBy` do not work. Compute the value in the data, or register a filter (see [Extending](guides/extending.md)). The only built-in expression function is `date(value, format)`.
3. Expressions are not JavaScript: no method calls (`x.toUpperCase()`), no assignments (`a = 1`), no object/array literals, no template literals. See [Expressions](reference/expressions.md).
4. `nt-click` and `nt-change` call a **function on the scope**: `nt-click="save()"`. There is no `$event`; the DOM element is passed as the last argument. See [nt-click](directives/nt-click.md).
5. There is no `$scope`, no digest, no `$apply`. The view updates when you **assign** to a property of the scope object, or call a mutating array method (`push`, `splice`, ...). `items[0] = x` is not detected; use `splice` or `app.notify('items', scope)`. See [Reactivity](concepts/reactivity.md).
6. `nt-for` is `item in list` (optionally `track by item.Id`); the row index is `index`. No `(key, value) in object`. See [nt-for](directives/nt-for.md).
7. `nt-class` needs **single-quoted** class names: `nt-class="{'active': isOn}"`.
8. `nt-html` cleans HTML. `trusted="true"` skips the cleaning and may only be suggested for HTML the application's author wrote. `nt-compile` runs directives inside HTML and is for trusted templates only. See [Security](guides/security.md).
9. `nt-model` gives **strings** for text and number inputs, a boolean for checkboxes.
10. `nt-if` and `nt-show` take a condition. There is no `nt-else`; use a second element with the opposite condition.
11. The core has no Persian/Jalali calendar and no router, HTTP client or form validation.
12. **There is no default import, and directives live in modules.** Always start with `import { createApp } from 'nitro-framework/core'` and install the modules the page needs with `use`: `basic` (`nt-text`, `nt-link`, `nt-class`, `nt-if`, `nt-for`, `nt-model`, `nt-click`, `nt-change`), and for `nt-style`/`nt-show`/`nt-hide` `nitro-framework/display`, for `nt-disabled`/`nt-readonly`/`nt-maxlength` add `nitro-framework/form`, for `nt-date` add `nitro-framework/date`, for `nt-html` add `nitro-framework/html`, for `nt-compile` add `nitro-framework/compile` (`createApp().use(basic).use(display)`), or take everything from `nitro-framework/full`. `import ... from 'nitro-framework'` (no subpath) throws an error. Always tell the user which import their answer needs. See [Modules](guides/modules.md).
13. There is no `globalService` (removed in 0.3.0) and no `GlobalService` export.

## Which directive for which need

| The user wants to... | Use |
| --- | --- |
| show a value as text | `{{ value }}` or [nt-text](directives/nt-text.md) |
| show HTML from data | [nt-html](directives/nt-html.md) |
| repeat an element for a list | [nt-for](directives/nt-for.md) |
| show/hide without removing | [nt-show](directives/nt-show.md) / [nt-hide](directives/nt-hide.md) |
| add/remove from the page | [nt-if](directives/nt-if.md) |
| toggle CSS classes | [nt-class](directives/nt-class.md) |
| set inline style from data | [nt-style](directives/nt-style.md) |
| bind an input | [nt-model](directives/nt-model.md) |
| run code on click / change | [nt-click](directives/nt-click.md) / [nt-change](directives/nt-change.md) |
| format a date | [nt-date](directives/nt-date.md) or `{{ date(x, 'DD MMM YYYY') }}` (module `date`) |
| build a link | [nt-link](directives/nt-link.md) or `href="/p/{{ id }}"` |
| disable / make read-only / limit length | [nt-disabled](directives/nt-disabled.md), [nt-readonly](directives/nt-readonly.md), [nt-maxlength](directives/nt-maxlength.md) |
| add their own directive, filter or service | [Extending](guides/extending.md) |

## A correct answer looks like this

**Template**

```html
<input nt-model="query">
<p nt-show="query">Searching for {{ query }}</p>
<p nt-if="results.length === 0">No results</p>
<ul><li nt-for="r in results track by r.id">{{ r.title }}</li></ul>
```

**Scope**

```js
{ query: 'abc', results: [] }
```

**Result**

```html
<input>
<p>Searching for abc</p>
<p>No results</p>
<ul></ul>
```

```js
import { createApp } from 'nitro-framework/core'
import basic from 'nitro-framework/basic' // every directive of this example is in the basic module

const scope = { query: '', results: [] }
const app = createApp().use(basic)
app.mount('#app', scope)

// later: assign to change the page
scope.results = [{ id: 1, title: 'First' }]
```

## When the user brings AngularJS code

Convert it with [Coming from AngularJS](guides/from-angularjs.md), **list what has no equivalent**, and do not output `ng-*`, `$scope`, `$apply`, `$http` or `module.controller` as if they worked.

## When you are not sure

Say what you checked and what you could not confirm, and link the page. A short honest answer is better than a confident wrong one.
