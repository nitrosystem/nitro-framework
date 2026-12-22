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
const api = await import('../src/index.js')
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
ok('A2 exports match src/index.js', same(spec.exports, Object.keys(api)), diff(spec.exports, Object.keys(api)))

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
    const gs = app._services.globalService
    const ds = app._services.dateService
    const gsMethods = Object.getOwnPropertyNames(api.GlobalService.prototype).filter((n) => n !== 'constructor')
    ok(
        'C4 GlobalService has exactly the two methods the directives use',
        same(gsMethods, ['isElementVisible', 'nextAnimationFrame']),
        gsMethods.join(', '),
    )
    ok('C4a isElementVisible is false for a non-element', gs.isElementVisible(null) === false)

    // the subclass example of global-service.md
    const text = read('docs/services/global-service.md')
    const block = /```js\n(import \{ createApp, GlobalService \} from 'nitro-framework'[\s\S]*?)\n```/.exec(text)
    ok('C4b the subclass example is in global-service.md', !!block)
    if (block) {
        const code = block[1].replace(/^import .*\n/, '').replace(/\nconst app = /, '\nreturn ')
        const a = new Function('createApp', 'GlobalService', code)(api.createApp, api.GlobalService)
        const host = document.createElement('div')
        host.innerHTML = '<p nt-show="open">x</p><input nt-maxlength="3">'
        a.mount(host, { open: false })
        ok(
            'C4c a GlobalService subclass keeps the directives working and adds its own method',
            a._services.globalService.formatFileSize(2048) === '2.0 KB' &&
                host.querySelector('p').style.display === 'none',
            host.innerHTML,
        )
    }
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

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
