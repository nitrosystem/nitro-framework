/** @typedef {import('../../app.js').NitroApp} NitroApp */
/** @typedef {import('../../services/expression.service.js').ExpressionService} ExpressionService */
/** @typedef {import('../../services/global.service.js').GlobalService} GlobalService */

/**
 * @param {NitroApp} app
 * @param {ExpressionService} expressionService
 * @param {GlobalService} globalService
 */
export function BindHide(app, expressionService, globalService) {
    return {
        compile: function (attrs, element, scope) {
            if (element.__nt_hide_processed) return
            element.__nt_hide_processed = true

            const expr = attrs['nt-hide']

            const render = () => {
                const oldValue = globalService.isElementVisible(element)
                const value = expressionService.evaluateCondition(expr, scope)

                element.style.display = value ? 'none' : ''
                element.setAttribute('nt-hide-val', !!value)

                if (!oldValue && !value) app.broadcast('onElementDisplayChange', { element, value: !value })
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
BindHide.$inject = ['app', 'expressionService', 'globalService']
