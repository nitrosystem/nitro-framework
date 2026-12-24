import { createCall } from '../../libs/event-call.lib.js'

/** @typedef {import('../../app.js').NitroApp} NitroApp */
/** @typedef {import('../../services/expression.service.js').ExpressionService} ExpressionService */

/**
 * @param {NitroApp} app
 * @param {ExpressionService} expressionService
 */
export function BindChange(app, expressionService) {
    return {
        compile: function (attrs, element, scope, controller) {
            if (element.__nt_change_processed) return
            element.__nt_change_processed = true

            // Same syntax and rules as nt-click: nt-change="fn.set('key', row.Id)"
            // (quoted strings with commas / single quotes now work; the old version crashed on them)
            const call = createCall(app, expressionService, attrs['nt-change'])

            element.addEventListener('change', () => call(scope, element))
        },
    }
}

// Names for dependency injection (a bundler may rename the real parameters).
BindChange.$inject = ['app', 'expressionService']
