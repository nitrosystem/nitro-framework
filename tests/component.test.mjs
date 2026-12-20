// A component is a controller built in its own child context (app.spawn): one controller per element.
// The test uses a tiny component of its own, so the core knows nothing about any real component.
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

// A list component: it reads `source` from the scope, keeps its own view of it in `model.items`
// and gives the template one handler through `model.$ctrl`.
class ListController {
    constructor(app) {
        this.app = app
        this.events = []
    }

    $onInit() {
        this.events.push('init:' + (this.model ? 'bound' : 'unbound'))

        this.model.$ctrl = this
        this.app.watch('source', this.scope, (value) => this.process(value))
        this.process(this.scope.source)
    }

    $onDestroy() {
        this.events.push('destroy')
        if (this.model.$ctrl === this) this.model.$ctrl = null
    }

    process(rows) {
        this.model.items = (rows ?? []).map((r) => ({ ...r, done: false }))
    }

    toggle(item) {
        item.done = !item.done
    }
}
ListController.$inject = ['app']

const ListComponent = {
    bindings: ['scope', 'model', 'element'],
    controller: ListController,
}

const template = `<ul><li nt-for="item in model.items"><span nt-text="item.name"></span><button nt-click="model.$ctrl.toggle(item)"></button><i nt-class="{'done': item.done}"></i></li></ul>`

const root = createApp()
const tick = () => new Promise((r) => setTimeout(r, 5))

function setup() {
    const scope = { source: [{ name: 'one' }, { name: 'two' }, { name: 'three' }], model: {} }
    const host = document.createElement('div')
    host.innerHTML = template
    document.body.appendChild(host)

    const moduleApp = root.createIsolatedContext()
    root.mount(host, scope, { context: moduleApp })

    const spawn = () => moduleApp.spawn(ListComponent, { scope, model: scope.model, element: host })
    return { scope, host, moduleApp, spawn }
}
const items = (t) => t.host.querySelectorAll('li').length

{
    const t = setup()
    const view = t.spawn()
    await tick()
    const c = view.controller

    ok(
        'C1 spawn builds the controller in its own context, with DI',
        c.app === view && view !== t.moduleApp && view._parent === t.moduleApp,
    )
    ok('C2 bindings are on the controller before $onInit', c.events[0] === 'init:bound')
    ok('C3 the template renders one row per item', items(t) === 3, items(t))

    t.host.querySelector('button').click()
    await tick()
    ok(
        'C4 the template reaches the controller through model.$ctrl and `this` is kept',
        t.scope.model.items[0].done === true,
    )
    ok('C5 ...and the template follows the change', t.host.querySelector('li i').classList.contains('done'))

    t.scope.source = [{ name: 'nine' }]
    await tick()
    ok('C6 the watch made in $onInit works', items(t) === 1 && t.scope.model.items[0].name === 'nine', items(t))

    view.destroy()
    ok('C7 destroy runs $onDestroy', c.events.at(-1) === 'destroy' && t.scope.model.$ctrl === null)
    t.scope.source = [{ name: 'ten' }, { name: 'eleven' }]
    await tick()
    ok(
        'C8 after destroy its watch is gone',
        t.scope.model.items.length === 1 && t.scope.model.items[0].name === 'nine',
        t.scope.model.items.length,
    )
}

// re-creating a component (for example when its element is shown again) must not pile up watches
{
    const t = setup()
    const counts = []
    let view
    for (let i = 0; i < 6; i++) {
        view?.destroy()
        view = t.spawn()
        counts.push(view._reactive.listenerCount)
    }
    ok(
        'C9 one watch per component, no growth after re-creating it 6 times',
        counts.every((n) => n === 1),
        counts.join(),
    )
    ok(
        'C10 destroyed components leave nothing in the parent context',
        t.moduleApp._children.size === 1,
        t.moduleApp._children.size,
    )
    ok('C11 getWatchCount counts the components too', t.moduleApp.getWatchCount() >= 1 + 3, t.moduleApp.getWatchCount())
}

// the parent context owns its components
{
    const t = setup()
    const view = t.spawn()
    await tick()
    t.moduleApp.destroy()
    ok(
        'C12 destroying the parent destroys its components',
        view._destroyed === true && view.controller.events.at(-1) === 'destroy',
    )
    ok('C13 and the parent has no watch left', t.moduleApp.getWatchCount() === 0, t.moduleApp.getWatchCount())
}

// errors and options
{
    const t = setup()

    class Bad {
        $onInit() {
            throw new Error('boom')
        }
    }
    let thrown
    try {
        t.moduleApp.spawn(Bad)
    } catch (e) {
        thrown = e
    }
    ok(
        'C14 a failing $onInit is thrown to the caller and leaves no context behind',
        thrown?.message === 'boom' && t.moduleApp._children.size === 0,
        thrown?.message + ' / ' + t.moduleApp._children.size,
    )

    class NoHooks {
        constructor(app) {
            this.app = app
        }
    }
    NoHooks.$inject = ['app']
    const v = t.moduleApp.spawn(NoHooks)
    v.destroy()
    v.destroy()
    ok('C15 hooks are optional and destroy() can be called twice', v.controller.app === v)

    let err
    try {
        t.moduleApp.spawn({ bindings: ['modle'], controller: ListController }, { model: {} })
    } catch (e) {
        err = e
    }
    ok(
        'C16 a binding that was not provided throws (typo) and leaves no context behind',
        /modle/.test(err?.message) && t.moduleApp._children.size === 0,
        err?.message,
    )

    const cls = t.moduleApp.spawn(NoHooks, {})
    ok('C17 a plain class works too (no bindings)', cls.controller.app === cls)
}

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
