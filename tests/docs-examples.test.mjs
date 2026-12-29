// The documentation is checked, not just written:
//   1. every example (Template / Scope / Result / Change / Result after change) in docs/**/*.md is run with
//      createApp() in jsdom and must produce exactly the documented result;
//   2. every relative link in the Markdown files points to an existing file and an existing heading.
// A page that says something the framework does not do fails here.
import { JSDOM } from 'jsdom'
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, dirname, resolve, relative } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dom = new JSDOM('<!doctype html><body></body>')
globalThis.document = dom.window.document
globalThis.Node = dom.window.Node
globalThis.Element = dom.window.Element
globalThis.Event = dom.window.Event
globalThis.getComputedStyle = dom.window.getComputedStyle.bind(dom.window)
const { createApp } = await import('../src/full.js')

let pass = 0,
    fail = 0
const ok = (n, c, e) => {
    c ? pass++ : (fail++, console.log('   ->', e))
    console.log((c ? 'PASS ' : 'FAIL ') + n)
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

function markdownFiles(dir) {
    const out = []
    for (const name of readdirSync(dir)) {
        const full = join(dir, name)
        if (name === 'node_modules' || name.charAt(0) === '.') continue
        if (statSync(full).isDirectory()) out.push(...markdownFiles(full))
        else if (/\.md$/.test(name)) out.push(full)
    }
    return out
}
const files = [join(root, 'README.md'), join(root, 'CHANGELOG.md'), ...markdownFiles(join(root, 'docs'))].filter((f) =>
    existsSync(f),
)

// ---- 1. examples ----
function readExamples(text) {
    const lines = text.split('\n')
    const examples = []
    let label = ''
    let current = null

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i]
        const l = /^\*\*([^*]+)\*\*/.exec(line)
        if (l) label = l[1].replace(/\s*\(.*$/, '').replace(/\s+$/, '')

        if (/^```/.test(line) && label) {
            const body = []
            for (i++; i < lines.length && !/^```/.test(lines[i]); i++) body.push(lines[i])
            const code = body.join('\n')

            if (label === 'Template') examples.push((current = { template: code }))
            else if (current && label === 'Scope') current.scope = code
            else if (current && label === 'Result') current.result = code
            else if (current && label === 'Change') current.change = code
            else if (current && label === 'Result after change') current.after = code
            label = ''
        }
    }
    return examples
}

const normalize = (html) =>
    html
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/\s+nt-[\w-]+(?:="[^"]*")?/g, '')
        .replace(/>\s+</g, '><')
        .replace(/^\s+|\s+$/g, '')

// A directive page says how to set the app up (import + use). Its examples are run with exactly that app,
// so a page that forgets to name the module fails here instead of misleading its readers.
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor
async function appFromSetup(text) {
    const m = /\n## Setup\n[\s\S]*?```js\n([\s\S]*?)\n```/.exec(text)
    if (!m) return null

    const code = m[1]
        .replace(/^\s*app\.mount\(.*\)\s*$/gm, '')
        .replace(/^import (.+) from 'nitro-framework(?:\/(\w+))?'\s*$/gm, (all, names, sub) => {
            const target =
                sub === 'full' || sub === 'core'
                    ? `src/${sub}.js`
                    : sub
                      ? `src/modules/${sub}/index.js`
                      : 'src/index.js'
            const url = pathToFileURL(join(root, target)).href
            return /^\s*\{/.test(names)
                ? `const ${names} = await import('${url}')`
                : `const ${names} = (await import('${url}')).default`
        })
    return new AsyncFunction(code + '\nreturn app')()
}

let exampleCount = 0
for (const file of files) {
    const rel = relative(root, file).replace(/\\/g, '/')
    const pageText = readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
    const examples = readExamples(pageText)

    const isDirectivePage = /^docs\/directives\/nt-[\w-]+\.md$/.test(rel)
    let pageApp = null
    if (isDirectivePage) {
        pageApp = await appFromSetup(pageText)
        ok(
            `P ${rel} has a Setup block (import and use)`,
            !!pageApp,
            'no "## Setup" section with a js block that creates `app`',
        )
    }

    for (let n = 0; n < examples.length; n++) {
        const ex = examples[n]
        const name = `E ${rel} #${n + 1}`
        exampleCount++

        if (ex.scope === undefined || ex.result === undefined) {
            ok(name + ' is complete (Template + Scope + Result)', false, 'missing Scope or Result block')
            continue
        }

        try {
            const host = document.createElement('div')
            host.innerHTML = ex.template
            document.body.appendChild(host)

            const scope = new Function('return (' + ex.scope + ')')()
            ;(pageApp || createApp()).mount(host, scope)
            await wait(40)

            const got = normalize(host.innerHTML)
            ok(
                name + ' result',
                got === normalize(ex.result),
                `\n      got:      ${got}\n      expected: ${normalize(ex.result)}`,
            )

            if (ex.change !== undefined) {
                new Function('scope', 'host', 'Event', ex.change)(scope, host, Event)
                await wait(40)

                const after = normalize(host.innerHTML)
                ok(
                    name + ' after change',
                    after === normalize(ex.after || ''),
                    `\n      got:      ${after}\n      expected: ${normalize(ex.after || '')}`,
                )
            }
        } catch (error) {
            ok(name + ' runs', false, error && error.stack)
        }
    }
}
ok('E at least 20 documented examples are executed', exampleCount >= 20, 'found ' + exampleCount)

// ---- 2. links ----
const slug = (heading) =>
    heading
        .toLowerCase()
        .replace(/`/g, '')
        .replace(/[^\w\- ]/g, '')
        .replace(/ /g, '-')

const anchorsOf = (file) => {
    const set = new Set()
    for (const line of readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n')) {
        const h = /^#{1,6}\s+(.*)$/.exec(line)
        if (h) set.add(slug(h[1].replace(/\s+$/, '')))
    }
    return set
}

for (const file of files) {
    const rel = relative(root, file).replace(/\\/g, '/')
    const text = readFileSync(file, 'utf8')
        .replace(/\r\n/g, '\n')
        .replace(/```[\s\S]*?```/g, '')
    const bad = []

    for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
        const target = m[1]
        if (/^[a-z]+:/i.test(target)) continue // http:, https:, mailto:

        const [path, anchor] = target.split('#')
        const resolved = path ? resolve(dirname(file), path) : file
        if (!existsSync(resolved)) bad.push(target + ' (file not found)')
        else if (anchor && /\.md$/.test(resolved) && !anchorsOf(resolved).has(anchor))
            bad.push(target + ' (heading not found)')
    }
    ok(`L ${rel} links resolve`, bad.length === 0, bad.join(', '))
}

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
