// The source must stay valid ES2020 (the package is imported as plain source too, not only as dist).
// Syntax: esbuild would have to rewrite a file for ES2020 if it used anything newer, so a file is fine when the
// ES2020 output equals the ESNext output. APIs: a few runtime features newer than ES2020 are not allowed.
import { transformSync } from 'esbuild'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

let pass = 0,
    fail = 0
const ok = (n, c, e) => {
    c ? pass++ : (fail++, console.log('   ->', e))
    console.log((c ? 'PASS ' : 'FAIL ') + n)
}

const srcDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src')
const files = []
;(function walk(dir) {
    for (const name of readdirSync(dir)) {
        const path = join(dir, name)
        statSync(path).isDirectory() ? walk(path) : path.endsWith('.js') && files.push(path)
    }
})(srcDir)

const short = (f) => f.slice(srcDir.length + 1).replace(/\\/g, '/')
const compile = (code, target) => transformSync(code, { target, format: 'esm', loader: 'js' }).code

const needsLowering = files.filter((f) => {
    const code = readFileSync(f, 'utf8')
    return compile(code, 'es2020') !== compile(code, 'esnext')
})
ok('E1 every source file is valid ES2020 syntax (no class fields, ??=, #private, ...)', needsLowering.length === 0, needsLowering.map(short).join(', '))

// APIs that exist only after ES2020 (comments removed first; a guarded structuredClone is allowed)
const banned = [
    [/\.replaceAll\(/, 'String.replaceAll'],
    [/\.at\(/, 'Array/String.at'],
    [/Object\.hasOwn\(/, 'Object.hasOwn'],
    [/\.(findLast|findLastIndex|toSorted|toReversed|toSpliced)\(/, 'ES2023 array methods'],
    [/Promise\.any\(/, 'Promise.any'],
    [/\.setHTMLUnsafe\(/, 'setHTMLUnsafe (very new browsers only)'],
    [/\.randomUUID\(/, 'crypto.randomUUID'],
]
const found = []
for (const f of files) {
    const code = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
    for (const [re, name] of banned) if (re.test(code)) found.push(`${short(f)}: ${name}`)
}
ok('E2 no API newer than ES2020 is used', found.length === 0, found.join('; '))

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
