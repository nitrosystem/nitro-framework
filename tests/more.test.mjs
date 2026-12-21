import { MAP } from './helpers.mjs'
import { DateService } from '../src/services/date.service.js'
import { HtmlSanitizer } from '../src/services/html-sanitizer.service.js'
import { ExpressionService as RealES } from '../src/services/expression.service.js'
import { GlobalService as RealGS } from '../src/services/global.service.js'
import { JSDOM } from 'jsdom'
import { samples, formats, expected } from './fixtures/gregorian-golden.mjs'

const dom = new JSDOM('<!doctype html><body></body>')
globalThis.document = dom.window.document
globalThis.Node = dom.window.Node
dom.window.Element.prototype.setHTMLUnsafe = function (h) {
    this.innerHTML = h
}
const { NitroApp } = await import('../src/app.js')
const M = {}
for (const [n, f] of [
    ['For', 'nt-for'],
    ['Html', 'nt-html'],
    ['Compile', 'nt-compile'],
    ['Link', 'nt-link'],
    ['Date', 'nt-date'],
    ['Text', 'nt-text'],
])
    M[n] = (await import('../src/' + MAP[f]))[`Bind${n}`]
class ES {
    constructor() {
        this.filters = {}
    }
    evaluateExpression(e, s) {
        if (e === undefined) return undefined
        try {
            return new Function('s', `with(s){return (${e});}`)(s)
        } catch (x) {
            return undefined
        }
    }
    evaluateCondition(e, s) {
        return !!this.evaluateExpression(e, s)
    }
    extractPropertyPaths(e) {
        return (e.match(/[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*/g) || []).filter(
            (p) => !['true', 'false', 'null', 'undefined'].includes(p),
        )
    }
}
class GS {
    parseInlineOptions(t) {
        if (!t) return {}
        const o = {}
        t.split(';').forEach((p) => {
            const [k, v] = p.split(':')
            if (k) o[k.trim()] = v.trim()
        })
        return o
    }
}
const root = new NitroApp()
root.service('globalService', RealGS)
root.service('expressionService', RealES)
root.service('dateService', DateService)
root.service('htmlSanitizer', HtmlSanitizer)
root.directive('nt-for', M.For)
    .directive('nt-html', M.Html)
    .directive('nt-compile', M.Compile)
    .directive('nt-link', M.Link)
    .directive('nt-date', M.Date)
    .directive('nt-text', M.Text)
let pass = 0,
    fail = 0
const ok = (n, c, extra) => {
    c ? pass++ : (fail++, console.log('   ->', extra))
    console.log((c ? 'PASS ' : 'FAIL ') + n)
}

function mount(html, scope) {
    const app = root.createIsolatedContext()
    const h = document.createElement('div')
    h.innerHTML = html
    document.body.appendChild(h)
    app.detectElements(h, scope, null, true)
    return {
        app,
        host: h,
    }
}

// ---- nt-date (Gregorian) ----
{
    let bad = 0
    samples.forEach((s, i) =>
        formats.forEach((f, j) => {
            const { host } = mount(`<span nt-date="v" format="${f}"></span>`, {
                v: s,
            })
            const got = host.querySelector('span').textContent
            if (got !== expected[i][j]) {
                bad++
                console.log('   diff', JSON.stringify(s), f, 'got=', got, 'expected=', expected[i][j])
            }
        }),
    )
    ok(`D1 ${samples.length * formats.length} format comparisons equal the expected texts`, bad === 0)

    // timezone / .NET styles
    const check = (v) => {
        const { host } = mount(`<span nt-date="v" format="YYYY-MM-DD HH:mm"></span>`, { v })
        return host.querySelector('span').textContent
    }
    const pad = (n) => String(n).padStart(2, '0')
    // expected "YYYY-MM-DD HH:mm" in the machine's own time zone, built only from Date getters
    const local = (d) =>
        `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
    ok('D2 ISO with Z', check('2026-12-01T10:00:00Z') === local(new Date('2026-12-01T10:00:00Z')))
    ok('D3 ISO with offset', check('2026-12-01T10:00:00+03:30') === local(new Date('2026-12-01T10:00:00+03:30')))
    ok(
        'D4 fractional seconds ISO',
        check('2026-12-01T10:00:00.1234567Z') === local(new Date('2026-12-01T10:00:00.1234567Z')),
    )
    ok(
        'D5 ASP.NET /Date()/ and numeric timestamp',
        check('/Date(1764590400000)/') === local(new Date(1764590400000)) &&
            check(Date.UTC(2026, 3, 4, 5, 6, 7)) === local(new Date(Date.UTC(2026, 3, 4, 5, 6, 7))),
    )
    ok(
        'D6 invalid/empty -> empty',
        check('abc') === '' && check(null) === '' && check('') === '' && check(undefined) === '',
    )

    // relative
    const { host: h } = mount(`<i nt-date="v" relative="true"></i>`, {
        v: new Date(Date.now() - 5 * 60000),
    })
    ok('D7 relative', /5 minutes ago/.test(h.querySelector('i').textContent), h.querySelector('i').textContent)
    // reactive
    const sc = {
        row: {
            d: '2026-01-01',
        },
    }
    const { host: h2 } = mount(`<b nt-date="row.d" format="YYYY"></b>`, sc)
    sc.row = {
        d: '2030-05-05',
    }
    ok('D8 reactive on object replace', h2.querySelector('b').textContent === '2030')
    const { host: h3 } = mount(`<b nt-date="v" format="YYYY" digits="arab"></b>`, {
        v: new Date(2026, 11, 1),
    })
    ok('D9 digits attribute (any Intl numbering system)', h3.querySelector('b').textContent === '٢٠٢٦')
}

// ---- nt-html ----
{
    const scope = {
        t: '<i>x</i>',
        a: '<b>1</b>',
        b: '2',
    }
    const { host } = mount(`<div nt-html="t"></div><p nt-html="a + b"></p>`, scope)
    ok('H1 renders from its own attribute', host.querySelector('div').innerHTML === '<i>x</i>')
    scope.t = '<u>y</u>'
    ok('H2 reacts', host.querySelector('div').innerHTML === '<u>y</u>')
    scope.b = '3'
    ok('H3 expression reacts', host.querySelector('p').innerHTML === '<b>1</b>3')
}

// ---- nt-compile: no listener leak ----
{
    const scope = {
        tpl: '<span nt-text="user.name"></span>',
        user: {
            name: 'A',
        },
    }
    const { app, host } = mount(`<div nt-compile="tpl"></div>`, scope)
    ok('E1 renders and compiles content', host.querySelector('span').textContent === 'A')
    const base = app._reactive.listenerCount
    for (let i = 0; i < 30; i++) scope.tpl = `<span nt-text="user.name"></span><em>${i}</em>`
    ok(
        `E2 no listener growth after 30 re-renders (${base} -> ${app._reactive.listenerCount})`,
        app._reactive.listenerCount === base,
    )
    scope.user.name = 'B'
    ok('E3 new content reactive', host.querySelector('span').textContent === 'B')
    scope.tpl = null
    ok('E4 null clears (not the text "null")', host.querySelector('div').innerHTML === '')
}

// ---- nt-link ----
{
    const scope = {
        item: {
            Url: '/a',
        },
    }
    const { host } = mount(`<a nt-link="item.Url"></a><a nt-link="/static/page"></a>`, scope)
    const [a1, a2] = host.querySelectorAll('a')
    ok('L1 expression link', a1.getAttribute('href') === '/a')
    scope.item.Url = '/b'
    ok('L2 expression link reacts (was never reactive before)', a1.getAttribute('href') === '/b')
    ok(
        'L3 plain address kept and does not pollute scope',
        a2.getAttribute('href') === '/static/page' && !('static' in scope) && !('page' in scope),
    )
}
{
    const scope = { row: { Id: 9 } }
    const { host } = mount(`<a nt-link="/orders?id={{ row.Id }}"></a>`, scope)
    const a = host.querySelector('a')
    ok('L4 address with {{ }}', a.getAttribute('href') === '/orders?id=9')
    scope.row.Id = 10
    ok('L5 address with {{ }} reacts', a.getAttribute('href') === '/orders?id=10')
}

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
