// The package is a tiny core plus optional modules. This test checks the split itself:
//   - what every entry gives, and what it does not give
//   - a directive whose module is not installed does nothing
//   - modules never import the engine, and the engine never imports a module
//   - the two DOM helpers (utils/dom.util.js)
import { JSDOM } from 'jsdom'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dom = new JSDOM('<!doctype html><body></body>')
globalThis.document = dom.window.document
globalThis.Node = dom.window.Node
globalThis.Element = dom.window.Element
globalThis.getComputedStyle = dom.window.getComputedStyle.bind(dom.window)

const { createApp: createCoreApp, NitroApp } = await import('../src/core.js')
const { createApp: createFullApp } = await import('../src/full.js')
const mod = async (name) => (await import(`../src/modules/${name}/index.js`)).default

let pass = 0,
    fail = 0
const ok = (n, c, e) => {
    c ? pass++ : (fail++, console.log('   ->', e))
    console.log((c ? 'PASS ' : 'FAIL ') + n)
}
const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort())
const BASIC = ['nt-text', 'nt-link', 'nt-class', 'nt-if', 'nt-for', 'nt-model', 'nt-click', 'nt-change']
const DISPLAY = ['nt-style', 'nt-show', 'nt-hide']
const FORM = ['nt-disabled', 'nt-readonly', 'nt-maxlength']
const mountHtml = (app, html, scope) => {
    const host = document.createElement('div')
    host.innerHTML = html
    document.body.appendChild(host)
    app.mount(host, scope)
    return host
}

// ---- what every entry gives (there is no default entry: nitro-framework/core + the modules you choose) ----
{
    const core = createCoreApp()
    ok('E1 core: no directive', Object.keys(core._directives).length === 0)
    ok('E2 core: only the expressionService', same(Object.keys(core._services), ['expressionService']))
    ok(
        'E3 core: no function and no filter',
        Object.keys(core._services.expressionService.functions).length === 0 &&
            Object.keys(core._services.expressionService.filters).length === 0,
    )
    ok('E4 core: createApp returns a NitroApp', core instanceof NitroApp)

    let message = ''
    try {
        await import('../src/index.js')
    } catch (e) {
        message = e.message
    }
    ok(
        'E5 the root entry has no default: importing it throws a message that says what to import',
        message.indexOf('nitro-framework/core') >= 0 &&
            message.indexOf('nitro-framework/full') >= 0 &&
            message.indexOf('basic') >= 0,
        message,
    )

    const coreBasic = createCoreApp().use(await mod('basic'))
    ok(
        'E6 core + basic: the basic directives, only the expressionService, no date()',
        same(Object.keys(coreBasic._directives), BASIC) &&
            same(Object.keys(coreBasic._services), ['expressionService']) &&
            !('date' in coreBasic._services.expressionService.functions),
        Object.keys(coreBasic._directives).join(),
    )

    const full = createFullApp()
    ok(
        'E7 full: all 17 directives',
        same(Object.keys(full._directives), [...BASIC, ...DISPLAY, ...FORM, 'nt-date', 'nt-html', 'nt-compile']),
        Object.keys(full._directives).join(),
    )
    ok(
        'E8 full: three services and date()',
        same(Object.keys(full._services), ['expressionService', 'dateService', 'htmlSanitizer']) &&
            'date' in full._services.expressionService.functions,
    )
}

// ---- each module installs its own parts ----
{
    const parts = {
        basic: { d: BASIC, s: [], f: [] },
        display: { d: DISPLAY, s: [], f: [] },
        form: { d: FORM, s: [], f: [] },
        date: { d: ['nt-date'], s: ['dateService'], f: ['date'] },
        html: { d: ['nt-html'], s: ['htmlSanitizer'], f: [] },
        compile: { d: ['nt-compile'], s: [], f: [] },
    }
    for (const [name, want] of Object.entries(parts)) {
        const app = createCoreApp()
        const result = app.use(await mod(name))
        ok(`U1 ${name}: use() returns the app (chaining)`, result === app)
        ok(`U2 ${name}: directives`, same(Object.keys(app._directives), want.d), Object.keys(app._directives).join())
        ok(
            `U3 ${name}: services`,
            same(
                Object.keys(app._services).filter((x) => x !== 'expressionService'),
                want.s,
            ),
            Object.keys(app._services).join(),
        )
        ok(`U4 ${name}: functions`, same(Object.keys(app._services.expressionService.functions), want.f))
    }
    const named = await import('../src/modules/basic/index.js')
    ok(
        'U5 the directive factories are named exports',
        same(
            Object.keys(named).filter((k) => k !== 'default'),
            ['BindText', 'BindLink', 'BindClass', 'BindIf', 'BindFor', 'BindModel', 'BindClick', 'BindChange'],
        ),
    )
    const one = createCoreApp().directive('nt-if', named.BindIf)
    const host = mountHtml(one, '<p nt-if="on">x</p><b nt-text="t">old</b>', { on: true, t: 'new' })
    ok(
        'U6 a single factory can be registered alone (and nothing else is)',
        !!host.querySelector('p') && host.querySelector('b').textContent === 'old',
    )
}

// ---- a directive whose module is not installed does nothing ----
{
    const app = createCoreApp().use(await mod('basic'))
    const host = mountHtml(
        app,
        '<b nt-style="{width: w}">a</b><i nt-show="open">b</i><u nt-html="h">c</u><s nt-compile="t">d</s><span nt-date="d">e</span>',
        {
            w: '5px',
            open: false,
            h: '<em>x</em>',
            t: '<em>x</em>',
            d: '2026-12-01',
        },
    )
    const text = (tag) => host.querySelector(tag).textContent
    ok(
        'N1 display, html, compile and date directives are ignored without their modules',
        host.querySelector('b').style.width === '' &&
            host.querySelector('i').style.display === '' &&
            text('u') === 'c' &&
            text('s') === 'd' &&
            text('span') === 'e',
        host.innerHTML,
    )
}

// ---- modules work together ----
{
    const app = createCoreApp()
        .use(await mod('basic'))
        .use(await mod('html'))
    const host = mountHtml(app, '<div nt-html="h"></div><p nt-text="t"></p>', {
        h: '<b onclick="x()">ok</b><script>1</script>',
        t: 'hi',
    })
    ok(
        'T1 core + basic + html: sanitized html and text',
        host.querySelector('div').innerHTML === '<b>ok</b>' && host.querySelector('p').textContent === 'hi',
        host.innerHTML,
    )

    const app2 = createCoreApp().use(await mod('date'))
    const host2 = mountHtml(app2, '<span>{{ date(d, "YYYY") }}</span>', { d: '2026-12-01' })
    ok('T2 core + date: the date() function works in {{ }}', host2.textContent === '2026', host2.innerHTML)

    const app3 = createCoreApp().use(await mod('compile'))
    const host3 = mountHtml(app3, '<div nt-compile="tpl"></div>', { tpl: '<em nt-text="t"></em>', t: 'x' })
    ok(
        'T3 a module needs only the engine: compile works without basic (the nested nt-text is not installed, so it stays empty)',
        host3.querySelector('em') !== null && host3.querySelector('em').textContent === '',
        host3.innerHTML,
    )
}

// ---- the split stays clean ----
{
    const walk = (dir) =>
        readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]))
    const importsOf = (file) =>
        [...readFileSync(file, 'utf8').matchAll(/^(?:import|export)\s[^'"]*from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1])
    const rel = (f) => f.slice(root.length + 1).replace(/\\/g, '/')

    const moduleFiles = walk(join(root, 'src', 'modules'))
    const badModule = moduleFiles.flatMap((f) =>
        importsOf(f)
            .filter((i) => /app\.js$|core\/|\/core\.js|full\.js|index\.js$/.test(i) && f.indexOf('index.js') < 0)
            .map((i) => `${rel(f)} -> ${i}`),
    )
    ok(
        'S1 modules never import the engine (they only receive the app in install)',
        badModule.length === 0,
        badModule.join(', '),
    )

    const engineFiles = [
        join(root, 'src', 'app.js'),
        join(root, 'src', 'core.js'),
        join(root, 'src', 'services', 'expression.service.js'),
        ...walk(join(root, 'src', 'core')),
    ]
    const badEngine = engineFiles.flatMap((f) =>
        importsOf(f)
            .filter((i) => /modules\//.test(i))
            .map((i) => `${rel(f)} -> ${i}`),
    )
    ok('S2 the engine never imports a module', badEngine.length === 0, badEngine.join(', '))

    const noApp = walk(join(root, 'src')).filter((f) => /(DNN|Business ?Engine|dnn)/i.test(readFileSync(f, 'utf8')))
    ok('S3 no source file mentions DNN or Business Engine', noApp.length === 0, noApp.map(rel).join(', '))
}

// ---- utils/dom.util.js ----
{
    const { isElementVisible, nextAnimationFrame } = await import('../src/utils/dom.util.js')
    const div = document.createElement('div')
    document.body.appendChild(div)
    ok(
        'D1 isElementVisible: false for anything that is not an element',
        isElementVisible(null) === false && isElementVisible('x') === false,
    )
    ok('D2 isElementVisible: true for a normal element', isElementVisible(div) === true)
    div.style.display = 'none'
    ok('D3 isElementVisible: false when display is none', isElementVisible(div) === false)
    div.style.display = ''
    const child = document.createElement('span')
    div.appendChild(child)
    div.style.visibility = 'hidden'
    ok('D4 isElementVisible: false when a parent is hidden', isElementVisible(child) === false)

    const frames = []
    globalThis.requestAnimationFrame = (fn) => frames.push(fn)
    let a = 0
    nextAnimationFrame(() => a++)
    ok('D5 nextAnimationFrame: one frame', frames.length === 1 && a === 0 && (frames.shift()(), a === 1))
    let b = 0
    nextAnimationFrame(() => b++, true)
    frames.shift()()
    ok(
        'D6 nextAnimationFrame: doubleFrame waits for a second frame',
        b === 0 && frames.length === 1 && (frames.shift()(), b === 1),
    )
    delete globalThis.requestAnimationFrame
    let c = 0
    nextAnimationFrame(() => c++)
    await new Promise((resolveWait) => setTimeout(resolveWait, 40))
    ok('D7 nextAnimationFrame: falls back to a timer without requestAnimationFrame', c === 1)
}

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
