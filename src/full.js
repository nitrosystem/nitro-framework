// ----------------------------------------------------------------------------
//  full.js - everything in one import ('nitro-framework/full')
//
//  The engine and every module: basic, display, form, date, html, compile.
//  Use the smaller entries (core + the modules you need) when size or security surface matters.
// ----------------------------------------------------------------------------

import { createApp as createCoreApp, NitroApp, ExpressionService } from './core.js'
import basic from './modules/basic/index.js'
import display from './modules/display/index.js'
import form from './modules/form/index.js'
import date from './modules/date/index.js'
import html from './modules/html/index.js'
import compile from './modules/compile/index.js'

export { NitroApp, ExpressionService }
export { DateService } from './modules/date/index.js'
export { HtmlSanitizer } from './modules/html/index.js'

export function createApp() {
    return createCoreApp().use(basic).use(display).use(form).use(date).use(html).use(compile)
}
