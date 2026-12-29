# Expressions

An **expression** is the small language used inside `{{ }}`, `nt-if`, `nt-show`, `nt-text`, `nt-for` (the list), `nt-click` arguments and every other place that takes a value. It is **not JavaScript**: it is a safe subset that is parsed and evaluated by the `ExpressionService`. Nothing is passed to `eval` or `new Function`.

In the examples on this page, `app` is the object returned by `createApp()` (`import { createApp } from 'nitro-framework/core'`).

## What you can write

| Kind | Syntax | Example |
| --- | --- | --- |
| Number | `12`, `3.5`, `1e-3` | `price * 2` |
| String | `'text'` or `"text"` (escapes `\'` `\"` `` \` `` `\\` `\n` `\t` `\r`) | `'Hello ' + name` |
| Constants | `true` `false` `null` `undefined` `NaN` | `x == null` |
| Property path | `a.b.c`, `a?.b`, `rows[0].name`, `row['key']`, `row[col.Name]` | `user.address.city` |
| Unary | `!x` `-x` `+x` | `!isEmpty` |
| Arithmetic | `*` `/` `%` `+` `-` (`+` also joins strings) | `qty * price + tax` |
| Comparison | `<` `>` `<=` `>=` `==` `!=` `===` `!==` | `age >= 18` |
| Logic | `&&` `\|\|` (the old words `and` / `or` also work) | `a && !b` |
| Nullish | `??` (right side only for `null`/`undefined`) | `nick ?? 'Guest'` |
| Conditional | `cond ? a : b`, nested allowed | `n > 0 ? 'yes' : 'no'` |
| Grouping | `( ... )` | `(a + b) * c` |
| Function call | `name(arg1, arg2)` to a **registered function** | `date(item.On, 'DD MMM')` |
| Filter | `value \| filter:arg:arg` to a **registered filter** | `name \| upper` |
| One-time | `::expression` | `nt-if="::page.IsParent"` |

Precedence, from the weakest to the strongest: conditional, `??`, `||`, `&&`, equality, comparison, `+ -`, `* / %`, unary, grouping. This is the order of JavaScript (except that `??` and `||` can be mixed without parentheses).

**Template**

```html
<p>{{ nick ?? 'Guest' }} / {{ items.length > 0 ? 'has items' : 'empty' }} / {{ (a + b) * 2 }}</p>
```

**Scope**

```js
{ nick: null, items: [1, 2], a: 1, b: 2 }
```

**Result**

```html
<p>Guest / has items / 6</p>
```

## Reading data

- A missing value never throws: `user.address.city` gives `undefined` when `user` or `address` is missing.
- Paths read through `.length` of arrays and strings (`items.length`).
- The keys `__proto__`, `constructor` and `prototype` always give `undefined`.
- An expression that fails to evaluate logs **one** warning and gives `undefined` (a condition gives `false`).

## What does NOT exist

These are common in JavaScript or AngularJS, and **are not supported**. They evaluate to `undefined` (or nonsense), they do not throw:

- Method calls: `name.toUpperCase()`, `items.filter(...)`, `list.includes(x)`, `obj.fn()`. Only a registered function with a plain name can be called: `fn(x)`.
- Object and array literals: `{ a: 1 }`, `[1, 2]` (inside `nt-class` and `nt-style` the surrounding braces are part of that directive's own syntax, not an expression).
- Assignments and increments: `a = 5`, `a++`, `a += 1`. To change data, call a function (`nt-click="save()"`).
- Template literals (`` `x${y}` ``), arrow functions, `new`, `typeof`, `in`, `instanceof`, the comma operator, `**`, bit operators.
- Filters in the box: there are none. See [Extending](../guides/extending.md).

## Registered functions and filters

The engine ships **no function and no filter**. The `date` module (`nitro-framework/date`, also in `full`) registers **one** function, `date(value, format, calendar, locale)` (see [DateService](../services/date-service.md)). Register your own:

```js
app.function('double', (n) => n * 2)          // {{ double(qty) }}
app.filter('upper', (value, args) => String(value).toUpperCase() + (args[0] ?? '')) // {{ name | upper:'!' }}
```

- A function receives the evaluated arguments. An unregistered function logs a warning once and gives `false`.
- A filter receives `(value, args)`; `args` is the array of its arguments. Filter arguments can only be numbers, `true`/`false` and quoted strings (`price | money:2:'USD'`). A name that is not registered logs a warning once and the value passes through unchanged.
- Filters apply after the whole expression is evaluated, left to right: `a | f | g` is `g(f(a))`.

## The one-time prefix `::`

`::expr` is evaluated like `expr`, but nothing listens to it afterwards. It is for values that never change after the first render. See [Interpolation](../concepts/interpolation.md).

## Gotchas

- An address such as `/page/5` is read as a **division** if it is used where an expression is expected. [nt-link](../directives/nt-link.md) handles this for you.
- `{{ }}` cannot contain `}`.
- `nt-click` arguments are split on top-level commas and literals are read as they are; see [nt-click](../directives/nt-click.md).

## Related

[ExpressionService](../services/expression-service.md), [Interpolation](../concepts/interpolation.md)
