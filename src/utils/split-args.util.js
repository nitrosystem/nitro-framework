// ----------------------------------------------------------------------------
//  split-args.util.js
//
//  splitArgs("a, 'x, y', {k: 1, j: 2}, fn(1, 2)")
//      -> ["a", "'x, y'", "{k: 1, j: 2}", "fn(1, 2)"]
//
//  Splits a text on top-level commas only: a comma inside quotes, (), [] or {}
//  does not split. Every part is trimmed; the parts are returned as text and are
//  not evaluated.
//
//  Used by the directives that take a list of values (nt-style, event calls).
//
//  NOTE: no String.prototype.trim here. Some legacy page scripts replace the
//  native string methods (trim, startsWith, endsWith) with incompatible versions,
//  so the framework uses its own helper: see utils/string.util.js
// ----------------------------------------------------------------------------
import { trim } from '../utils/string.util.js'

export function splitArgs(text) {
    const out = []
    let current = ''
    let depth = 0
    let quote = ''

    for (let i = 0; i < text.length; i++) {
        const c = text.charAt(i)

        if (quote) {
            current += c
            if (c === '\\')
                current += text.charAt(++i) // escaped char (keeps \' inside strings)
            else if (c === quote) quote = ''
            continue
        }

        if (c === '"' || c === "'") quote = c
        else if (c === '(' || c === '[' || c === '{') depth++
        else if (c === ')' || c === ']' || c === '}') depth--
        else if (c === ',' && depth === 0) {
            out.push(current)
            current = ''
            continue
        }

        current += c
    }
    out.push(current)

    return out.map(trim).filter((s) => s !== '')
}
