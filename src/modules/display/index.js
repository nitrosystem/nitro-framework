// ----------------------------------------------------------------------------
//  display - nt-style, nt-show, nt-hide
//
//  Add it to an app created with createApp() from 'nitro-framework/core':
//
//      import { createApp } from 'nitro-framework/core'
//      import display from 'nitro-framework/display'
//      const app = createApp().use(display)
//
//  The directive factories are also exported one by one, so a bundler keeps only what you import.
// ----------------------------------------------------------------------------

import { BindStyle } from './nt-style.directive.js'
import { BindShow } from './nt-show.directive.js'
import { BindHide } from './nt-hide.directive.js'

export { BindStyle, BindShow, BindHide }

export default function install(app) {
    app.directive('nt-style', BindStyle)
    app.directive('nt-show', BindShow)
    app.directive('nt-hide', BindHide)
}
