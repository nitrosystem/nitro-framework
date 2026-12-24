/** @typedef {import('../../app.js').NitroApp} NitroApp */
/** @typedef {import('../../services/expression.service.js').ExpressionService} ExpressionService */
/** @typedef {import('../../services/global.service.js').GlobalService} GlobalService */

/**
 * @param {NitroApp} app
 * @param {ExpressionService} expressionService
 * @param {GlobalService} globalService
 */
export function BindDisabled(app, expressionService, globalService) {
    return {
        compile: function (attrs, element, scope) {
            if (element.__nt_disabled_processed) return
            element.__nt_disabled_processed = true

            const expr = attrs['nt-disabled']

            const render = () => {
                const value = expressionService.evaluateCondition(expr, scope)
                globalService.nextAnimationFrame(() => {
                    element.disabled = value
                })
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
BindDisabled.$inject = ['app', 'expressionService', 'globalService']
