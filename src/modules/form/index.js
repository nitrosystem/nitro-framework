// ----------------------------------------------------------------------------
//  form - nt-disabled, nt-readonly, nt-maxlength
//
//  Add it to an app created with createApp() from 'nitro-framework/core':
//
//      import { createApp } from 'nitro-framework/core'
//      import form from 'nitro-framework/form'
//      const app = createApp().use(form)
//
//  The directive factories are also exported one by one, so a bundler keeps only what you import.
// ----------------------------------------------------------------------------

import { BindDisabled } from './nt-disabled.directive.js'
import { BindReadonly } from './nt-readonly.directive.js'
import { BindMaxLength } from './nt-maxlength.directive.js'

export { BindDisabled, BindReadonly, BindMaxLength }

export default function install(app) {
    app.directive('nt-disabled', BindDisabled)
    app.directive('nt-readonly', BindReadonly)
    app.directive('nt-maxlength', BindMaxLength)
}
