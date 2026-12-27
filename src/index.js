// ----------------------------------------------------------------------------
//  index.js - the default entry of nitro-framework: the engine plus the basic directives
//
//  text, link, class, if, for, model, click, change. Everything else is a separate module:
//  display, form, date, html, compile (see the imports below, or use 'nitro-framework/full').
// ----------------------------------------------------------------------------

import { createApp as createCoreApp, NitroApp, ExpressionService } from './core.js'
import basic from './modules/basic/index.js'

export { NitroApp, ExpressionService }

export function createApp() {
    return createCoreApp().use(basic)
}
