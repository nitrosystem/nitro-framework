# Getting started

## 1. Load the framework

Choose one way.

**A. A classic script: no build step, no npm.** Add one `<script>` tag. It creates the global `NitroFramework`.

```html
<script src="https://cdn.jsdelivr.net/npm/nitro-framework@0.3.0/dist/nitro-framework-full.iife.min.js"></script>
```

This file contains the engine and every module (about 16 KB gzipped), so every directive works at once. (That address works once the version is published on npm. You can also copy `dist/nitro-framework-full.iife.min.js` from the package and load it from your own server.)

**B. ES modules: no build step, no npm.** A browser cannot resolve a bare package name without a bundler, so import the engine and each module you need by URL:

```html
<script type="module">
    import { createApp } from 'https://cdn.jsdelivr.net/npm/nitro-framework@0.3.0/dist/core.esm.min.js'
    import basic from 'https://cdn.jsdelivr.net/npm/nitro-framework@0.3.0/dist/basic.esm.min.js'

    const app = createApp().use(basic)
</script>
```

**C. npm and a bundler** (Vite, webpack, esbuild ...):

```bash
npm install nitro-framework
```

```js
import { createApp } from 'nitro-framework/core' // the engine (about 8 KB gzipped)
import basic from 'nitro-framework/basic'         // nt-text, nt-if, nt-for, nt-model, nt-click, ...

const app = createApp().use(basic)
```

There is no default import: you always import the engine from `nitro-framework/core` and then the modules you need ([step 3](#3-choose-the-directives)). Every page pays only for what it imports.

## 2. The smallest page

A complete file. Open it in a browser (the script is after the `<div>` because the element must exist when `mount` runs).

```html
<!doctype html>
<html>
    <body>
        <div id="app">
            <input nt-model="name">
            <p>Hello {{ name }}!</p>

            <ul>
                <li nt-for="todo in todos track by todo.id" nt-class="{'done': todo.done}">{{ todo.title }}</li>
            </ul>

            <button nt-click="add('New task')">Add</button>
        </div>

        <script src="https://cdn.jsdelivr.net/npm/nitro-framework@0.3.0/dist/nitro-framework-full.iife.min.js"></script>
        <script>
            const scope = {
                name: 'Ana',
                todos: [
                    { id: 1, title: 'Write docs', done: true },
                    { id: 2, title: 'Ship it', done: false },
                ],
                add(title) {
                    this.todos.push({ id: this.todos.length + 1, title, done: false })
                },
            }

            const app = NitroFramework.createApp()
            app.mount('#app', scope)
        </script>
    </body>
</html>
```

With npm, the last lines are `import { createApp } from 'nitro-framework/core'`, `import basic from 'nitro-framework/basic'` and `const app = createApp().use(basic)`; the rest is the same.

What happens:

1. `createApp()` makes an app with the engine. In the page above the full file has already installed every module; with npm you install the ones you need: `createApp().use(basic)` ([modules](guides/modules.md)).
2. `app.mount('#app', scope)` scans the element once. Directives and `{{ }}` start listening to the properties they use.
3. Changing the data (`scope.name = 'Bo'`, `scope.todos.push(...)`) updates the page. No other call is needed.

The same page, checked against the real framework:

**Template**

```html
<input nt-model="name">
<p>Hello {{ name }}!</p>
<ul>
    <li nt-for="todo in todos track by todo.id" nt-class="{'done': todo.done}">{{ todo.title }}</li>
</ul>
<button nt-click="add('New task')">Add</button>
```

**Scope**

```js
{
    name: 'Ana',
    todos: [
        { id: 1, title: 'Write docs', done: true },
        { id: 2, title: 'Ship it', done: false },
    ],
    add(title) {
        this.todos.push({ id: this.todos.length + 1, title, done: false })
    },
}
```

**Result**

```html
<input>
<p>Hello Ana!</p>
<ul>
    <li class="done">Write docs</li>
    <li>Ship it</li>
</ul>
<button>Add</button>
```

**Change**

```js
host.querySelector('button').click()
```

**Result after change**

```html
<input>
<p>Hello Ana!</p>
<ul>
    <li class="done">Write docs</li>
    <li>Ship it</li>
    <li>New task</li>
</ul>
<button>Add</button>
```

## 3. Choose the directives

Every directive is in a **module** that you import and install with `use`, or it does nothing. The `basic` module has `nt-text`, `nt-link`, `nt-class`, `nt-if`, `nt-for`, `nt-model`, `nt-click` and `nt-change`; the others are optional:

```js
import { createApp } from 'nitro-framework/core'
import basic from 'nitro-framework/basic'
import display from 'nitro-framework/display' // nt-style, nt-show, nt-hide
import date from 'nitro-framework/date'       // nt-date and date()

const app = createApp().use(basic).use(display).use(date)
```

Which import has which directive: [Modules](guides/modules.md). If something does not work: [Troubleshooting](guides/troubleshooting.md).

## Words used in these docs

| Word | Meaning |
| --- | --- |
| **scope** | The plain JavaScript object you pass to `mount`. The page reads and shows its properties. |
| **expression** | The small language inside `{{ }}` and in directive values (`user.name`, `price * qty`, `a ? b : c`). Not JavaScript. [Expressions](reference/expressions.md) |
| **directive** | An attribute that starts with `nt-` and tells an element what to do. [Directives](directives/README.md) |
| **module** | A group of directives (and the services they need) that you import and install with `use`. [Modules](guides/modules.md) |
| **mount** | Scan an element once, so its directives and `{{ }}` start following the scope. |
| **context** | What `mount` returns: it owns the listeners of that mounted element and can be destroyed. [Lifecycle](concepts/app-and-lifecycle.md) |
| **service** | One cohesive capability that your code or directives ask for by name (`expressionService`, `dateService`, `htmlSanitizer`). |

## Next

1. [Interpolation](concepts/interpolation.md) and [Expressions](reference/expressions.md): what you can write in `{{ }}`.
2. [Directives](directives/README.md): the 17 built-in `nt-*` attributes, each with its setup.
3. [Reactivity](concepts/reactivity.md): what is detected and what is not.
4. [Extending](guides/extending.md): your own functions, filters, services and directives.
5. [Modules and imports](guides/modules.md): which import has which directive, and how to keep a page small.
6. Coming from AngularJS? Read [Coming from AngularJS](guides/from-angularjs.md) first.
