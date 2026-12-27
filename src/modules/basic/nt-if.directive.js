import { trim } from '../../utils/string.util.js'

/** @typedef {import('../../app.js').NitroApp} NitroApp */
/** @typedef {import('../../services/expression.service.js').ExpressionService} ExpressionService */

/**
 * @param {NitroApp} app
 * @param {ExpressionService} expressionService
 */
export function BindIf(app, expressionService) {
    return {
        terminal: true,
        priority: 90,
        compile: function (attrs, element, scope, controller) {
            if (element.__nt_if_processed) return
            element.__nt_if_processed = true

            const raw = attrs['nt-if']
            const expr = typeof raw === 'string' ? trim(raw) : raw

            const comment = document.createComment('nt-if')
            const parent = element.parentNode
            if (!parent) return

            // Children are compiled lazily: the first time the condition is true, and only once.
            // While the condition is false nothing inside is bound, no listener is created.
            // (Reactive {{ }} and directives keep the content up to date after that.)
            let compiled = false

            const render = () => {
                const value = !!expressionService.evaluateCondition(expr, scope)
                element.setAttribute('nt-if-val', value)

                if (value) {
                    if (element.parentNode !== parent) {
                        if (comment.parentNode === parent) parent.replaceChild(element, comment)
                        else return // the parent was rebuilt by someone else
                    }

                    if (!compiled) {
                        compiled = true
                        app.bindAttributes(element, scope)
                        app.detectElements(element, scope, controller, false, 'nt-if')
                    }
                } else if (element.parentNode === parent) {
                    parent.replaceChild(comment, element)
                }
            }

            render()

            if (typeof expr === 'string') {
                const parts = expressionService.extractPropertyPaths(expr) ?? []
                parts.forEach((item) => app.watch(item, scope, render))
            }
        },
    }
}

// Names for dependency injection (a bundler may rename the real parameters).
BindIf.$inject = ['app', 'expressionService']
