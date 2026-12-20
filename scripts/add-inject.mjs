// Adds  Name.$inject = ['app', 'expressionService'];  to every dependency-injected function and class.
//
// Why: dependency injection reads the parameter names of a function. A bundler is free to rename
// parameters (esbuild turns `app` into `app2` when the bundle also has a top-level `app`), and then
// the name no longer matches a service. $inject lists the names explicitly, so it always works.
//
// Usage:   node scripts/add-inject.mjs <folder> [<folder> ...]
// Looks at   *.directive.js, *.service.js, *.controller.js, *.controllers.js   and at the index.js of an
// "extensions" folder. Safe to run again: anything that already has $inject is skipped.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const folders = process.argv.slice(2)
if (!folders.length) {
    console.error('Usage: node scripts/add-inject.mjs <folder> [<folder> ...]')
    process.exit(1)
}

const isInjectedFile = (path) =>
    /\.(directive|service|controllers?)\.js$/.test(path) ||
    (/[\\/]extensions[\\/]/.test(path) && /[\\/]index\.js$/.test(path))

function* walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        if (entry.name === 'node_modules') continue
        const path = join(dir, entry.name)
        if (entry.isDirectory()) yield* walk(path)
        else if (entry.name.endsWith('.js')) yield path
    }
}

// "a, b = {x: 1, y: 2}, c" -> ["a", "b = {x: 1, y: 2}", "c"]  (a comma inside brackets does not split)
function splitParams(text) {
    const parts = []
    let depth = 0,
        current = ''
    for (const ch of text) {
        if ('([{'.includes(ch)) depth++
        else if (')]}'.includes(ch)) depth--
        if (ch === ',' && depth === 0) {
            parts.push(current)
            current = ''
        } else current += ch
    }
    parts.push(current)
    return parts.map((p) => p.trim()).filter(Boolean)
}

// A parameter with a default value ("options = {}") is not injected: it is skipped.
function injectedNames(paramText) {
    return splitParams(paramText.replace(/\/\*[\s\S]*?\*\//g, '')).filter((p) => !p.includes('='))
}

function findTargets(source) {
    const targets = []
    for (const m of source.matchAll(/export\s+function\s+(\w+)\s*\(([^)]*)\)/g))
        targets.push({ name: m[1], params: m[2] })

    for (const m of source.matchAll(/export\s+class\s+(\w+)[^{]*\{/g)) {
        const rest = source.slice(m.index + m[0].length)
        const next = rest.search(/\bexport\s+class\b/)
        const body = next === -1 ? rest : rest.slice(0, next)
        const ctor = body.match(/\bconstructor\s*\(([^)]*)\)/)
        if (ctor) targets.push({ name: m[1], params: ctor[1] })
    }
    return targets
}

let functions = 0,
    files = 0
for (const folder of folders) {
    for (const path of walk(folder)) {
        if (!isInjectedFile(path)) continue
        const source = readFileSync(path, 'utf8')
        const lines = []

        for (const { name, params } of findTargets(source)) {
            if (!params.replace(/\/\*[\s\S]*?\*\//g, '').trim()) continue // no parameters
            if (source.includes(`${name}.$inject`)) continue // already done

            const names = injectedNames(params)
            if (names.some((n) => /^(\.\.\.|[{[])/.test(n))) {
                console.warn(`skipped ${name} in ${path}: destructured or rest parameters cannot be injected`)
                continue
            }
            lines.push(`${name}.$inject = [${names.map((n) => `'${n}'`).join(', ')}];`)
        }

        if (!lines.length) continue
        const eol = source.includes('\r\n') ? '\r\n' : '\n'
        const note = '// Names for dependency injection (a bundler may rename the real parameters).'
        writeFileSync(path, source.replace(/\s*$/, '') + eol + eol + note + eol + lines.join(eol) + eol)
        functions += lines.length
        files++
        console.log(`${path}: ${lines.length}`)
    }
}
console.log(`\n$inject added to ${functions} function(s) in ${files} file(s).`)
