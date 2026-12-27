// ----------------------------------------------------------------------------
//  html-sanitizer.service.js - the default cleaner behind nt-html.
//
//  sanitize(html) -> DocumentFragment that is safe to put in the page.
//
//  How it works (no dependency):
//    1. The text is parsed inside an inert <template>: no script runs and no image loads while parsing.
//    2. The parsed tree is NOT cleaned in place. A brand new tree is built from it, and only tags and
//       attributes found in the allowlists below are created. Everything else simply does not exist
//       in the result, so there is nothing left to forget to remove.
//    3. The result is never turned back into a string, so it cannot be re-parsed into something else
//       (mutation XSS).
//
//  What is removed:
//    - on* attributes, style, id, name, data-*, nt-* ... (not in the allowlist)
//    - <script> <style> <iframe> <object> <embed> <svg> <math> <template> ... (removed with their content)
//    - any other unknown tag: the tag is removed, its text and allowed children stay
//    - javascript: / vbscript: / data: URLs (only a:href http, https, mailto, tel; img:src http, https and
//      data:image/png|gif|jpeg|webp;base64)
//    - id and name are not allowed on purpose: they can overwrite global variables (DOM clobbering)
//
//  Replace it with your own (a different allowlist, DOMPurify ...):
//      app.service('htmlSanitizer', MySanitizer)
//  The only contract: sanitize(html) returns a DocumentFragment, or a string that is already safe.
//  Extend the lists by subclassing:
//      class MySanitizer extends HtmlSanitizer {
//          constructor() { super(); this.allowedTags.add('details'); this.allowedAttributes['*'].add('lang') }
//      }
// ----------------------------------------------------------------------------

const XHTML = 'http://www.w3.org/1999/xhtml'
const MAX_DEPTH = 100 // deeper content is dropped (protects against absurdly nested input)

const words = (text) => text.split(' ')

export class HtmlSanitizer {
    constructor() {
        this.allowedTags = new Set(
            words(
                'p div span br hr b strong i em u s del ins small mark sub sup abbr q cite kbd code pre blockquote ' +
                    'h1 h2 h3 h4 h5 h6 ul ol li dl dt dd table caption colgroup col thead tbody tfoot tr th td ' +
                    'a img figure figcaption',
            ),
        )

        // '*' is allowed on every tag, the other keys only on that tag
        this.allowedAttributes = {
            '*': new Set(words('class title lang dir')),
            a: new Set(words('href target')),
            img: new Set(words('src alt width height')),
            ol: new Set(words('start type reversed')),
            col: new Set(['span']),
            colgroup: new Set(['span']),
            td: new Set(words('colspan rowspan')),
            th: new Set(words('colspan rowspan')),
        }

        // attributes that hold a URL -> the schemes they may use (a URL without a scheme is relative, always fine)
        this.urlSchemes = {
            href: ['http', 'https', 'mailto', 'tel'],
            src: ['http', 'https'],
        }

        // removed together with everything inside them
        this.dropWithContent = new Set(
            words(
                'script style iframe frame frameset object embed applet noscript template svg math link meta base ' +
                    'head title noembed noframes',
            ),
        )
    }

    sanitize(html) {
        const result = document.createDocumentFragment()
        const template = document.createElement('template')
        template.innerHTML = String(html ?? '')
        this._copyChildren(template.content, result, 0)
        return result
    }

    _copyChildren(from, to, depth) {
        if (depth > MAX_DEPTH) return

        for (const node of Array.from(from.childNodes)) {
            if (node.nodeType === 3 /* TEXT_NODE */) to.appendChild(document.createTextNode(node.nodeValue))
            else if (node.nodeType === 1 /* ELEMENT_NODE */) this._copyElement(node, to, depth)
            // comments, processing instructions ... are dropped
        }
    }

    _copyElement(node, to, depth) {
        const tag = node.localName

        // svg / math (and anything else outside the HTML namespace) never comes through
        if (node.namespaceURI !== XHTML || this.dropWithContent.has(tag)) return

        // unknown tag: drop the tag only, keep what is inside it (it is checked the same way)
        if (!this.allowedTags.has(tag)) return this._copyChildren(node, to, depth + 1)

        const element = document.createElement(tag)
        this._copyAttributes(node, element, tag)
        this._copyChildren(node, element, depth + 1)
        to.appendChild(element)
    }

    _copyAttributes(node, element, tag) {
        const common = this.allowedAttributes['*']
        const own = this.allowedAttributes[tag]

        for (const attr of Array.from(node.attributes)) {
            const name = attr.name.toLowerCase()
            if (!common.has(name) && !(own && own.has(name))) continue

            const schemes = this.urlSchemes[name]
            if (schemes && !this._isSafeUrl(attr.value, schemes, tag === 'img' && name === 'src')) continue

            element.setAttribute(name, attr.value)
        }

        // a link that opens a new window must not get access to this page
        if (tag === 'a' && element.hasAttribute('target')) element.setAttribute('rel', 'noopener noreferrer')
    }

    _isSafeUrl(value, schemes, allowImageData) {
        // browsers ignore control characters and spaces inside a URL ("java\tscript:" is "javascript:")
        const url = String(value).replace(/[\u0000-\u0020\u007f-\u009f]/g, '')
        const match = /^([a-z][a-z0-9+.-]*):/i.exec(url)

        if (!match) return true // relative URL: "/page", "page?x=1", "#top"
        if (schemes.indexOf(match[1].toLowerCase()) >= 0) return true

        return allowImageData && /^data:image\/(png|gif|jpe?g|webp);base64,/i.test(url)
    }
}
