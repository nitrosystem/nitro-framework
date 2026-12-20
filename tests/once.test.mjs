// "::" one-time binding and getWatchCount()
import { JSDOM } from 'jsdom'

const dom = new JSDOM('<!doctype html><body></body>')
globalThis.document = dom.window.document
globalThis.Node = dom.window.Node
globalThis.Element = dom.window.Element
globalThis.getComputedStyle = dom.window.getComputedStyle.bind(dom.window)
dom.window.Element.prototype.setHTMLUnsafe = function (h) {
    this.innerHTML = h
}
const { createApp } = await import('../src/index.js')

let pass = 0,
    fail = 0
const ok = (n, c, e) => {
    c ? pass++ : (fail++, console.log('   ->', e))
    console.log((c ? 'PASS ' : 'FAIL ') + n)
}

const root = createApp()
root.filter('upper', (v) => String(v).toUpperCase())
const es = root._services.expressionService
const tick = () => new Promise((r) => setTimeout(r, 5))

function mount(html, scope) {
    const host = document.createElement('div')
    host.innerHTML = html
    document.body.appendChild(host)
    const view = root.mount(host, scope)
    return { host, view, scope }
}
const text = (h) => h.textContent.replace(/\s+/g, '')

// ---- expression service
ok(
    'O1 isOneTime',
    es.isOneTime('::a') &&
        es.isOneTime('  ::a.b == 1') &&
        !es.isOneTime('a') &&
        !es.isOneTime('a ? b : c') &&
        !es.isOneTime(undefined),
)
ok(
    'O2 "::" is evaluated like the expression without it',
    es.evaluateExpression('::a + 1', { a: 2 }) === 3 &&
        es.evaluateCondition('::a == 2', { a: 2 }) === true &&
        es.evaluateExpression('::n | upper', { n: 'x' }) === 'X',
    es.evaluateExpression('::a + 1', { a: 2 }),
)
ok(
    'O3 a one-time expression has no paths to listen to',
    es.extractPropertyPaths('::a.b == 1').length === 0 && es.extractPropertyPaths('a.b == 1').length === 1,
)
ok(
    'O4 an empty "::" does not throw',
    es.evaluateExpression('::', {}) === undefined && es.evaluateCondition('::', {}) === false,
)

// ---- text, attributes, directives: rendered once, never updated, no watches
{
    const normal = mount('<p>{{ a }}</p><i nt-text="a"></i><b nt-if="a == 1">y</b><u class="c{{a}}"></u>', { a: 1 })
    const once = mount('<p>{{ ::a }}</p><i nt-text="::a"></i><b nt-if="::a == 1">y</b><u class="c{{::a}}"></u>', {
        a: 1,
    })
    ok('O5 same first render', text(normal.host) === text(once.host) && text(once.host) === '11y', text(once.host))
    ok(
        'O6 no watches for one-time bindings, watches for the normal ones',
        once.view.getWatchCount() === 0 && normal.view.getWatchCount() >= 4,
        once.view.getWatchCount() + ' / ' + normal.view.getWatchCount(),
    )

    normal.scope.a = 2
    once.scope.a = 2
    await tick()
    ok(
        'O7 a normal binding follows the change, a one-time binding keeps the first value',
        (text(normal.host) === '22' + '' && text(once.host) === '11y') ||
            (normal.host.querySelector('p').textContent === '2' &&
                once.host.querySelector('p').textContent === '1' &&
                once.host.querySelector('b') !== null),
        text(normal.host) + ' / ' + text(once.host),
    )
    ok(
        'O8 attribute interpolation with ::',
        once.host.querySelector('u').className === 'c1',
        once.host.querySelector('u').className,
    )
}

// ---- show/hide family and nt-class items
{
    const t = mount(
        '<a nt-show="::on">s</a><a nt-hide="::off">h</a><a class="x" nt-class="{\'k\': ::on, \'j\': flag}">c</a>',
        { on: true, off: false, flag: true },
    )
    const cls = t.host.querySelector('a.x')
    ok(
        'O9 nt-class item with :: is applied once, other items stay reactive',
        cls.classList.contains('k') && cls.classList.contains('j'),
    )
    const before = t.view.getWatchCount()
    const st = mount('<i style="width: ::w; color: c" nt-style="{width: ::w, color: c}"></i>', { w: '5px', c: 'red' })
    const sty = st.host.querySelector('i')
    st.scope.w = '9px'
    st.scope.c = 'blue'
    await tick()
    ok(
        'O10b nt-style: the :: item keeps its value, the normal item follows',
        sty.style.width === '5px' && sty.style.color === 'blue',
        sty.style.width + ' ' + sty.style.color,
    )
    t.scope.on = false
    t.scope.flag = false
    await tick()
    ok(
        'O10 ...the :: item keeps its class, the normal item follows',
        cls.classList.contains('k') && !cls.classList.contains('j'),
    )
    ok('O11 only the normal item created a watch', before === 1, before)
}

// ---- nt-for: rows with one-time cells cost nothing
{
    const items = Array.from({ length: 50 }, (_, i) => ({ id: i, name: 'n' + i, active: i % 2 === 0 }))
    const normal = mount('<ul><li nt-for="r in items"><span>{{ r.name }}</span><b nt-if="r.active">*</b></li></ul>', {
        items: items.map((x) => ({ ...x })),
    })
    const once = mount('<ul><li nt-for="r in items"><span>{{ ::r.name }}</span><b nt-if="::r.active">*</b></li></ul>', {
        items: items.map((x) => ({ ...x })),
    })
    ok('O12 same output for 50 rows', text(normal.host) === text(once.host), '')
    ok(
        'O13 the one-time rows only keep the list watch',
        once.view.getWatchCount() === 1 && normal.view.getWatchCount() > 100,
        once.view.getWatchCount() + ' vs ' + normal.view.getWatchCount(),
    )

    // the list itself can be one-time too
    const fixed = mount('<ul><li nt-for="r in ::items"><span>{{ ::r.name }}</span></li></ul>', {
        items: items.slice(0, 3).map((x) => ({ ...x })),
    })
    ok(
        'O14 nt-for "in ::list" renders and has no watch at all',
        fixed.host.querySelectorAll('li').length === 3 && fixed.view.getWatchCount() === 0,
        fixed.view.getWatchCount(),
    )
    fixed.scope.items.push({ id: 9, name: 'z' })
    await tick()
    ok('O15 ...and does not follow later changes', fixed.host.querySelectorAll('li').length === 3)

    // removing rows gives their watches back
    const n0 = normal.view.getWatchCount()
    normal.scope.items.splice(0, 25)
    await tick()
    ok(
        'O16 watches of removed rows are released',
        normal.view.getWatchCount() < n0 / 2 + 2 && normal.host.querySelectorAll('li').length === 25,
        n0 + ' -> ' + normal.view.getWatchCount(),
    )
}

// ---- counter
{
    const t = mount('<p nt-text="a"></p>', { a: 1 })
    const child = t.view.spawn(class {}, {})
    child._reactive.listen('a', t.scope, () => {})
    ok(
        'O17 getWatchCount adds up the contexts created from it',
        t.view.getWatchCount() === 2 && child.getWatchCount() === 1,
        t.view.getWatchCount(),
    )
    child.destroy()
    ok('O18 ...and gives the watches back on destroy', t.view.getWatchCount() === 1, t.view.getWatchCount())
    t.view.destroy()
    ok('O19 a destroyed context has no watches', t.view.getWatchCount() === 0, t.view.getWatchCount())
    const w = t.view._reactive.listen('a', t.scope, () => {})
    w()
    w()
    ok('O20 disposing a watch twice counts once', t.view._reactive.watchCount === 0, t.view._reactive.watchCount)
}

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
