# Getting started

## Install

```bash
npm install nitro-framework
```

Or use a file from `dist/` directly (no build step): see [Build and distribution](guides/distribution.md).

## The smallest page

```html
<div id="app">
    <input nt-model="name">
    <p>Hello {{ name }}!</p>

    <ul>
        <li nt-for="todo in todos track by todo.id" nt-class="{'done': todo.done}">{{ todo.title }}</li>
    </ul>

    <button nt-click="add('New task')">Add</button>
</div>

<script type="module">
    import { createApp } from 'nitro-framework'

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

    const app = createApp()
    app.mount('#app', scope)
</script>
```

What happens:

1. `createApp()` makes an app with the built-in directives and services.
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

## Next

1. [Interpolation](concepts/interpolation.md) and [Expressions](reference/expressions.md): what you can write in `{{ }}`.
2. [Directives](directives/README.md): the 17 built-in `nt-*` attributes.
3. [Reactivity](concepts/reactivity.md): what is detected and what is not.
4. [Extending](guides/extending.md): your own functions, filters, services and directives.
5. Coming from AngularJS? Read [Coming from AngularJS](guides/from-angularjs.md) first.
