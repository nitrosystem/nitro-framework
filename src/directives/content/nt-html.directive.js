/** @typedef {import('../../app.js').NitroApp} NitroApp */
/** @typedef {import('../../services/expression.service.js').ExpressionService} ExpressionService */
/** @typedef {import('../../services/html-sanitizer.service.js').HtmlSanitizer} HtmlSanitizer */

// nt-html="expr"            the HTML is cleaned by the htmlSanitizer service before it reaches the page.
// nt-html="expr" trusted="true"   the HTML is put in the page as it is (you take responsibility for it).
//
// `trusted` only counts when it is written in the template itself. A value that comes from data
// (trusted="{{ x }}") is ignored, so content from users can never switch the cleaning off.
// Need the directives inside the HTML to run too? That is nt-compile (trusted templates only).

/**
 * @param {NitroApp} app
 * @param {ExpressionService} expressionService
 * @param {HtmlSanitizer} htmlSanitizer
 */
export function BindHtml(app, expressionService, htmlSanitizer) {
    return {
        compile: function (attrs, element, scope) {
            if (element.__nt_html_processed) return
            element.__nt_html_processed = true

            const expr = attrs['nt-html']
            if (!expr) return

            const trusted = attrs.trusted === 'true' && !(element.__nt_attrs && element.__nt_attrs.trusted)

            // fail closed: without a sanitizer untrusted HTML must not be rendered at all
            if (!trusted && !htmlSanitizer)
                throw new Error(
                    'nt-html: no "htmlSanitizer" service is registered (use createApp(), or add trusted="true").',
                )

            const write = (html) => {
                if (trusted) {
                    element.innerHTML = html
                    return
                }

                const clean = htmlSanitizer.sanitize(html)
                element.textContent = ''

                // a replacement sanitizer may return a (safe) string instead of a DocumentFragment
                if (typeof clean === 'string') element.innerHTML = clean
                else element.appendChild(clean)
            }

            const render = () => {
                const value = expressionService.evaluateExpression(expr, scope)
                if (value !== null && value !== undefined)
                    write(typeof value == 'string' ? value : JSON.stringify(value))
                else {
                    if (attrs.literal == 'true') write(expr)
                }
            }

            render()

            // listen to the paths inside the expression ("a + b", "x ? y : z" are not paths themselves)
            if (attrs.listen !== 'false')
                (expressionService.extractPropertyPaths(expr) ?? []).forEach((path) => app.watch(path, scope, render))
        },
    }
}

// Names for dependency injection (a bundler may rename the real parameters).
BindHtml.$inject = ['app', 'expressionService', 'htmlSanitizer']
