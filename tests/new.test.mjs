import { JSDOM } from 'jsdom'
import { readFileSync, readdirSync, statSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

process.chdir(dirname(fileURLToPath(import.meta.url))) // relative paths below are relative to tests/
const dom = new JSDOM('<!doctype html><body></body>')
globalThis.document = dom.window.document
globalThis.Node = dom.window.Node
globalThis.Element = dom.window.Element
globalThis.getComputedStyle = dom.window.getComputedStyle.bind(dom.window)
const { NitroApp } = await import('../src/app.js')
const { ExpressionService } = await import('../src/services/expression.service.js')
const { GlobalService } = await import('../src/services/global.service.js')
const { BindText } = await import('../src/directives/content/nt-text.directive.js')
let pass = 0,
    fail = 0
const ok = (n, c, e) => {
    c ? pass++ : (fail++, console.log('   ->', e))
    console.log((c ? 'PASS ' : 'FAIL ') + n)
}
const mk = () => {
    const a = new NitroApp()
    a.service('globalService', GlobalService)
    a.service('expressionService', ExpressionService)
    a.directive('nt-text', BindText)
    return a
}
const mount = (root, html, scope) => {
    const app = root.createIsolatedContext()
    const h = document.createElement('div')
    h.innerHTML = html
    document.body.appendChild(h)
    app.detectElements(h, scope, null, true)
    return { app, host: h }
}

// functions registry
{
    const root = mk()
    ok('F1 app.function returns app (chainable)', root.function('add', (a, b) => a + b) === root)
    let threw = false
    try {
        root.function('x', 42)
    } catch (e) {
        threw = e instanceof TypeError
    }
    ok('F2 non-function is rejected', threw)
    const scope = { a: 1, b: 2 }
    const { host } = mount(root, `<p>{{ add(a, b) }}</p><i nt-text="add(a, 10)"></i>`, scope)
    ok(
        'F3 usable in {{ }} and nt-text',
        host.querySelector('p').textContent === '3' && host.querySelector('i').textContent === '11',
    )
    scope.a = 5
    ok('F4 reactive through function arguments', host.querySelector('p').textContent === '7')
    root.function('twice', (x) => x * 2) // registered later, after startup
    const { host: h2 } = mount(root, `<p>{{ twice(a) }}</p>`, { a: 4 })
    ok('F5 can be injected after startup, shared by every context', h2.querySelector('p').textContent === '8')
}
// encapsulation: no free helpers leak, app.js declares only the class
{
    const src = readFileSync('../src/app.js', 'utf8')
    ok('C2 app.js has no top-level helper functions or registries', !/^function\s|^const\s+\w+\s*=\s*new\s/m.test(src))
    const m = await import('../src/core/reactivity/reactive-engine.js')
    ok('C3 engine exports only ReactiveEngine', Object.keys(m).join() === 'ReactiveEngine')
}
// the same object observed from two contexts keeps working in both
{
    const root = mk()
    const scope = { x: 1 }
    const a = root.createIsolatedContext(),
        b = root.createIsolatedContext()
    let ca = 0,
        cb = 0
    a.watch('x', scope, () => ca++)
    b.watch('x', scope, () => cb++)
    scope.x = 2
    ok('S1 shared object notifies listeners of both contexts', ca === 1 && cb === 1)
    a.destroy()
    scope.x = 3
    ok('S2 destroying one context leaves the other alive', ca === 1 && cb === 2)
}
console.log(`\n${pass} passed, ${fail} failed`)
