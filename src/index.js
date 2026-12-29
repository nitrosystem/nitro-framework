// ----------------------------------------------------------------------------
//  index.js - 'nitro-framework' has no default entry on purpose.
//
//  You choose what the page gets: the engine ('nitro-framework/core') and the modules you need.
//
//      import { createApp } from 'nitro-framework/core'
//      import basic from 'nitro-framework/basic'      // nt-text, nt-link, nt-class, nt-if, nt-for, nt-model, nt-click, nt-change
//      import display from 'nitro-framework/display'  // nt-style, nt-show, nt-hide
//      import form from 'nitro-framework/form'        // nt-disabled, nt-readonly, nt-maxlength
//      import date from 'nitro-framework/date'        // nt-date, DateService, date()
//      import html from 'nitro-framework/html'        // nt-html, HtmlSanitizer
//      import compile from 'nitro-framework/compile'  // nt-compile (trusted templates only)
//
//      const app = createApp().use(basic).use(display)
//
//  Everything in one import: 'nitro-framework/full'.
// ----------------------------------------------------------------------------

throw new Error(
    "nitro-framework has no default entry. Import the engine from 'nitro-framework/core' and add the modules you need " +
        "(basic, display, form, date, html, compile), or import everything from 'nitro-framework/full'. " +
        'See https://github.com/nitrosystem/nitro-framework/blob/main/docs/guides/modules.md',
)
