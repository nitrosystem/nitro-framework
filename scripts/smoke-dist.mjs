// Checks that the built bundles really work (dependency injection included). Usage: npm run test:dist
import { JSDOM } from 'jsdom'
import { readFileSync } from 'node:fs'

let failed = 0
const check = (name, cond) => {
    console.log((cond ? 'ok   ' : 'FAIL ') + name)
    if (!cond) failed++
}

const html =
    '<div id="a"><p>Hi {{ user.name }}</p><ul><li nt-for="x in xs track by x">{{ x }}</li></ul>' +
    '<i nt-if="on">yes</i><b nt-style="{\'width\': w + \'px\'}"></b></div>'

function run(api, window, label) {
    const app = api.createApp()
    window.document.body.innerHTML = html
    const scope = { user: { name: 'John' }, xs: [1, 2], on: true, w: 5 }
    app.mount('#a', scope)
    const root = window.document.getElementById('a')
    check(`${label}: text`, root.querySelector('p').textContent === 'Hi John')
    check(`${label}: nt-for`, root.querySelectorAll('li').length === 2)
    check(`${label}: nt-if`, !!root.querySelector('i'))
    check(`${label}: nt-style`, root.querySelector('b').style.width === '5px')
    scope.user.name = 'Sara'
    check(`${label}: reactive`, root.querySelector('p').textContent === 'Hi Sara')
}

// ES module bundle
{
    const { window } = new JSDOM('<!doctype html><body></body>')
    globalThis.document = window.document
    globalThis.Node = window.Node
    globalThis.Element = window.Element
    const api = await import('../dist/nitro-framework.esm.min.js')
    run(api, window, 'esm.min')
}

// classic script bundle (global NitroFramework)
{
    const { window } = new JSDOM('<!doctype html><body></body>', {
        runScripts: 'outside-only',
    })
    window.eval(readFileSync('dist/nitro-framework.iife.min.js', 'utf8'))
    check('iife.min: global NitroFramework exists', typeof window.NitroFramework?.createApp === 'function')
    globalThis.document = window.document
    globalThis.Node = window.Node
    globalThis.Element = window.Element
    run(window.NitroFramework, window, 'iife.min')
}

process.exit(failed ? 1 : 0)
