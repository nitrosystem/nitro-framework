// ----------------------------------------------------------------------------
//  basic - the directives most pages need
//
//  Add it to an app created with createApp() from 'nitro-framework/core':
//
//      import { createApp } from 'nitro-framework/core'
//      import basic from 'nitro-framework/basic'
//      const app = createApp().use(basic)
//
//  The directive factories are also exported one by one, so a bundler keeps only what you import.
// ----------------------------------------------------------------------------

import { BindText } from './nt-text.directive.js'
import { BindLink } from './nt-link.directive.js'
import { BindClass } from './nt-class.directive.js'
import { BindIf } from './nt-if.directive.js'
import { BindFor } from './nt-for.directive.js'
import { BindModel } from './nt-model.directive.js'
import { BindClick } from './nt-click.directive.js'
import { BindChange } from './nt-change.directive.js'

export { BindText, BindLink, BindClass, BindIf, BindFor, BindModel, BindClick, BindChange }

export default function install(app) {
    app.directive('nt-text', BindText)
    app.directive('nt-link', BindLink)
    app.directive('nt-class', BindClass)
    app.directive('nt-if', BindIf)
    app.directive('nt-for', BindFor)
    app.directive('nt-model', BindModel)
    app.directive('nt-click', BindClick)
    app.directive('nt-change', BindChange)
}
