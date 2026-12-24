import { splitArgs } from '../../utils/split-args.util.js'
import { trim } from '../../utils/string.util.js'

// nt-style="{'width': w + 'px', 'background-color': color, opacity: isOn ? 1 : 0.5}"
//
//  - key   : CSS property, kebant-case ('background-color') or camelCase (backgroundColor) or custom ('--gap')
//  - value : any expression. null / undefined / false / '' removes that property.
//  - numbers get no automatic unit: write  w + 'px'
//  - re-evaluated when any path used in the values changes.
//  - Do not combine it with style="{{ ... }}" on the same element (that rewrites the whole style attribute).
const ITEM = /^(?:'([^']+)'|"([^"]+)"|([A-Za-z_-][\w-]*))\s*:\s*([\s\S]+)$/

/** @typedef {import('../../app.js').NitroApp} NitroApp */
/** @typedef {import('../../services/expression.service.js').ExpressionService} ExpressionService */

/**
 * @param {NitroApp} app
 * @param {ExpressionService} expressionService
 */
export function BindStyle(app, expressionService) {
    return {
        compile: function (attrs, element, scope) {
            if (element.__nt_style_processed) return
            element.__nt_style_processed = true

            let expr = trim(attrs['nt-style'] || '')
            if (expr.charAt(0) === '{' && expr.charAt(expr.length - 1) === '}') expr = expr.slice(1, -1)
            if (!trim(expr)) return

            // parsed once: [{ name: 'background-color', value: 'color' }, ...]
            const items = []
            splitArgs(expr).forEach((part) => {
                const m = ITEM.exec(part)
                if (!m) {
                    console.warn(`nt-style: cannot read "${part}"`)
                    return
                }
                const key = m[1] || m[2] || m[3]
                const name = key.slice(0, 2) === '--' ? key : key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())
                items.push({ name, value: trim(m[4]) })
            })

            // an item written as name: ::value is evaluated only the first time
            let isFirstRender = true

            const render = () => {
                const style = element.style
                items.forEach((item) => {
                    if (!isFirstRender && expressionService.isOneTime(item.value)) return

                    let value
                    try {
                        value = expressionService.evaluateExpression(item.value, scope)
                    } catch (error) {
                        console.error(`nt-style "${item.name}" failed:`, error)
                        return
                    }

                    if (value === null || value === undefined || value === false || value === '') {
                        style.removeProperty(item.name)
                    } else {
                        const text = String(value)
                        if (style.getPropertyValue(item.name) !== text) style.setProperty(item.name, text)
                    }
                })

                isFirstRender = false
            }

            render()

            // dependency tracking (each distinct path is listened to once)
            const paths = new Set()
            items.forEach((item) => {
                ;(expressionService.extractPropertyPaths(item.value) ?? []).forEach((p) => paths.add(p))
            })
            paths.forEach((path) => app.watch(path, scope, render))
        },
    }
}

// Names for dependency injection (a bundler may rename the real parameters).
BindStyle.$inject = ['app', 'expressionService']
