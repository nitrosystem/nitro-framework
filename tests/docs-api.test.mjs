// docs/api.json, llms.txt and llms-full.txt must describe the code that really exists.
import { JSDOM } from 'jsdom'
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, dirname, resolve, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dom = new JSDOM('<!doctype html><body></body>')
globalThis.document = dom.window.document
globalThis.Node = dom.window.Node
globalThis.Element = dom.window.Element
globalThis.Event = dom.window.Event
globalThis.getComputedStyle = dom.window.getComputedStyle.bind(dom.window)
const api = await import('../src/full.js')
const { buildLlmsFull, docsInOrder } = await import('../scripts/build-docs.mjs')

let pass = 0,
    fail = 0
const ok = (n, c, e) => {
    c ? pass++ : (fail++, console.log('   ->', e))
    console.log((c ? 'PASS ' : 'FAIL ') + n)
}
const read = (p) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n')
const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort())
const diff = (a, b) =>
    `only in api.json: [${a.filter((x) => b.indexOf(x) < 0)}]  only in code: [${b.filter((x) => a.indexOf(x) < 0)}]`

const spec = JSON.parse(read('docs/api.json'))
const pkg = JSON.parse(read('package.json'))
const app = api.createApp()

// ---- api.json against the code ----
ok(
    'A1 version and name match package.json',
    spec.version === pkg.version && spec.name === pkg.name,
    `${spec.name}@${spec.version}`,
)
const names = spec.directives.map((d) => d.name)
ok(
    'A3 directives match the registered ones',
    same(names, Object.keys(app._directives)),
    diff(names, Object.keys(app._directives)),
)

for (const d of spec.directives) {
    const factory = app._directives[d.name]
    if (!factory) continue
    const def = factory(...app._resolveDependencies(factory))
    ok(
        `A4 ${d.name} priority/terminal`,
        (def.priority || 0) === d.priority && !!def.terminal === d.terminal,
        `code: ${def.priority || 0}/${!!def.terminal}`,
    )
    const needs = (factory.$inject || []).filter((x) => x !== 'app')
    ok(`A5 ${d.name} requires`, same(d.requires, needs), diff(d.requires, needs))
    ok(
        `A6 ${d.name} has its page`,
        existsSync(join(root, d.doc)) && /^# /.test(read(d.doc)) && read(d.doc).split('\n')[0] === '# ' + d.name,
        d.doc,
    )
    ok(
        `A7 ${d.name} is listed in the directives index`,
        read('docs/directives/README.md').indexOf(`[${d.name}](${d.name}.md)`) >= 0,
    )
}

const svc = spec.services.map((s) => s.name)
ok(
    'A8 services match the registered ones',
    same(svc, Object.keys(app._services)),
    diff(svc, Object.keys(app._services)),
)
for (const s of spec.services)
    ok(
        `A9 service ${s.name}: class and page`,
        app._services[s.name] && app._services[s.name].constructor.name === s.class && existsSync(join(root, s.doc)),
        s.class,
    )

const es = app._services.expressionService
ok(
    'A10 functions match',
    same(
        spec.functions.map((f) => f.name),
        Object.keys(es.functions),
    ),
    diff(
        spec.functions.map((f) => f.name),
        Object.keys(es.functions),
    ),
)
ok('A11 no built-in filters', spec.filters.length === 0 && Object.keys(es.filters).length === 0)

const methods = Object.getOwnPropertyNames(api.NitroApp.prototype).filter(
    (n) => n !== 'constructor' && n.charAt(0) !== '_',
)
const listed = spec.app.methods.map((m) => m.name)
ok('A12 NitroApp methods match', same(listed, methods), diff(listed, methods))
const appDoc = read('docs/reference/app-api.md')
ok(
    'A13 every method is in app-api.md',
    methods.every((m) => appDoc.indexOf('`' + m + '(') >= 0),
    methods.filter((m) => appDoc.indexOf('`' + m + '(') < 0).join(', '),
)

// everything api.json says "does not exist" must really not be registered
const missing = [
    'nt-else',
    'nt-switch',
    'nt-src',
    'nt-bind',
    'nt-repeat',
    'nt-submit',
    'nt-keyup',
    'nt-focus',
    'nt-element',
]
ok(
    'A14 listed non-existent directives are not registered',
    missing.every((m) => !app._directives[m] && spec.doesNotExist.indexOf(m) >= 0),
)

// ---- llms.txt / llms-full.txt ----
const llms = read('llms.txt')
const links = [...llms.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1])
const RAW = spec.docs.rawBase
const localOf = (url) => url.slice(RAW.length)
ok(
    'F1 llms.txt links use the raw base',
    links.every((l) => l.indexOf(RAW) === 0),
    links.filter((l) => l.indexOf(RAW) !== 0).join(', '),
)
ok(
    'F2 every llms.txt link exists',
    links.every((l) => existsSync(join(root, localOf(l)))),
    links.filter((l) => !existsSync(join(root, localOf(l)))).join(', '),
)

const walk = (dir) =>
    readdirSync(join(root, dir)).flatMap((n) =>
        statSync(join(root, dir, n)).isDirectory() ? walk(dir + '/' + n) : [dir + '/' + n],
    )
const pages = walk('docs').filter((p) => /\.(md|json)$/.test(p))
const missingFromIndex = pages.filter((p) => links.map(localOf).indexOf(p) < 0)
ok('F3 every file in docs/ is listed in llms.txt', missingFromIndex.length === 0, missingFromIndex.join(', '))

ok(
    'F4 llms-full.txt is up to date (run: npm run docs:build)',
    read('llms-full.txt') === buildLlmsFull(),
    'llms-full.txt differs from the generated text',
)
ok(
    'F5 llms-full.txt contains every page',
    docsInOrder().every((f) => read('llms-full.txt').indexOf(`file: ${f} `) >= 0),
)
ok(
    'F6 api.json links point to existing files',
    Object.values(spec.docs)
        .filter((v) => typeof v === 'string' && v.indexOf(RAW) === 0 && v !== RAW)
        .every((v) => existsSync(join(root, localOf(v)))),
)

// ---- code shown in the docs ----
{
    const text = read('docs/guides/extending.md')
    const block = /```js\n(function BindTitle[\s\S]*?app\.directive\('nt-title', BindTitle\))\n```/.exec(text)
    ok('C1 the directive example is in extending.md', !!block)
    if (block) {
        const a = api.createApp()
        new Function('app', block[1])(a)
        const host = document.createElement('div')
        host.innerHTML = '<span nt-title="user.name">x</span>'
        const scope = { user: { name: 'Ana' } }
        a.mount(host, scope)
        const el = host.firstChild
        const first = el.getAttribute('title')
        scope.user.name = 'Bo'
        ok(
            'C2 the documented directive works and reacts',
            first === 'Ana' && el.getAttribute('title') === 'Bo',
            first + ' / ' + el.getAttribute('title'),
        )
    }
}
{
    const a = api.createApp()
    a.function('double', (n) => n * 2)
    a.filter('upper', (value, args) => String(value).toUpperCase() + (args[0] ?? ''))
    const out = a.interpolate("{{ double(qty) }} {{ name | upper:'!' }}", { qty: 4, name: 'ana' })
    ok('C3 documented function and filter examples', out === '8 ANA!', out)
}
{
    const ds = app._services.dateService
    ok(
        'C5 DateService examples',
        ds.format('2026-12-01', 'DD MMM YYYY') === '01 Dec 2026' &&
            ds.format('2026-12-01 14:30', 'HH:mm', { digits: 'latn' }) === '14:30',
    )
    ok(
        'C6 ExpressionService examples',
        es.evaluateExpression('qty * price', { qty: 2, price: 5 }) === 10 &&
            es.evaluateCondition('age >= 18 && !banned', { age: 20 }) === true &&
            JSON.stringify(es.extractPropertyPaths('user.name + suffix')) === '["user.name","suffix"]',
        JSON.stringify(es.extractPropertyPaths('user.name + suffix')),
    )
}
{
    // the component example of components.md
    class ChartController {
        constructor(app, expressionService) {
            this.app = app
            this.hasService = !!expressionService
        }
        $onInit() {
            this.title = 'Sales: ' + this.label
        }
    }
    const view = app.spawn({ controller: ChartController, bindings: ['label'] }, { label: 'Q4' })
    ok(
        'C7 spawn example',
        view.controller.label === 'Q4' &&
            view.controller.title === 'Sales: Q4' &&
            view.controller.app === view &&
            view.controller.hasService,
    )
    view.destroy()
    let message = ''
    try {
        app.spawn({ controller: ChartController, bindings: ['nope'] }, { label: 'x' })
    } catch (e) {
        message = e.message
    }
    ok('C8 missing binding message', message === 'spawn(): binding "nope" was not provided.', message)
}
{
    class Mine extends api.HtmlSanitizer {
        constructor() {
            super()
            this.allowedTags.add('details')
            this.allowedTags.add('summary')
            this.allowedAttributes['*'].add('role')
        }
    }
    const a = api.createApp().service('htmlSanitizer', Mine)
    const host = document.createElement('div')
    host.innerHTML = '<div nt-html="t"></div>'
    a.mount(host, { t: '<details role="x"><summary>s</summary>d</details>' })
    ok(
        'C9 sanitizer subclass example',
        host.querySelector('details') && host.querySelector('details').getAttribute('role') === 'x',
    )
}

// ---- services in api.json ----
for (const sv of spec.services) {
    const inst = app._services[sv.name]
    const methods = Object.getOwnPropertyNames(inst.constructor.prototype).filter(
        (n) => n !== 'constructor' && n.charAt(0) !== '_',
    )
    ok(
        `S1 ${sv.name}: methods in api.json match the class`,
        same(
            sv.methods.map((m) => m.name),
            methods,
        ),
        diff(
            sv.methods.map((m) => m.name),
            methods,
        ),
    )
    const fields = Object.keys(inst).filter((k) => k.charAt(0) !== '_')
    ok(`S2 ${sv.name}: fields in api.json match the instance`, same(sv.fields, fields), diff(sv.fields, fields))
}

// ---- exact behaviour written in app-api.md / cheatsheet-api.md ----
{
    const a = api.createApp()
    const es2 = a._services.expressionService
    const s = { a: 1, o: { b: 2 }, list: [1], v: 0 }

    const calls = []
    const stop = a.watch('a', s, (n, o) => calls.push([n, o]))
    ok('B1 watch is not called at registration', calls.length === 0)
    s.a = 2
    s.a = 2
    ok('B2 watch is called only when the value changes', JSON.stringify(calls) === '[[2,1]]', JSON.stringify(calls))
    a.notify('a', s)
    ok(
        'B3 notify calls the listeners even if the value is the same',
        calls.length === 2 && calls[1][0] === 2 && calls[1][1] === 2,
        JSON.stringify(calls),
    )
    stop()
    s.a = 3
    ok('B4 the function returned by watch stops it', calls.length === 2 && a.getWatchCount() === 0)

    const byExpr = []
    a.watch('a + 1', s, (n) => byExpr.push(n))
    s.a = 10
    ok('B5 watch takes a path, an expression never fires', byExpr.length === 0)

    const nested = []
    a.watch('o.b', s, (n, o) => nested.push([n, o]))
    s.o.b = 5
    s.o = { b: 6 }
    ok('B6 a watch on o.b fires when o is replaced', JSON.stringify(nested) === '[[5,2],[6,5]]', JSON.stringify(nested))

    const late = []
    a.watch('x.y.z', s, (n) => late.push(n))
    s.x = { y: { z: 1 } }
    ok('B7 a path that did not exist fires when it appears', JSON.stringify(late) === '[1]', JSON.stringify(late))

    const arr = []
    a.watch('list', s, (n) => arr.push(n.length))
    s.list.push(2)
    s.list = [9, 9, 9]
    ok(
        'B8 an array watch fires for push and for replacing the array',
        JSON.stringify(arr) === '[2,3]',
        JSON.stringify(arr),
    )

    const seen = []
    a.watch('m', s, (n) => seen.push(n))
    s.m = 1
    a.updateModel('m', 2, s)
    ok('B9 updateModel notifies the listeners', JSON.stringify(seen) === '[1,2]' && s.m === 2)
    a.updateModel('nope.deep', 1, s)
    ok('B10 updateModel does nothing when a part of the path is missing', !('nope' in s))

    const ref = a.resolvePropReference('o.b', s)
    const miss = a.resolvePropReference('q.w', s)
    ok(
        'B11 resolvePropReference gives { parent, key } or no parent',
        ref.key === 'b' && ref.parent === s.o && !miss.parent,
    )

    const root = { v: 1 }
    const life = a.createScopeLife(root)
    const child = Object.create(root)
    const hits = []
    a.watch('v', child, (n) => hits.push(n))
    root.v = 2
    life()
    root.v = 3
    ok(
        'B12 a scope life releases the watches of its child scopes',
        JSON.stringify(hits) === '[2]',
        JSON.stringify(hits),
    )

    ok('B13 watchTemplate returns nothing', a.watchTemplate('v={{ a }}', s, () => {}) === undefined)

    ok(
        'B14 evaluateExpression: falsy input is returned as it is, whitespace-only gives undefined',
        es2.evaluateExpression('', {}) === '' &&
            es2.evaluateExpression(null, {}) === null &&
            es2.evaluateExpression('  ', {}) === undefined,
    )
    ok(
        'B15 evaluateCondition: empty, missing and failing give false',
        es2.evaluateCondition('', {}) === false &&
            es2.evaluateCondition(null, {}) === false &&
            es2.evaluateCondition('a.b.c', {}) === false &&
            es2.evaluateCondition('x', { x: 'yes' }) === true,
    )
    ok(
        'B16 extractPropertyPaths: one-time gives [] and functions are not paths',
        JSON.stringify(es2.extractPropertyPaths('::a')) === '[]' &&
            JSON.stringify(es2.extractPropertyPaths("fn(a, b.c) + 'x' | f:1")) === '["a","b.c"]',
    )
}

// ---- the directive and component recipes are real code ----
const jsBlock = (file, start) => {
    const m = new RegExp('```js\\n(' + start + '[\\s\\S]*?)\\n```').exec(read(file))
    return m && m[1]
}
const mountHtml = (a, html, scope) => {
    const host = document.createElement('div')
    host.innerHTML = html
    document.body.appendChild(host)
    return { host, view: a.mount(host, scope) }
}
{
    const code = jsBlock(
        'docs/cheatsheet-api.md',
        'function BindTitle\\(app, expressionService\\) \\{\\n    return \\{',
    )
    ok('D1 the directive skeleton is in cheatsheet-api.md', !!code)
    if (code) {
        const a = api.createApp()
        new Function('app', code)(a)
        const scope = { user: { name: 'Ana' } }
        const { host } = mountHtml(a, '<span nt-title="user.name">x</span>', scope)
        const first = host.firstChild.getAttribute('title')
        scope.user.name = 'Bo'
        ok('D2 the skeleton works and reacts', first === 'Ana' && host.firstChild.getAttribute('title') === 'Bo')
    }
}
{
    const a = api.createApp()
    for (const [name, start] of [
        ['image', 'function BindImage'],
        ['badge', 'function BindBadge'],
        ['toggle', 'function BindToggle'],
        ['repeat', 'function BindRepeat'],
    ]) {
        const code = jsBlock('docs/guides/writing-directives.md', start)
        ok(`D3 writing-directives.md has the ${name} example`, !!code)
        if (code) new Function('app', 'document', code)(a, document)
    }

    const sb = { unread: 12 }
    const b = mountHtml(a, '<span app-badge="unread" max="9"></span>', sb)
    const span = b.host.firstChild
    const t1 = [span.textContent, span.hidden]
    sb.unread = 3
    const t2 = [span.textContent, span.hidden]
    sb.unread = 0
    ok(
        'D4 app-badge: 9+, then 3, then hidden at 0',
        t1.join() === '9+,false' && t2.join() === '3,false' && span.hidden === true,
        [t1, t2, span.hidden].join(' | '),
    )

    // image: nt-image-like directive from the docs
    const imgHtml = (opts) => `<img app-image="doctor.photo"${opts === null ? '' : ' image-options="' + opts + '"'}>`
    const sd = { doctor: { photo: 'xxx.jpg' } }
    const srcOf = (opts, scope = { doctor: { photo: 'xxx.jpg' } }) =>
        mountHtml(a, imgHtml(opts), scope).host.firstChild.getAttribute('src')
    ok(
        'D3a thumbnail true gives the thumbnail address',
        srcOf('{thumbnail:true,w:50,h:50}') === '/thumbnail?file=xxx.jpg&w=50&h=50',
        srcOf('{thumbnail:true,w:50,h:50}'),
    )
    ok(
        'D3b thumbnail false, null, missing or broken gives the plain file',
        srcOf('{thumbnail:false,w:50}') === 'xxx.jpg' &&
            srcOf('{thumbnail:null}') === 'xxx.jpg' &&
            srcOf(null) === 'xxx.jpg' &&
            srcOf('{oops') === 'xxx.jpg',
    )
    ok('D3c no file removes src', srcOf('{thumbnail:true,w:50,h:50}', { doctor: {} }) === null)
    const imgMount = mountHtml(a, imgHtml('{thumbnail:true,w:50,h:50}'), sd)
    const imgEl = imgMount.host.firstChild
    sd.doctor.photo = 'b/c.png'
    ok(
        'D3d the address follows the data (and the element is the same one)',
        imgEl.getAttribute('src') === '/thumbnail?file=b%2Fc.png&w=50&h=50' && imgMount.host.firstChild === imgEl,
        imgEl.getAttribute('src'),
    )

    const st = { menu: { open: false } }
    const t = mountHtml(a, '<button app-toggle="menu.open">m</button><p nt-show="menu.open">menu</p>', st)
    const p = t.host.querySelector('p')
    const before = p.style.display
    t.host.querySelector('button').click()
    ok(
        'D5 app-toggle flips the value and the page follows',
        before === 'none' && st.menu.open === true && p.style.display === '',
        before + ' / ' + p.style.display,
    )
    t.host.querySelector('button').click()
    ok('D6 app-toggle flips it back', st.menu.open === false && p.style.display === 'none')

    const sr = { n: 2 }
    const r = mountHtml(a, '<i app-repeat="n">{{ index }}</i>', sr)
    const text = () =>
        Array.from(r.host.querySelectorAll('i'))
            .map((i) => i.textContent)
            .join('')
    const r1 = text()
    sr.n = 3
    const r2 = text()
    sr.n = 1
    const r3 = text()
    const fresh = mountHtml(a, '<i app-repeat="n">{{ index }}</i>', { n: 1 })
    ok('D7 app-repeat builds, grows and shrinks', r1 === '01' && r2 === '012' && r3 === '0', [r1, r2, r3].join(' | '))
    ok(
        'D8 app-repeat releases the watches of removed rows (no leak)',
        r.view.getWatchCount() === fresh.view.getWatchCount(),
        r.view.getWatchCount() + ' vs ' + fresh.view.getWatchCount(),
    )
    r.view.destroy()
    sr.n = 5
    ok('D9 after destroy nothing changes', text() === '0' && r.view.getWatchCount() === 0)
}
{
    const a = api.createApp()
    const code = jsBlock('docs/guides/writing-components.md', 'class RuleListController')
    ok('K1 writing-components.md has the rule list example', !!code)
    if (code) {
        const [pre, post] = code.split('\ndata.age = 20')
        const list = document.createElement('ul')
        const { view, data } = new Function('app', 'document', 'list', pre + '\nreturn { view, data }')(
            a,
            document,
            list,
        )
        const items = () =>
            Array.from(list.children)
                .map((li) => li.textContent)
                .join('|')
        const k1 = items()
        data.age = 20
        const k2 = items()
        data.name = 'x'
        const k3 = items()
        ok(
            'K2 the component evaluates rule expressions and follows the data',
            k1 === 'Must be an adult|Name is required' && k2 === 'Name is required' && k3 === '',
            [k1, k2, k3].join(' || '),
        )
        ok('K3 the example ends with view.destroy()', /view\.destroy\(\)/.test(post))
        view.destroy()
        data.age = 5
        ok('K4 after destroy it no longer listens', items() === '' && view.getWatchCount() === 0)
    }
}
{
    const code = jsBlock('docs/guides/writing-components.md', 'class SizeController')
    ok('K5 writing-components.md has the resize example', !!code)
    if (code) {
        const added = []
        const removed = []
        const fakeWindow = {
            addEventListener: (t, f) => added.push([t, f]),
            removeEventListener: (t, f) => removed.push([t, f]),
        }
        const Size = new Function('window', code + '\nreturn SizeController')(fakeWindow)
        const view = api.createApp().spawn(Size, { element: document.createElement('div') })
        view.destroy()
        ok(
            'K6 $onDestroy removes the window listener it added',
            added.length === 1 && removed.length === 1 && added[0][0] === 'resize' && added[0][1] === removed[0][1],
        )
    }
}
{
    const code = jsBlock('docs/guides/writing-components.md', 'class ParentController')
    ok('K7 writing-components.md has the parent/child example', !!code)
    if (code) {
        const { ParentController, ChildController } = new Function(
            code + '\nreturn { ParentController, ChildController }',
        )()
        const a = api.createApp()
        const pv = a.spawn(ParentController)
        pv.controller.child.controller.pick(5)
        const child = pv.controller.child
        pv.destroy()
        ok(
            'K8 a callback in locals reaches the parent and destroying the parent destroys the child',
            pv.controller.picked === 5 && child._destroyed === true,
        )
    }
}

// ---- modules and entries in api.json ----
{
    const { createApp: createCore } = await import('../src/core.js')
    for (const m of spec.modules) {
        const a = createCore()
        const before = {
            d: Object.keys(a._directives),
            s: Object.keys(a._services),
            f: Object.keys(a._services.expressionService.functions),
        }
        if (m.name !== 'core') a.use((await import(`../src/modules/${m.name}/index.js`)).default)
        const d = Object.keys(a._directives).filter((x) => before.d.indexOf(x) < 0)
        const sv = Object.keys(a._services).filter((x) => before.s.indexOf(x) < 0)
        const f = Object.keys(a._services.expressionService.functions).filter((x) => before.f.indexOf(x) < 0)
        ok(`M1 module ${m.name}: directives`, same(d, m.directives), diff(d, m.directives))
        ok(
            `M2 module ${m.name}: services (besides the core one)`,
            same(
                sv,
                m.services.filter((x) => x !== 'expressionService'),
            ),
            diff(sv, m.services),
        )
        ok(`M3 module ${m.name}: functions`, same(f, m.functions), diff(f, m.functions))
    }
    const files = {
        'nitro-framework/core': '../src/core.js',
        'nitro-framework/full': '../src/full.js',
    }
    for (const m of ['basic', 'display', 'form', 'date', 'html', 'compile'])
        files['nitro-framework/' + m] = `../src/modules/${m}/index.js`
    for (const [entry, file] of Object.entries(files)) {
        const mod = await import(file)
        const names = Object.keys(mod).filter((k) => k !== 'default')
        ok(
            `M4 entry ${entry}: exports match api.json`,
            same(names, spec.entries[entry].exports),
            diff(names, spec.entries[entry].exports),
        )
        if (spec.entries[entry].default)
            ok(`M5 entry ${entry}: default export is install(app)`, typeof mod.default === 'function')
    }
    for (const d of spec.directives) {
        const page = read(d.doc)
        ok(
            `M6 ${d.name}: the Setup section names its module and shows the import and use`,
            page.indexOf('\n## Setup\n') >= 0 &&
                page.indexOf("import { createApp } from 'nitro-framework/core'") >= 0 &&
                page.indexOf(`import ${d.module} from 'nitro-framework/${d.module}'`) >= 0 &&
                page.indexOf(`.use(${d.module})`) >= 0,
            d.doc,
        )
    }
    ok(
        'M7 every package.json export resolves',
        Object.entries(pkg.exports).every(([k, v]) => v.indexOf('./src/') !== 0 || existsSync(join(root, v))),
        '',
    )
    ok(
        'M8 package.json exports match the entries of api.json',
        same(
            Object.keys(pkg.exports)
                .filter((k) => k.indexOf('./dist') < 0 && k !== './package.json' && k !== '.')
                .map((k) => 'nitro-framework/' + k.slice(2)),
            Object.keys(spec.entries).filter((k) => k !== 'nitro-framework'),
        ),
    )
    let rootMessage = ''
    try {
        await import('../src/index.js')
    } catch (e) {
        rootMessage = e.message
    }
    ok(
        'M9 the root entry has no default and says so',
        pkg.exports['.'] === './src/index.js' && rootMessage.indexOf('nitro-framework/core') >= 0,
        rootMessage,
    )
}
{
    // the sanitizer example of html-sanitizer-service.md
    const text = read('docs/services/html-sanitizer-service.md')
    const block =
        /```js\n(import \{ createApp \} from 'nitro-framework\/core'\nimport html, \{ HtmlSanitizer \}[\s\S]*?)\n```/.exec(
            text,
        )
    ok('C10 html-sanitizer-service.md has the subclass example', !!block)
    if (block) {
        const { createApp: createCore } = await import('../src/core.js')
        const html = (await import('../src/modules/html/index.js')).default
        const code = block[1].replace(/^import .*\n/gm, '').replace(/\nconst app = /, '\nreturn ')
        const a = new Function('createApp', 'html', 'HtmlSanitizer', code)(createCore, html, api.HtmlSanitizer)
        const host = document.createElement('div')
        host.innerHTML = '<div nt-html="t"></div>'
        a.mount(host, { t: '<details role="x"><summary>s</summary>d</details>' })
        ok(
            'C11 the documented sanitizer subclass works',
            !!host.querySelector('details') && host.querySelector('details').getAttribute('role') === 'x',
        )
    }
}

// ---- troubleshooting.md only says what really happens ----
{
    const text = read('docs/guides/troubleshooting.md')
    let message = ''
    try {
        api.createApp().mount('#nope', {})
    } catch (e) {
        message = e.message
    }
    ok(
        'R1 the "element was not found" message is the real one',
        message === 'mount(): element "#nope" was not found.' &&
            text.indexOf('mount(): element "#app" was not found.') >= 0,
        message,
    )

    let fnMessage = ''
    try {
        api.createApp().function('double', 5)
    } catch (e) {
        fnMessage = e.message
    }
    ok(
        'R2 the "must be a function" message is the real one',
        fnMessage === 'function "double" must be a function.' &&
            text.indexOf('function "double" must be a function.') >= 0,
        fnMessage,
    )

    const root2 = document.createElement('div')
    root2.innerHTML = '<p id="inside">{{ a }}</p>'
    const outside = document.createElement('p')
    outside.textContent = 'x {{ a }}'
    document.body.appendChild(outside)
    document.body.appendChild(root2)
    api.createApp().mount(root2, { a: 1 })
    ok(
        'R3 text outside the mounted element stays raw',
        outside.textContent === 'x {{ a }}' && root2.textContent === '1',
    )

    const scope = { items: [1, 2] }
    const r = document.createElement('div')
    r.innerHTML = '<i nt-for="x in items">{{ x }}</i>'
    api.createApp().mount(r, scope)
    scope.items[0] = 9
    ok('R4 assigning by index is not detected', r.textContent === '12')

    const w = document.createElement('div')
    w.innerHTML = '<b nt-class="{active: on}"></b>'
    api.createApp().mount(w, { on: true })
    ok('R5 nt-class without single quotes does nothing', w.firstChild.className === '')

    for (const heading of [
        'A directive does nothing',
        'is shown as text on the page',
        'Failed to resolve module specifier',
        'The page does not update',
        'Two engines on one page',
    ]) {
        ok(`R6 troubleshooting has "${heading}"`, text.indexOf(heading) >= 0)
    }
}

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
