/** @typedef {import('../../app.js').NitroApp} NitroApp */
/** @typedef {import('../../services/expression.service.js').ExpressionService} ExpressionService */

/**
 * @param {NitroApp} app
 * @param {ExpressionService} expressionService
 */
export function BindLink(app, expressionService) {
    return {
        compile: function (attrs, element, scope) {
            if (element.__nt_link_processed) return
            element.__nt_link_processed = true

            // nt-link="item.Url"                         an expression that gives the address
            // nt-link="/page/5"                          a ready-made address
            // nt-link="/page?id={{ row.Id }}"            an address with {{ }} (re-rendered when row.Id changes)
            // bindAttributes() has already replaced the {{ }} of this attribute by its first value;
            // the original text (kept in __nt_attr_tpl) is what must be watched.
            const expr = (element.__nt_attr_tpl && element.__nt_attr_tpl['nt-link']) || attrs['nt-link']
            const hasTemplate = expr?.indexOf('{{') >= 0

            // An address such as "/page/5" is not an expression, but the expression service reads it as a
            // division (NaN). Only a string result counts as "the expression gave a link".
            const evaluate = () => {
                const value = hasTemplate
                    ? app.interpolate(expr, scope)
                    : expressionService.evaluateExpression(expr, scope)
                return typeof value === 'string' ? value : null
            }

            const apply = (value) => element.setAttribute('href', value !== null ? value : expr)

            const first = evaluate() // evaluated once here; listeners call it again only on change
            apply(first)

            if (hasTemplate) app.watchTemplate(expr, scope, () => apply(evaluate()))
            // Only a real expression is worth listening to; a ready-made address would otherwise be
            // mistaken for property names ("page", "static", ...).
            else if (first !== null)
                (expressionService.extractPropertyPaths(expr) ?? []).forEach((path) =>
                    app.watch(path, scope, () => apply(evaluate())),
                )
        },
    }
}

// Names for dependency injection (a bundler may rename the real parameters).
BindLink.$inject = ['app', 'expressionService']
