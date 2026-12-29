# nt-date

Shows a date in the element, formatted. Works with the [DateService](../services/date-service.md).

## Setup

`nt-date` is in the `date` module. Import it and install it with `use`, otherwise the attribute does nothing:

```js
import { createApp } from 'nitro-framework/core'
import date from 'nitro-framework/date'

const app = createApp().use(date)
app.mount('#app', scope)
```

The `date` module also registers `dateService` and the expression function `date()`. Without a bundler: load the full bundle (`dist/nitro-framework-full.iife.min.js`, then `NitroFramework.createApp()`) or the ES module files `dist/core.esm.min.js` and `dist/date.esm.min.js` ([Modules](../guides/modules.md#browser-files-dist)).

## Syntax

```html
<span nt-date="item.CreatedOn"></span>
<span nt-date="item.CreatedOn" format="DD MMM YYYY"></span>
<span nt-date="item.CreatedOn" relative="true"></span>
```

The expression gives a `Date`, a number of milliseconds, or text such as `2026-12-01`, `2026-12-01 14:30`, an ISO text with `Z`/offset, or an ASP.NET `/Date(...)/` value. Empty or invalid values give an empty text.

## Options

| Attribute | Values | Default | Meaning |
| --- | --- | --- | --- |
| `format` | token pattern | `YYYY-MM-DD HH:mm` | Tokens: `YYYY YY MMMM MMM MM M DD D dddd ddd HH H hh h mm m ss s SSS A a`. Text in `[brackets]` is kept as it is. |
| `relative` | `true` | off | Shows "5 minutes ago" / "in 3 days" (wording comes from the browser's `Intl`). `format` is ignored. |
| `locale` | `en`, `fa`, ... | calendar default (`en`) | Language of month and day names. |
| `digits` | `native`, `latn`, `arab`, ... | `native` | Digit system. `latn` gives `1 2 3`. |
| `calendar` | `gregory` or a registered name | `gregory` | Only the Gregorian calendar is built in. Other calendars are added with `dateService.registerCalendar`. |
| `listen` | `false` | listening on | Evaluate once, do not watch the data. |

## Example

**Template**

```html
<span nt-date="d" format="DD MMM YYYY"></span>
```

**Scope**

```js
{ d: '2026-12-01' }
```

**Result** (attributes that are not `nt-*` stay, so `format` is still there)

```html
<span format="DD MMM YYYY">01 Dec 2026</span>
```

## Rules for AI assistants

- The same formatting is available inside any expression as `date(value, format, calendar, locale)`: `{{ date(item.CreatedOn, 'DD MMM YYYY') }}`.
- Do not suggest a `| date` filter: filters are not built in.
- A Persian (Jalali) calendar is **not** part of the framework; it must be registered by the application.

## Related

[DateService](../services/date-service.md)
