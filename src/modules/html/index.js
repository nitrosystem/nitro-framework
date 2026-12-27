// ----------------------------------------------------------------------------
//  html - HtmlSanitizer and nt-html
//
//  Add it to an app created with createApp() from 'nitro-framework/core':
//
//      import { createApp } from 'nitro-framework/core'
//      import html from 'nitro-framework/html'
//      const app = createApp().use(html)
//
//  The directive factories are also exported one by one, so a bundler keeps only what you import.
// ----------------------------------------------------------------------------

import { HtmlSanitizer } from './html-sanitizer.service.js'
import { BindHtml } from './nt-html.directive.js'

export { HtmlSanitizer, BindHtml }

export default function install(app) {
    app.service('htmlSanitizer', HtmlSanitizer)
    app.directive('nt-html', BindHtml)
}
