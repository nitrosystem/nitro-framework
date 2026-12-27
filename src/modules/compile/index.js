// ----------------------------------------------------------------------------
//  compile - nt-compile (HTML templates whose directives run)
//
//  Add it to an app created with createApp() from 'nitro-framework/core':
//
//      import { createApp } from 'nitro-framework/core'
//      import compile from 'nitro-framework/compile'
//      const app = createApp().use(compile)
//
//  The directive factories are also exported one by one, so a bundler keeps only what you import.
//
//  SECURITY: nt-compile does not clean the HTML. Import this module only if you need it, and only with templates you wrote.
// ----------------------------------------------------------------------------

import { BindCompile } from './nt-compile.directive.js'

export { BindCompile }

export default function install(app) {
    app.directive('nt-compile', BindCompile)
}
