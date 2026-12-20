/** @typedef {import('../../app.js').NitroApp} NitroApp */
/** @typedef {import('../../services/expression.service.js').ExpressionService} ExpressionService */
/** @typedef {import('../../services/global.service.js').GlobalService} GlobalService */

/**
 * @param {NitroApp} app
 * @param {ExpressionService} expressionService
 * @param {GlobalService} globalService
 */
export function BindReadonly(app, expressionService, globalService) {
    return {
        compile: function (attrs, element, scope) {
            if (element.__b_readonly_processed) return
            element.__b_readonly_processed = true

            const expr = attrs['nt-readonly']

            const render = () => {
                const readonly = 'readonly'
                const value = expressionService.evaluateCondition(expr, scope)
                if (value) element.setAttribute(readonly, readonly)
                else if (element.hasAttribute(readonly)) element.removeAttribute(readonly)
            }

            render()

            const parts = expressionService.extractPropertyPaths(expr) ?? []
            parts.forEach((item) => {
                app.watch(item, scope, render)
            })
        },
    }
}

// Names for dependency injection (a bundler may rename the real parameters).
BindReadonly.$inject = ['app', 'expressionService', 'globalService']
