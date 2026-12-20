// Every built-in directive and service that takes parameters must list them in $inject, and the list
// must match the real parameters (so the two cannot drift apart when someone edits a signature).
import { createApp } from '../src/index.js'

let pass = 0,
    fail = 0
const ok = (n, c, e) => {
    c ? pass++ : (fail++, console.log('   ->', e))
    console.log((c ? 'PASS ' : 'FAIL ') + n)
}

function splitParams(text) {
    const parts = []
    let depth = 0,
        cur = ''
    for (const ch of text) {
        if ('([{'.includes(ch)) depth++
        else if (')]}'.includes(ch)) depth--
        if (ch === ',' && depth === 0) {
            parts.push(cur)
            cur = ''
        } else cur += ch
    }
    parts.push(cur)
    return parts.map((p) => p.trim()).filter(Boolean)
}
// names of the injected parameters, read from the source (a parameter with a default value is not injected)
function realParams(fn) {
    const src = fn.toString().replace(/\/\*[\s\S]*?\*\//g, '')
    const m = /^class/.test(src) ? src.match(/\bconstructor\s*\(([^)]*)\)/) : src.match(/\(([^)]*)\)/)
    return m ? splitParams(m[1]).filter((p) => !p.includes('=')) : []
}

const app = createApp()
const subjects = [
    ...Object.entries(app._directives).map(([name, fn]) => [`directive ${name}`, fn]),
    ...Object.entries(app._services).map(([name, svc]) => [`service ${name}`, svc.constructor]),
]

for (const [label, fn] of subjects) {
    const real = realParams(fn)
    if (!real.length && !fn.$inject) {
        ok(`I ${label}: no parameters`, true)
        continue
    }
    ok(`I ${label}: has $inject`, Array.isArray(fn.$inject), 'missing ' + fn.name + '.$inject')
    ok(
        `I ${label}: $inject equals the parameters`,
        JSON.stringify(fn.$inject) === JSON.stringify(real),
        JSON.stringify(fn.$inject) + ' vs ' + JSON.stringify(real),
    )
}

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
