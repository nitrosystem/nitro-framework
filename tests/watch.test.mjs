// The one public way to listen to data: watch(expr, scope, callback)  ->  callback(newValue, oldValue)
import { JSDOM } from 'jsdom'
const dom = new JSDOM('<!doctype html><body></body>')
globalThis.document = dom.window.document
globalThis.Node = dom.window.Node
const { createApp } = await import('../src/index.js')

let pass = 0,
    fail = 0
const ok = (n, c, e) => {
    c ? pass++ : (fail++, console.log('   ->', e))
    console.log((c ? 'PASS ' : 'FAIL ') + n)
}

const ctx = createApp().createIsolatedContext()
const mk = () => ({ user: { name: 'John', address: { city: 'Tehran' } }, items: ['a'], n: 1 })

{
    // a value
    const s = mk(),
        calls = []
    ctx.watch('n', s, (nv, ov) => calls.push([nv, ov]))
    s.n = 2
    s.n = 2
    s.n = 3
    ok(
        'W1 callback(newValue, oldValue), and nothing when the value does not change',
        JSON.stringify(calls) === '[[2,1],[3,2]]',
        JSON.stringify(calls),
    )
}
{
    // an object: fires on replace, not on a change inside
    const s = mk(),
        calls = []
    ctx.watch('user', s, (nv, ov) => calls.push([nv.name, ov.name]))
    s.user.name = 'Reza'
    ok('W2 a change INSIDE the watched object does not fire', calls.length === 0, JSON.stringify(calls))
    s.user = { name: 'New' }
    ok('W3 replacing the object fires', JSON.stringify(calls) === '[["New","Reza"]]', JSON.stringify(calls))
}
{
    // a nested path keeps working when its parent is replaced
    const s = mk(),
        calls = []
    ctx.watch('user.address.city', s, (nv, ov) => calls.push([nv, ov]))
    s.user.address.city = 'Shiraz'
    s.user = { address: { city: 'Tabriz' } }
    ok(
        'W4 a nested path fires on its own change and when a parent is replaced',
        JSON.stringify(calls) === '[["Shiraz","Tehran"],["Tabriz","Shiraz"]]',
        JSON.stringify(calls),
    )
}
{
    // arrays
    const s = mk()
    let hits = 0
    ctx.watch('items', s, () => hits++)
    s.items.push('b')
    s.items.splice(0, 1)
    ok('W5 push / splice on a watched list fire', hits === 2, hits)
}
{
    // dispose
    const s = mk()
    let hits = 0
    const stop = ctx.watch('n', s, () => hits++)
    s.n = 2
    stop()
    s.n = 3
    ok('W6 the returned function stops the watch', hits === 1, hits)
}

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
