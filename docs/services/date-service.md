# DateService

Parsing and formatting of dates, with no external library. It also registers the expression function `date(value, format, calendar, locale)`.

**Module:** `nitro-framework/date`. `createApp().use(date)` registers `dateService`, the directive [nt-date](../directives/nt-date.md) and the function `date()` (it needs the `expressionService`, which every `createApp()` has). Also included in `nitro-framework/full`.

```js
import { createApp } from 'nitro-framework/core'
import date from 'nitro-framework/date'

const app = createApp().use(date)
```

## Methods

| Method | Purpose |
| --- | --- |
| `parse(value, calendarName?)` | Returns a `Date`, or `null` for an empty or invalid value. |
| `format(value, format?, options?)` | Formats a date. Invalid or empty gives `''`. |
| `relative(value, options?)` | "5 minutes ago" / "in 3 days" (wording from `Intl.RelativeTimeFormat`). |
| `registerCalendar(name, calendar)` | Adds a calendar. Throws `TypeError` unless `calendar` has `fromDate()` and `monthName()`. Returns the service. |
| `hasCalendar(name)` / `getCalendar(name)` | Look up a registered calendar (`getCalendar` throws for an unknown name; the default is `gregory`). |

`options` is `{ calendar, locale, digits }`:

- `calendar`: `'gregory'` (default, built in) or a registered name;
- `locale`: the language for month and day names (default from the calendar, `'en'` for Gregorian);
- `digits`: `'native'` (the locale's own digits, default), `'latn'` (`1 2 3`), or any `Intl` numbering system name (`'arab'`, `'deva'`, ...).

## Accepted input

A `Date`; a number (milliseconds); `2026-12-01`; `2026-12-01 14:30[:ss[.fff]]`; ISO text with `Z` or an offset; the ASP.NET form `/Date(1764547200000)/`; anything else the browser's `Date` can read. Text without a time zone is **local time**. With a calendar name, text such as `1405/09/10` is read in that calendar (when the calendar has `toDate`).

## Format tokens

`YYYY YY` year, `MMMM MMM MM M` month, `DD D` day, `dddd ddd` weekday name, `HH H` hour 24, `hh h` hour 12, `mm m` minute, `ss s` second, `SSS` milliseconds, `A a` AM/PM. Text in `[brackets]` is kept: `DD [of] MMMM`. The default format is `YYYY-MM-DD HH:mm`.

```js
const ds = app._services.dateService
ds.format('2026-12-01', 'DD MMM YYYY')                    // '01 Dec 2026'
ds.format('2026-12-01 14:30', 'HH:mm', { digits: 'latn' }) // '14:30'
```

## Other calendars

Only the Gregorian calendar is built in. A calendar is an object you register:

```js
dateService.registerCalendar('myCalendar', {
    fromDate: (date) => ({ year, month, day }), // month is 1-based
    toDate: (year, month, day) => new Date(/* ... */), // optional, needed to parse input in this calendar
    monthName: (month, locale, style) => '...', // style: 'long' | 'short'
    defaults: { locale: 'xx', format: 'YYYY/MM/DD' }, // optional
})
```

A Persian (Jalali) calendar is **not** part of the framework.

## Related

[nt-date](../directives/nt-date.md), [Expressions](../reference/expressions.md)
