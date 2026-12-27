// Checks that the built files really work (dependency injection included). Usage: npm run test:dist
//   - the default bundle runs a page that uses the basic directives
//   - the full bundle (module and classic script) has every directive
//   - core and each module are separate files that work together through app.use()
import { JSDOM } from 'jsdom'
import { readFileSync } from 'node:fs'

let failed = 0
const check = (name, cond) => {
    console.log((cond ? 'ok   ' : 'FAIL ') + name)
    if (!cond) failed++
}

const useWindow = (window) => {
    globalThis.document = window.document
    globalThis.Node = window.Node
    globalThis.Element = window.Element
    globalThis.getComputedStyle = window.getComputedStyle.bind(window)
}
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const basicHtml =
    '<div id="a"><p>Hi {{ user.name }}</p><ul><li nt-for="x in xs track by x">{{ x }}</li></ul>' +
    '<i nt-if="on">yes</i><b nt-class="{\'big\': on}"></b><input nt-model="user.name"><button nt-click="inc()">+</button><u>{{ n }}</u></div>'

function runBasic(api, window, label) {
    const app = api.createApp()
    window.document.body.innerHTML = basicHtml
    const scope = {
        user: { name: 'John' },
        xs: [1, 2],
        on: true,
        n: 0,
        inc() {
            this.n++
        },
    }
    app.mount('#a', scope)
    const root = window.document.getElementById('a')
    check(`${label}: text`, root.querySelector('p').textContent === 'Hi John')
    check(`${label}: nt-for`, root.querySelectorAll('li').length === 2)
    check(`${label}: nt-if`, !!root.querySelector('i'))
    check(`${label}: nt-class`, root.querySelector('b').className === 'big')
    check(`${label}: nt-model`, root.querySelector('input').value === 'John')
    root.querySelector('button').click()
    check(`${label}: nt-click`, root.querySelector('u').textContent === '1')
    scope.user.name = 'Sara'
    check(`${label}: reactive`, root.querySelector('p').textContent === 'Hi Sara')
}

// default bundle (engine + basic): the page above, and a directive that is NOT in it
{
    const { window } = new JSDOM('<!doctype html><body></body>')
    useWindow(window)
    const api = await import('../dist/nitro-framework.esm.min.js')
    runBasic(api, window, 'default esm.min')

    window.document.body.innerHTML = '<b id="s" nt-style="{\'width\': w + \'px\'}"></b>'
    api.createApp().mount('#s', { w: 5 })
    check('default esm.min: nt-style is not included (it is in the display module)', window.document.getElementById('s').style.width === '')
}

// full bundle as an ES module and as a classic script
{
    const { window } = new JSDOM('<!doctype html><body></body>')
    useWindow(window)
    const api = await import('../dist/nitro-framework-full.esm.min.js')
    runBasic(api, window, 'full esm.min')
}
{
    const { window } = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only' })
    window.eval(readFileSync('dist/nitro-framework-full.iife.min.js', 'utf8'))
    check('full iife.min: global NitroFramework exists', typeof window.NitroFramework?.createApp === 'function')
    useWindow(window)
    runBasic(window.NitroFramework, window, 'full iife.min')

    window.document.body.innerHTML = '<b id="s" nt-style="{\'width\': w + \'px\'}"></b><span id="d" nt-date="d" format="YYYY"></span>'
    window.NitroFramework.createApp().mount(window.document.body, { w: 5, d: '2026-12-01' })
    check('full iife.min: display and date modules', window.document.getElementById('s').style.width === '5px' && window.document.getElementById('d').textContent === '2026')
}
{
    const { window } = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only' })
    window.eval(readFileSync('dist/nitro-framework.iife.min.js', 'utf8'))
    useWindow(window)
    check('default iife.min: global NitroFramework exists', typeof window.NitroFramework?.createApp === 'function')
    runBasic(window.NitroFramework, window, 'default iife.min')
}

// core and the modules: separate files used together
{
    const { window } = new JSDOM('<!doctype html><body></body>')
    useWindow(window)
    const core = await import('../dist/core.esm.min.js')
    const [basic, display, form, date, html, compile] = (
        await Promise.all(['basic', 'display', 'form', 'date', 'html', 'compile'].map((m) => import(`../dist/${m}.esm.min.js`)))
    ).map((m) => m.default)

    const bare = core.createApp()
    window.document.body.innerHTML = '<p id="p" nt-text="x">old</p>'
    bare.mount('#p', { x: 'new' })
    check('core.esm.min: no directive is registered', window.document.getElementById('p').textContent === 'old')
    check('core.esm.min: but expressions work', bare._services.expressionService.evaluateExpression('a + 1', { a: 1 }) === 2)

    const app = core.createApp().use(basic).use(display).use(form).use(date).use(html).use(compile)
    window.document.body.innerHTML =
        '<div id="m"><p nt-show="open">s</p><button nt-disabled="busy">b</button><span nt-date="d" format="YYYY"></span>' +
        '<div class="h" nt-html="note"></div><div class="c" nt-compile="tpl"></div><i nt-for="x in xs track by x">{{ x }}</i></div>'
    app.mount('#m', {
        open: false,
        busy: true,
        d: '2026-12-01',
        note: '<b onclick="x()">ok</b><script>1</script>',
        tpl: '<em nt-text="t"></em>',
        t: 'compiled',
        xs: [1, 2],
    })
    await wait(50)
    const root = window.document.getElementById('m')
    check('modules together: display (nt-show)', root.querySelector('p').style.display === 'none')
    check('modules together: form (nt-disabled)', root.querySelector('button').disabled === true)
    check('modules together: date (nt-date)', root.querySelector('span').textContent === '2026')
    check('modules together: html (nt-html is sanitized)', root.querySelector('.h').innerHTML === '<b>ok</b>')
    check('modules together: compile (nt-compile)', root.querySelector('.c em').textContent === 'compiled')
    check('modules together: basic (nt-for)', root.querySelectorAll('i').length === 2)
}

process.exit(failed ? 1 : 0)
