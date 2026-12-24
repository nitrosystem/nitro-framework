/** @typedef {import('../../app.js').NitroApp} NitroApp */
/** @typedef {import('../../services/expression.service.js').ExpressionService} ExpressionService */

/**
 * @param {NitroApp} app
 * @param {ExpressionService} expressionService
 */
export function BindClass(app, expressionService) {
    return {
        compile: function (attrs, element, scope) {
            if (element.__nt_class_processed) return
            element.__nt_class_processed = true

            const expr = attrs['nt-class']
            if (!expr) return

            // nt-class="{'active': isOn, 'text-danger fw-bold': hasError}"
            const parseItems = () => {
                let result = []
                ;(expr.match(/'([^']+)'\s*:\s*([^,}]+)/gim) ?? []).forEach((m) => {
                    const match = /'([^']+)'\s*:\s*([^,}]+)/i.exec(m)
                    if (match) {
                        // class names are split once here, not on every render
                        const classes = match[1].split(/\s+/).filter(Boolean)
                        if (classes.length) result.push({ classes, condition: match[2] })
                    }
                })
                return result
            }

            const items = parseItems()

            // an item written as 'cls': ::condition is evaluated only the first time
            let isFirstRender = true

            const render = () => {
                items.forEach((item) => {
                    if (!isFirstRender && expressionService.isOneTime(item.condition)) return

                    if (expressionService.evaluateCondition(item.condition, scope))
                        element.classList.add(...item.classes)
                    else element.classList.remove(...item.classes)
                })

                isFirstRender = false
            }

            render()

            // dependency tracking (each distinct path is listened to once)
            const paths = new Set()
            items.forEach((item) => {
                ;(expressionService.extractPropertyPaths(item.condition) ?? []).forEach((p) => paths.add(p))
            })
            paths.forEach((path) => app.watch(path, scope, render))
        },
    }
}

// Names for dependency injection (a bundler may rename the real parameters).
BindClass.$inject = ['app', 'expressionService']
