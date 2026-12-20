// Several modules (contexts) on one page, each with its own controller and scope.
// The app is only the infrastructure: what belongs to one module must never reach another one.
import { JSDOM } from 'jsdom'

const dom = new JSDOM('<!doctype html><body></body>')
globalThis.document = dom.window.document
globalThis.Node = dom.window.Node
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

class Controller {
    constructor(app, expressionService) {
        this.app = app
        this.expressionService = expressionService
    }
}
Controller.$inject = ['app', 'expressionService']

const root = createApp()
root.controller('ctrl', Controller)

function mountModule(html, scope) {
    const host = document.createElement('div')
    host.innerHTML = html
    document.body.appendChild(host)
    const context = root.createIsolatedContext()
    const controller = context.create('ctrl')
    root.mount(host, scope, { context, controller })
    return { host, context, controller, scope }
}
const text = (host) => host.textContent.replace(/\s+/g, '')

const NESTED =
    '<p nt-text="title"></p><ul><li nt-for="g in groups"><span nt-text="g.name"></span><i nt-for="m in g.items" nt-text="m"></i></li></ul>'
const mk = (title, name, items) => ({ title, groups: [{ name, items }] })

// ---- two modules, two separate scopes, same template with nested loops
const A = mountModule(NESTED, mk('A', 'g1', ['a', 'b']))
const B = mountModule(NESTED, mk('B', 'h1', ['x']))
ok(
    'M1 both modules render their own data',
    text(A.host) === 'Ag1ab' && text(B.host) === 'Bh1x',
    text(A.host) + ' / ' + text(B.host),
)

const bBefore = B.host.innerHTML
A.scope.title = 'A2'
A.scope.groups[0].items.push('c')
A.scope.groups.push({ name: 'g2', items: ['z'] })
ok('M2 changes in A reach A (title, nested push, new group)', text(A.host) === 'A2g1abcg2z', text(A.host))
ok('M3 ... and B is not touched at all', B.host.innerHTML === bBefore, B.host.innerHTML)

// ---- injection: every controller gets its OWN context as "app", services are shared
ok(
    'M4 "app" in a controller is its own context, not the root and not another module',
    A.controller.app === A.context && B.controller.app === B.context && A.context !== B.context && A.context !== root,
)
ok(
    'M5 services are the same instances everywhere',
    A.controller.expressionService === B.controller.expressionService && A.context._services === root._services,
)

// ---- notify / listen stay inside the module that asks
let hitsB = 0
B.context.watch('title', B.scope, () => hitsB++)
A.context.notify('title', A.scope)
ok('M6 notify in A does not wake a listener of B', hitsB === 0, hitsB)

// ---- module events are private to the module
let ea = 0,
    eb = 0
A.context.on('saved', () => ea++)
B.context.on('saved', () => eb++)
A.context.broadcast('saved')
ok('M7 an event of A is not delivered to B', ea === 1 && eb === 0, ea + ',' + eb)

// ---- data that two modules really share is shared (that is the data, not the app)
const shared = { label: 'L' }
const C = mountModule('<p nt-text="shared.label"></p>', { shared })
const D = mountModule('<p nt-text="shared.label"></p>', { shared })
shared.label = 'L2'
ok(
    'M8 one object used by two modules updates both',
    text(C.host) === 'L2' && text(D.host) === 'L2',
    text(C.host) + text(D.host),
)

// ---- removing one module leaves the others fully working
C.context.destroy()
shared.label = 'L3'
ok(
    'M9 after destroy(C): C stays as it was, D keeps updating',
    text(C.host) === 'L2' && text(D.host) === 'L3',
    text(C.host) + text(D.host),
)

A.context.destroy()
A.scope.title = 'A3'
A.scope.groups[0].items.push('d')
B.scope.title = 'B2'
B.scope.groups[0].items.push('y')
B.scope.groups.push({ name: 'h2', items: ['w'] })
ok(
    'M10 after destroy(A): A is frozen, B (nested loops) still reacts',
    text(A.host) === 'A2g1abcg2z' && text(B.host) === 'B2h1xyh2w',
    text(A.host) + ' / ' + text(B.host),
)

// ---- the same expression gives different results in different scopes (the shared compile cache is pure)
const es = A.controller.expressionService
ok(
    'M11 one expression, two scopes, two results',
    es.evaluateExpression('a + b', { a: 1, b: 2 }) === 3 && es.evaluateExpression('a + b', { a: 10, b: 20 }) === 30,
)

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
