// ----------------------------------------------------------------------------
//  event-call.lib.js - turns an attribute text into a function call for event
//  directives (nt-click, nt-change)
//
//  createCall(app, expressionService, expr)
//
//  "fn.set('a, b', row.Id, {"k":1})"
//      ->  calls scope.fn.set('a, b', <row.Id>, {k:1}, element)
//
//  - Arguments are split on top-level commas only (see utils/split-args.util.js)
//  - A literal (string / number / true / false / null / JSON object) is used as is,
//    anything else is evaluated against the scope
//  - The DOM element is always passed as the LAST argument
//  - If the target is not a function nothing happens (no error)
// ----------------------------------------------------------------------------
import { trim } from '../utils/string.util.js'
import { splitArgs } from '../utils/split-args.util.js'

export function createCall(app, expressionService, expr) {
    const fnName = trim(expr.split('(')[0])
    const argsExpr = expr.indexOf('(') >= 0 ? expr.substring(expr.indexOf('(') + 1, expr.lastIndexOf(')')) : ''
    const argTexts = argsExpr ? splitArgs(argsExpr) : []

    return function call(scope, element) {
        const args = argTexts.map((text) => {
            const literal = parseArgLiteral(text)
            return literal !== undefined ? literal : expressionService.evaluateExpression(text, scope)
        })

        args.push(element)

        // resolve the target from the scope chain (e.g. "fn.set" -> parent object + key)
        const { parent, key } = app.resolvePropReference(fnName, scope)
        if (parent && typeof parent[key] === 'function') parent[key](...args)
    }
}

// Reads one argument text as a plain value when it is a literal: a quoted string, a number,
// true / false / null, or a simple JSON object. Returns undefined for anything else (a path such as
// row.Id, a call, an object that is not valid JSON), so the caller evaluates it against the scope.
function parseArgLiteral(expression) {
    // string wrapped in single or double quotes
    const strMatch = expression.match(/^(['"])([\s\S]*)\1$/)
    if (strMatch) {
        const quote = strMatch[1]
        const escapeRegex = quote === "'" ? /\\'/g : /\\"/g

        return strMatch[2]
            .replace(/\\\\/g, '\u0000') // protect escaped backslashes
            .replace(escapeRegex, quote) // unescape the string's own quote
            .replace(/\u0000/g, '\\') // restore backslashes
    }

    // number, boolean, null or a simple JSON object
    if (/^\d+(\.\d+)?$|^(true|false|null)$|^{[^}]*}$/i.test(expression)) {
        try {
            return JSON.parse(expression)
        } catch (e) {
            return undefined // e.g. {a: 1} is not JSON: let the expression service evaluate it
        }
    }

    return undefined
}
