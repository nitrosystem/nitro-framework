// A bundler may rename a parameter when the bundle also has a top-level name that is the same
// (esbuild: `app` -> `app2`). Dependency injection must not depend on the real parameter names.
// This test bundles the framework together with an app that owns top-level names equal to the
// injected ones, and checks that everything still works.
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { JSDOM } from 'jsdom'

const dom = new JSDOM('<!doctype html><body></body>')
globalThis.document = dom.window.document
globalThis.Node = dom.window.Node
dom.window.Element.prototype.setHTMLUnsafe = function (h) {
    this.innerHTML = h
}

let pass = 0,
    fail = 0
const ok = (n, c, e) => {
    c ? pass++ : (fail++, console.log('   ->', e))
    console.log((c ? 'PASS ' : 'FAIL ') + n)
}

const index = JSON.stringify(fileURLToPath(new URL('../src/index.js', import.meta.url)))
const template = `<p nt-text="n"></p><ul><li nt-for="x in xs" nt-text="x"></li></ul><i nt-style="{color: c}"></i><b nt-class="{'on': flag}"></b>`
const entry = `
import { createApp } from ${index};

// top-level names that are also the names of injected services
const app = createApp();
const expressionService = 'x', globalService = 'x', dateService = 'x';

const host = document.createElement('div');
host.innerHTML = ${JSON.stringify(template)};
document.body.appendChild(host);
app.mount(host, { n: 'hello', xs: ['a', 'b'], c: 'red', flag: true });
globalThis.__html = host.innerHTML + (expressionService + globalService + dateService);
`

const result = await build({
    stdin: { contents: entry, resolveDir: fileURLToPath(new URL('..', import.meta.url)), loader: 'js' },
    bundle: true,
    format: 'esm',
    target: 'es2020',
    minifyIdentifiers: false,
    write: false,
    logLevel: 'silent',
})
const code = result.outputFiles[0].text

ok(
    'B1 the bundle really renames a parameter (the case this test is for)',
    /\((app2|app3)[,)]/.test(code) || /function Bind\w+\(app\d/.test(code),
    'no renamed parameter found',
)

let html = '',
    error = null
try {
    await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))
    html = globalThis.__html
} catch (e) {
    error = e
}

ok('B2 bundle runs without a DI error', !error, error && error.message)
ok('B3 nt-text', /<p[^>]*>hello<\/p>/.test(html), html)
ok('B4 nt-for', /<li[^>]*>a<\/li>[\s\S]*<li[^>]*>b<\/li>/.test(html), html)
ok('B5 nt-style', /color:\s*red/.test(html), html)
ok('B6 nt-class', /class="on"/.test(html), html)

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
