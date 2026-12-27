import { NitroApp } from '../src/app.js'
import { ExpressionService } from '../src/services/expression.service.js'
import { DateService } from '../src/modules/date/date.service.js'
import { samples, formats, expected } from './fixtures/gregorian-golden.mjs'

let pass = 0,
    fail = 0
const ok = (n, c, e) => {
    c ? pass++ : (fail++, console.log('   ->', e))
    console.log((c ? 'PASS ' : 'FAIL ') + n)
}

const app = new NitroApp()
app.service('expressionService', ExpressionService)
app.service('dateService', DateService)
const ds = app._services.dateService

// A small calendar that follows the contract, so the plug-in point is tested without any real calendar:
// the same days as Gregorian, but the year is shifted by 1000 and the months are named M1..M12.
const toyCalendar = {
    fromDate: (d) => ({
        year: d.getFullYear() + 1000,
        month: d.getMonth() + 1,
        day: d.getDate(),
    }),
    toDate: (y, m, d) => new Date(y - 1000, m - 1, d, 12),
    monthName: (m) => 'M' + m,
}
ds.registerCalendar('toy', toyCalendar)

// custom calendar: format, names, parse
ok(
    'C1 a registered calendar is used for YYYY / MM / DD',
    ds.format(new Date(2026, 11, 1), 'YYYY/MM/DD', {
        calendar: 'toy',
        locale: 'en',
    }) === '3026/12/01',
)
ok(
    'C2 its month names are used for MMMM',
    ds.format(new Date(2026, 11, 1), 'D MMMM YYYY', {
        calendar: 'toy',
        locale: 'en',
    }) === '1 M12 3026',
)
const j = ds.parse('3026/12/01 14:30', 'toy')
ok(
    'C3 a text in that calendar is parsed back to a Date',
    j &&
        j.getFullYear() === 2026 &&
        j.getMonth() === 11 &&
        j.getDate() === 1 &&
        j.getHours() === 14 &&
        j.getMinutes() === 30,
)
ok(
    'C4 in an expression: date(value, format, calendar, locale)',
    app._services.expressionService.evaluateExpression("date(v, 'YYYY', 'toy', 'en')", { v: new Date(2026, 11, 1) }) ===
        '3026',
)

// digits / literal text / day period
ok(
    'D1 any Intl numbering system',
    ds.format(new Date(2026, 11, 1), 'YYYY', {
        digits: 'arab',
    }) === '٢٠٢٦',
    ds.format(new Date(2026, 11, 1), 'YYYY', {
        digits: 'arab',
    }),
)
ok(
    'D2 digits latn',
    ds.format(new Date(2026, 11, 1), 'YYYY/MM/DD', {
        digits: 'latn',
    }) === '2026/12/01',
)
ok(
    'D3 literal text and day period',
    ds.format(new Date(2026, 11, 1, 14, 5), '[Day 5:] h:mm A', {
        locale: 'en',
    }) === 'Day 5: 2:05 PM',
    ds.format(new Date(2026, 11, 1, 14, 5), '[Day 5:] h:mm A', {
        locale: 'en',
    }),
)

// gregorian formats (expected texts are stored in tests/fixtures)
let bad = 0
samples.forEach((s, i) =>
    formats.forEach((f, j) => {
        const got = ds.format(s, f)
        if (got !== expected[i][j]) {
            bad++
            console.log('   diff', s, f, got, expected[i][j])
        }
    }),
)
ok(`G1 ${samples.length * formats.length} gregorian formats equal the expected texts`, bad === 0)
const pad = (n) => String(n).padStart(2, '0')
// expected "YYYY-MM-DD HH:mm" in the machine's own time zone, built only from Date getters
const local = (d) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
const chk = (v) => ds.format(v, 'YYYY-MM-DD HH:mm')
const zoned = ['2026-12-01T10:00:00Z', '2026-12-01T10:00:00+03:30', '2026-12-01T10:00:00.1234567Z']
ok(
    'G2 Z / offset / .NET / fraction / timestamp',
    zoned.every((t) => chk(t) === local(new Date(t))) &&
        chk('/Date(1764590400000)/') === local(new Date(1764590400000)) &&
        chk(Date.UTC(2026, 3, 4, 5, 6, 7)) === local(new Date(Date.UTC(2026, 3, 4, 5, 6, 7))),
)
ok(
    'G3 invalid / empty give empty text',
    chk('abc') === '' && chk(null) === '' && chk('') === '' && chk(undefined) === '',
)
ok('G4 ISO text is Gregorian when no calendar is given', ds.parse('2026-12-01').getFullYear() === 2026)

// relative
const fiveMinutesAgo = () => new Date(Date.now() - 5 * 60000)
ok(
    'R1 relative text follows the locale',
    ds.relative(fiveMinutesAgo()) === '5 minutes ago' &&
        ds.relative(fiveMinutesAgo(), { locale: 'de' }) ===
            new Intl.RelativeTimeFormat('de', { numeric: 'auto' }).format(-5, 'minute'),
    ds.relative(fiveMinutesAgo(), { locale: 'de' }),
)

// the core alone: no calendar except Gregorian
{
    const a = new NitroApp()
    a.service('expressionService', ExpressionService)
    a.service('dateService', DateService)
    let msg = ''
    try {
        a._services.dateService.format(new Date(), 'YYYY', {
            calendar: 'toy',
        })
    } catch (e) {
        msg = e.message
    }
    ok('X1 unknown calendar gives a clear error', /not registered/.test(msg), msg)
    ok(
        'X2 in an expression it degrades to empty text, not a crash',
        a._services.expressionService.evaluateExpression("date(v, 'YYYY', 'toy')", {
            v: new Date(),
        }) === undefined,
    )
    let bad2 = false
    try {
        a._services.dateService.registerCalendar('x', {})
    } catch (e) {
        bad2 = e instanceof TypeError
    }
    ok('X3 a calendar must follow the contract', bad2)
}
console.log(`\n${pass} passed, ${fail} failed`)
