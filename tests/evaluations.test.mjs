import { JSDOM } from 'jsdom'
const dom = new JSDOM('<!doctype html><body></body>')
globalThis.document = dom.window.document
globalThis.Node = dom.window.Node
globalThis.Element = dom.window.Element
globalThis.getComputedStyle = dom.window.getComputedStyle.bind(dom.window)
dom.window.Element.prototype.setHTMLUnsafe = function (h) {
    this.innerHTML = h
}
globalThis.requestAnimationFrame = (f) => setTimeout(f, 0)
const { createApp } = await import('../src/index.js')
const cases = {
    'nt-text': `<span nt-text="u.name"></span>`,
    'nt-html': `<span nt-html="u.name"></span>`,
    'nt-model': `<input nt-model="u.name">`,
    'nt-compile': `<div nt-compile="u.name"></div>`,
    'nt-date': `<span nt-date="d" format="YYYY"></span>`,
    'nt-link': `<a nt-link="u.name"></a>`,
    'nt-class': `<i nt-class="{'on': flag}"></i>`,
    'nt-style': `<i nt-style="{'width': w + 'px'}"></i>`,
    'nt-show': `<i nt-show="flag"></i>`,
    'nt-hide': `<i nt-hide="flag"></i>`,
    'nt-disabled': `<i nt-disabled="flag"></i>`,
    'nt-readonly': `<i nt-readonly="flag"></i>`,
    'nt-maxlength': `<input nt-maxlength="w">`,
    'nt-if (true)': `<i nt-if="flag"></i>`,
    'nt-if (false)': `<i nt-if="!flag"></i>`,
    'nt-for': `<ul><li nt-for="x in list">{{ x }}</li></ul>`,
    'nt-for track': `<ul><li nt-for="x in list track by x">x</li></ul>`,
    'nt-click': `<button nt-click="go()"></button>`,
    'nt-change': `<input nt-change="go()">`,
    '{{ text }}': `<p>{{ u.name }}</p>`,
    '{{ attr }}': `<p title="{{ u.name }}"></p>`,
}
// Max number of evaluations allowed while mounting one element (expression + condition calls together).
// nt-for (classic) also evaluates the {{ }} of every row: 1 for the list + 1 per row.
const MAX = { 'nt-for': 3 }

let pass = 0,
    fail = 0
const ok = (n, c, extra) => {
    c ? pass++ : (fail++, console.log('   ->', extra))
    console.log((c ? 'PASS ' : 'FAIL ') + n)
}

for (const [name, html] of Object.entries(cases)) {
    const app = createApp()
    const es = app._services.expressionService
    let calls = 0
    const e0 = es.evaluateExpression.bind(es),
        c0 = es.evaluateCondition.bind(es)
    es.evaluateExpression = (...a) => (calls++, e0(...a))
    es.evaluateCondition = (...a) => (calls++, c0(...a))
    const scope = {
        u: { name: '/x' },
        flag: true,
        w: 5,
        d: '2026-01-01',
        list: [1, 2],
        go() { },
    }
    const h = document.createElement('div')
    h.innerHTML = html
    document.body.appendChild(h)
    app.mount(h, scope)
    const max = MAX[name] ?? 1
    ok(`${name} evaluates at most ${max} time(s) while mounting`, calls <= max, `${calls} calls`)
}

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
