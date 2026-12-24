/** @typedef {import('../../app.js').NitroApp} NitroApp */
/** @typedef {import('../../services/expression.service.js').ExpressionService} ExpressionService */
/** @typedef {import('../../services/global.service.js').GlobalService} GlobalService */

/**
 * @param {NitroApp} app
 * @param {ExpressionService} expressionService
 * @param {GlobalService} globalService
 */
export function BindShow(app, expressionService, globalService) {
    return {
        compile: function (attrs, element, scope) {
            if (element.__nt_show_processed) return
            element.__nt_show_processed = true

            const expr = attrs['nt-show']

            const render = () => {
                const oldValue = globalService.isElementVisible(element)
                const value = expressionService.evaluateCondition(expr, scope)

                element.style.display = value ? '' : 'none'
                element.setAttribute('nt-show-val', !!value)

                if (!oldValue && value) app.broadcast('onElementDisplayChange', { element, value })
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
BindShow.$inject = ['app', 'expressionService', 'globalService']
