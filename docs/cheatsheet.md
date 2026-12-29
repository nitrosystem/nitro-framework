# Nitro Framework cheat sheet

One small page with everything needed to write correct Nitro Framework code. To write your own directive, component or service (expressionService, app API) read [cheatsheet-api.md](cheatsheet-api.md) next. For details of one directive open `docs/directives/<name>.md` (links at the end).

Nitro Framework is a reactive framework for HTML: `nt-*` attributes, `{{ }}` interpolation, a safe expression language. It looks like AngularJS 1.x but is **not** AngularJS.

## Setup

```js
import { createApp } from 'nitro-framework/core'   // the engine: import it first
import basic from 'nitro-framework/basic'         // then the modules you need, one import each
import display from 'nitro-framework/display'

const scope = { user: { name: 'Ana' } } // any plain object
const app = createApp().use(basic).use(display)
app.mount('#app', scope) // scans the element once; assign to scope properties to update the page
```

There is no default import: `nitro-framework` itself throws an error that says so. **Directives live in modules, and a directive whose module is not installed does nothing.** `import { createApp } from 'nitro-framework/full'` gives all modules at once.

| Module (import `nitro-framework/<name>`) | Directives |
| --- | --- |
| `basic` | `nt-text` `nt-link` `nt-class` `nt-if` `nt-for` `nt-model` `nt-click` `nt-change` |
| `display` | `nt-style` `nt-show` `nt-hide` |
| `form` | `nt-disabled` `nt-readonly` `nt-maxlength` |
| `date` | `nt-date` (and the expression function `date()`) |
| `html` | `nt-html` |
| `compile` | `nt-compile` |
| `core` | the engine only (`createApp`, `NitroApp`, `ExpressionService`); `full` = engine + every module |

No bundler? Load `https://cdn.jsdelivr.net/npm/nitro-framework@0.4.0/dist/nitro-framework-full.iife.min.js` (all modules, global `NitroFramework`) and call `NitroFramework.createApp()`. A browser cannot `import 'nitro-framework'` by name without a bundler: import by URL.

## Rules (read these first)

1. Directives are `nt-*` only. No `ng-*`, no `$scope`, no digest, no `$apply`, no `$http`.
2. **No built-in filters.** `{{ x | uppercase }}` does not work. The only built-in expression function is `date(value, format)`.
3. Expressions are not JavaScript: no method calls (`x.toUpperCase()`), no assignment, no `{}`/`[]` literals, no template literals. Allowed: paths, `+ - * / %`, comparisons, `&& || !`, `??`, `a ? b : c`, `fn(args)` of registered functions.
4. `nt-click`/`nt-change` call a **function found on the scope**: `nt-click="save(row.Id)"`. No `$event`; the element is passed as the last argument.
5. Update the page by **assigning** (`scope.count = 5`) or with `push`/`splice`/`sort`. `items[0] = x` is not detected: use `splice` or `app.notify('items', scope)`.
6. `nt-for="item in items track by item.Id"`; the row index is `index`. Arrays only (no `(key, value) in object`).
7. `nt-class="{'active': isOn}"` needs **single quotes** around class names.
8. `nt-html` cleans HTML. `trusted="true"` skips cleaning (only for HTML you wrote). `nt-compile` runs directives inside HTML (trusted templates only).
9. `nt-model` gives strings for text/number inputs and a boolean for checkboxes.
10. No `nt-else`: use a second element with the opposite condition.
11. If a directive does nothing, its **module is not installed** (see the table above).

## Directives

| Directive | Syntax | Notes |
| --- | --- | --- |
| `nt-text` | `nt-text="user.name"` | Plain text. Options: `listen="false"`, `literal="true"`. |
| `nt-html` | `nt-html="note"` | Sanitized HTML. `trusted="true"` to skip cleaning. |
| `nt-compile` | `nt-compile="tpl"` | Template whose directives run. Trusted only. |
| `nt-date` | `nt-date="d" format="DD MMM YYYY"` | Options: `format` (tokens `YYYY MM DD HH mm ss MMM dddd ...`), `relative="true"`, `locale`, `digits`, `calendar`. |
| `nt-link` | `nt-link="/orders?id={{ row.Id }}"` | Sets `href` (expression, `{{ }}` text or fixed address). |
| `nt-class` | `nt-class="{'active': isOn, 'a b': cond}"` | Single-quoted names; a condition cannot contain `,` or `}`. |
| `nt-style` | `nt-style="{'width': w + 'px', opacity: on ? 1 : 0.5}"` | `null`/`undefined`/`false`/`''` remove the property. Numbers get no unit. |
| `nt-show` / `nt-hide` | `nt-show="open"` | `display: none`; the element stays in the DOM. |
| `nt-if` | `nt-if="user.isAdmin"` | Adds/removes the element (lazy). `::cond` evaluates once. |
| `nt-for` | `nt-for="t in tasks track by t.id"` | Variables: the item and `index`. |
| `nt-model` | `nt-model="user.name"` | Two-way. Path must be writable. |
| `nt-disabled` / `nt-readonly` | `nt-disabled="busy"` | From a condition. |
| `nt-maxlength` | `nt-maxlength="limit"` | Character limit from data (input/textarea). |
| `nt-click` / `nt-change` | `nt-click="add(2)"` | Calls a scope function; element is the last argument. |

Also: `{{ expression }}` in text and attributes (`class="btn {{ kind }}"`), `{{ ::once }}`, and the attribute `nt-once` (evaluate the element's `{{ }}` once).

## One example with many features

This example uses `display`, `form` and `date` directives, so it needs `nitro-framework/full` (or those three modules).

**Template**

```html
<h3 nt-text="user.name"></h3>
<p>Joined <span nt-date="user.joined" format="DD MMM YYYY"></span></p>
<div nt-style="{'width': progress + '%', 'background-color': progress >= 100 ? 'green' : 'orange'}"></div>
<ul>
    <li nt-for="t in tasks track by t.id" nt-class="{'done': t.done}">{{ index + 1 }}. {{ t.title }}</li>
</ul>
<p nt-if="tasks.length === 0">No tasks</p>
<a nt-link="/user/{{ user.id }}">Profile</a>
<button nt-click="finish()" nt-disabled="progress >= 100">Finish</button>
```

**Scope**

```js
{
    user: { id: 7, name: 'Ana', joined: '2026-12-01' },
    progress: 40,
    tasks: [
        { id: 1, title: 'Write docs', done: true },
        { id: 2, title: 'Ship it', done: false },
    ],
    finish() {
        this.progress = 100
    },
}
```

**Result** (attributes starting with `nt-` are left out)

```html
<h3>Ana</h3>
<p>Joined <span format="DD MMM YYYY">01 Dec 2026</span></p>
<div style="width: 40%; background-color: orange;"></div>
<ul>
    <li class="done">1. Write docs</li>
    <li>2. Ship it</li>
</ul>
<a href="/user/7">Profile</a>
<button>Finish</button>
```

**Change**

```js
host.querySelector('button').click()
```

**Result after change**

```html
<h3>Ana</h3>
<p>Joined <span format="DD MMM YYYY">01 Dec 2026</span></p>
<div style="width: 100%; background-color: green;"></div>
<ul>
    <li class="done">1. Write docs</li>
    <li>2. Ship it</li>
</ul>
<a href="/user/7">Profile</a>
<button disabled="">Finish</button>
```

## Extending

```js
app.function('double', (n) => n * 2)                                     // {{ double(qty) }}
app.filter('upper', (value, args) => String(value).toUpperCase())        // {{ name | upper }}
app.service('orderService', OrderService)                                // constructor params are injected by name
OrderService.$inject = ['expressionService']                             // required when a bundler renames identifiers
app.directive('app-title', BindTitle)                                    // see docs/guides/extending.md
```

Every class or function that the framework builds with injection and has parameters needs `$inject`.

## Where to read more

Base URL: `https://raw.githubusercontent.com/nitrosystem/nitro-framework/main/`

- `docs/cheatsheet-api.md`: services and the `app` API for people who write directives or components (small).
- `llms.txt`: index of every page. `llms-full.txt`: all pages in one file (large).
- `docs/guides/modules.md` (which import has which directive), `docs/ai-guide.md`, `docs/reference/expressions.md`, `docs/concepts/reactivity.md`, `docs/guides/extending.md`, `docs/guides/from-angularjs.md`.
- One page per directive: `docs/directives/nt-text.md`, `nt-html.md`, `nt-compile.md`, `nt-date.md`, `nt-link.md`, `nt-class.md`, `nt-style.md`, `nt-show.md`, `nt-hide.md`, `nt-if.md`, `nt-for.md`, `nt-model.md`, `nt-disabled.md`, `nt-readonly.md`, `nt-maxlength.md`, `nt-click.md`, `nt-change.md`.
- Machine-readable reference: `docs/api.json`.
