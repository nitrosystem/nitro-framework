// ----------------------------------------------------------------------------
//  core.js - the engine, without any directive
//
//  NitroApp (reactive engine, interpolation, DI, contexts) and the ExpressionService.
//  createApp() returns an app that can evaluate expressions; it has no directives yet.
//
//      import { createApp } from 'nitro-framework/core'
//      import basic from 'nitro-framework/basic'
//      const app = createApp().use(basic)
// ----------------------------------------------------------------------------

import { NitroApp } from './app.js'
import { ExpressionService } from './services/expression.service.js'

export { NitroApp, ExpressionService }

export function createApp() {
    return new NitroApp().service('expressionService', ExpressionService)
}
