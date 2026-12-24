import { createCall } from '../../libs/event-call.lib.js'

/** @typedef {import('../../app.js').NitroApp} NitroApp */
/** @typedef {import('../../services/expression.service.js').ExpressionService} ExpressionService */

/**
 * @param {NitroApp} app
 * @param {ExpressionService} expressionService
 */
export function BindClick(app, expressionService) {
    return {
        compile: function (attrs, element, scope, controller) {
            // Prevent double-binding if this directive runs more than once on the same element
            if (element.__nt_click_processed) return
            element.__nt_click_processed = true

            // "fn(a, b)" is parsed once here; the call (literals / scope values) is resolved on every click
            const call = createCall(app, expressionService, attrs['nt-click'])

            element.addEventListener('click', () => call(scope, element))
        },
    }
}

// Names for dependency injection (a bundler may rename the real parameters).
BindClick.$inject = ['app', 'expressionService']
