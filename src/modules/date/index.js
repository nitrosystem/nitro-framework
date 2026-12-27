// ----------------------------------------------------------------------------
//  date - DateService, nt-date and the date() expression function
//
//  Add it to an app created with createApp() from 'nitro-framework/core':
//
//      import { createApp } from 'nitro-framework/core'
//      import date from 'nitro-framework/date'
//      const app = createApp().use(date)
//
//  The directive factories are also exported one by one, so a bundler keeps only what you import.
// ----------------------------------------------------------------------------

import { DateService } from './date.service.js'
import { BindDate } from './nt-date.directive.js'

export { DateService, BindDate }

export default function install(app) {
    app.service('dateService', DateService) // needs expressionService (registered by createApp)
    app.directive('nt-date', BindDate)
}
