# nt-for

Repeats the element for every item of a list.

## Setup

`nt-for` is in the `basic` module. Import it and install it with `use`, otherwise the attribute does nothing:

```js
import { createApp } from 'nitro-framework/core'
import basic from 'nitro-framework/basic'

const app = createApp().use(basic)
app.mount('#app', scope)
```

Without a bundler: load the full bundle (`dist/nitro-framework-full.iife.min.js`, then `NitroFramework.createApp()`) or the ES module files `dist/core.esm.min.js` and `dist/basic.esm.min.js` ([Modules](../guides/modules.md#browser-files-dist)).

## Syntax

```html
<li nt-for="item in items">{{ item.name }}</li>
<li nt-for="item in items track by item.Id">{{ index }}: {{ item.name }}</li>
<li nt-for="item in ::items">read once</li>
```

`item in list` (with spaces around `in`) and an optional ` track by expression`.

Inside a row you have:

| Name | Value |
| --- | --- |
| the item name you chose (`item`) | the current item |
| `index` | the zero-based position |

(`$index` works only inside `track by`.)

Every generated row gets the attributes `nt-for-clone="<list name>"` and `nt-for-index="<position>"`. The original element is replaced by a comment.

## Two modes

- **Without `track by`** (classic): every change of the list removes all rows and builds them again.
- **With `track by`** (keyed): rows are matched by the key. Existing rows are reused and moved, new ones are created, missing ones are removed. A row whose key stays but whose object is replaced (data reloaded from a server) points to the new object. Prefer this mode for long lists or lists with inputs.

`track by index` keeps rows by position.

## Behavior

- **Terminal, priority 100.** Other directives on the same element are applied to each row, not to the list as a whole (so `nt-for` and `nt-if` together mean "per row").
- The list must be an array or another iterable. `null`/`undefined` gives no rows. An object is **not** iterated (`(key, value) in object` does not exist).
- A row is a child scope (`Object.create(scope)`): rows can read everything of the outer scope, and the item name never overwrites an outer value.
- Removed rows release all of their listeners.
- The list is watched: replacing the array or calling `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, `fill`, `copyWithin` re-renders. Assigning by index (`items[0] = x`) is **not** detected: use `splice`, or call `app.notify('items', scope)` afterwards.
- `item in ::items` reads the list once and does not watch it.

## Example

**Template**

```html
<ul><li nt-for="item in items track by item.Id">{{ item.name }}</li></ul>
```

**Scope**

```js
{ items: [{ Id: 1, name: 'A' }, { Id: 2, name: 'B' }] }
```

**Result**

```html
<ul><li>A</li><li>B</li></ul>
```

**Change**

```js
scope.items.push({ Id: 3, name: 'C' })
```

**Result after change**

```html
<ul><li>A</li><li>B</li><li>C</li></ul>
```

**Template**

```html
<p nt-for="n in numbers">{{ index }}={{ n }}</p>
```

**Scope**

```js
{ numbers: [10, 20] }
```

**Result**

```html
<p>0=10</p><p>1=20</p>
```

## Rules for AI assistants

- There is no `ng-repeat` syntax (`(k, v) in obj`, `limitTo`, `orderBy` filters). Sort or filter the array in your code, then assign it.
- The loop variable is `index`, not `$index` and not `$i`.
- Put `nt-for` on the element that should repeat, not on its container.

## Related

[nt-if](nt-if.md), [Reactivity](../concepts/reactivity.md)
