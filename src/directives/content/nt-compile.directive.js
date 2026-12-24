/** @typedef {import('../../app.js').NitroApp} NitroApp */
/** @typedef {import('../../services/expression.service.js').ExpressionService} ExpressionService */

/**
 * @param {NitroApp} app
 * @param {ExpressionService} expressionService
 */
export function BindCompile(app, expressionService) {
    return {
        compile: function (attrs, element, scope, controller) {
            if (element.__nt_compile_processed) return
            element.__nt_compile_processed = true

            const expr = attrs['nt-compile']
            if (expr === '') return

            // Every render compiles brand new children. Their listeners live in one "life" that is
            // released right before the next render, so nothing piles up (and dies with a nt-for row).
            let dispose = null

            const render = () => {
                if (dispose) {
                    dispose()
                    dispose = null
                }

                const value = expressionService.evaluateExpression(expr, scope)
                element.innerHTML = value ?? ''

                const contentScope = Object.create(scope)
                dispose = app.createScopeLife(contentScope)

                app.detectElements(element, contentScope, controller, false, 'nt-compile')
            }

            render()

            if (attrs.listen !== 'false')
                (expressionService.extractPropertyPaths(expr) ?? []).forEach((path) => app.watch(path, scope, render))
        },
    }
}

// Names for dependency injection (a bundler may rename the real parameters).
BindCompile.$inject = ['app', 'expressionService']
