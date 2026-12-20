// ----------------------------------------------------------------------------
//  create-app.js - "batteries included" app: NitroApp + the generic services and directives.
//
//  NitroApp alone is empty (it needs expressionService to work). createApp() gives a ready app:
//      const app = createApp();
//      app.mount('#app', scope);
//  Add your own parts afterwards with app.service / directive / filter / function / use.
//  Nothing here knows about your application (modules, API, paging ...).
// ----------------------------------------------------------------------------

import { NitroApp } from './app.js'

import { GlobalService } from './services/global.service.js'
import { ExpressionService } from './services/expression.service.js'
import { DateService } from './services/date.service.js'
import { HtmlSanitizer } from './services/html-sanitizer.service.js'

import { BindModel } from './directives/form/nt-model.directive.js'
import { BindText } from './directives/content/nt-text.directive.js'
import { BindHtml } from './directives/content/nt-html.directive.js'
import { BindCompile } from './directives/content/nt-compile.directive.js'
import { BindDate } from './directives/content/nt-date.directive.js'
import { BindLink } from './directives/content/nt-link.directive.js'
import { BindClass } from './directives/display/nt-class.directive.js'
import { BindStyle } from './directives/display/nt-style.directive.js'
import { BindIf } from './directives/structure/nt-if.directive.js'
import { BindShow } from './directives/display/nt-show.directive.js'
import { BindHide } from './directives/display/nt-hide.directive.js'
import { BindDisabled } from './directives/form/nt-disabled.directive.js'
import { BindReadonly } from './directives/form/nt-readonly.directive.js'
import { BindMaxLength } from './directives/form/nt-maxlength.directive.js'
import { BindFor } from './directives/structure/nt-for.directive.js'
import { BindClick } from './directives/events/nt-click.directive.js'
import { BindChange } from './directives/events/nt-change.directive.js'

export function createApp() {
    const app = new NitroApp()

    // services (expressionService must come before dateService)
    app.service('globalService', GlobalService)
    app.service('expressionService', ExpressionService)
    app.service('dateService', DateService)
    app.service('htmlSanitizer', HtmlSanitizer)

    // directives
    app.directive('nt-model', BindModel)
    app.directive('nt-text', BindText)
    app.directive('nt-html', BindHtml)
    app.directive('nt-compile', BindCompile)
    app.directive('nt-date', BindDate)
    app.directive('nt-link', BindLink)
    app.directive('nt-class', BindClass)
    app.directive('nt-style', BindStyle)
    app.directive('nt-if', BindIf)
    app.directive('nt-show', BindShow)
    app.directive('nt-hide', BindHide)
    app.directive('nt-disabled', BindDisabled)
    app.directive('nt-readonly', BindReadonly)
    app.directive('nt-maxlength', BindMaxLength)
    app.directive('nt-for', BindFor)
    app.directive('nt-click', BindClick)
    app.directive('nt-change', BindChange)

    return app
}
