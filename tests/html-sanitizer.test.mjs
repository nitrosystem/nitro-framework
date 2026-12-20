// nt-html cleans its HTML by default (HtmlSanitizer), trusted="true" switches it off, and the service can be replaced.
import { JSDOM } from 'jsdom'

const dom = new JSDOM('<!doctype html><body></body>')
globalThis.document = dom.window.document
globalThis.Node = dom.window.Node
globalThis.Element = dom.window.Element
const { createApp, NitroApp, ExpressionService, HtmlSanitizer } = await import('../src/index.js')
const { BindHtml } = await import('../src/directives/content/nt-html.directive.js')

let pass = 0,
    fail = 0
const ok = (n, c, e) => {
    c ? pass++ : (fail++, console.log('   ->', e))
    console.log((c ? 'PASS ' : 'FAIL ') + n)
}

const sanitizer = new HtmlSanitizer()
const asHtml = (fragment) => {
    const box = document.createElement('div')
    box.appendChild(fragment)
    return box.innerHTML
}
const clean = (html) => asHtml(sanitizer.sanitize(html))

// Everything that is left must be on the allowlists; nothing else may exist in the result.
function violations(html) {
    const box = document.createElement('div')
    box.appendChild(sanitizer.sanitize(html))
    const found = []
    for (const el of Array.from(box.querySelectorAll('*'))) {
        const tag = el.localName
        if (!sanitizer.allowedTags.has(tag)) found.push('tag ' + tag)
        for (const attr of Array.from(el.attributes)) {
            const allowed = sanitizer.allowedAttributes
            const listed =
                allowed['*'].has(attr.name) || (allowed[tag] && allowed[tag].has(attr.name)) || attr.name === 'rel'
            if (!listed) found.push(`attribute ${tag}[${attr.name}]`)
            if (/^\s*(javascript|vbscript):/i.test(attr.value.replace(/[\u0000-\u0020]/g, ''))) found.push('script url')
        }
    }
    return found
}

// ---- payloads: the result must contain nothing outside the allowlists ----
const payloads = {
    'script tag': '<script>alert(1)</script>',
    'img onerror': '<img src=x onerror=alert(1)>',
    'svg onload': '<svg onload=alert(1)>',
    'script inside svg': '<svg><script>alert(1)</script></svg>',
    'javascript: href': '<a href="javascript:alert(1)">x</a>',
    'javascript: mixed case + tab': '<a href="  JaVa\tScRiPt:alert(1)">x</a>',
    'javascript: entity tab': '<a href="java&#x09;script:alert(1)">x</a>',
    'javascript: entity letter': '<a href="&#106;avascript:alert(1)">x</a>',
    'javascript: &colon;': '<a href="javascript&colon;alert(1)">x</a>',
    'leading space javascript:': '<a href=" javascript:alert(1)">x</a>',
    'data:text/html href': '<a href="data:text/html,<script>alert(1)</script>">x</a>',
    'vbscript: href': '<a href="vbscript:msgbox(1)">x</a>',
    'iframe javascript:': '<iframe src="javascript:alert(1)"></iframe>',
    'iframe srcdoc': '<iframe srcdoc="<script>alert(1)</script>"></iframe>',
    'object data': '<object data="javascript:alert(1)"></object>',
    'embed src': '<embed src="javascript:alert(1)">',
    'math href': '<math><mi xlink:href="javascript:alert(1)">x</mi></math>',
    'form + button': '<form action="javascript:alert(1)"><button formaction="javascript:alert(1)">x</button></form>',
    'input autofocus': '<input onfocus=alert(1) autofocus>',
    'body onload': '<body onload=alert(1)>x',
    'style url': '<div style="background:url(javascript:alert(1))">x</div>',
    'style overlay': '<div style="position:fixed;inset:0">x</div>',
    onclick: '<p onclick="alert(1)">x</p>',
    'img svg data url': '<img src="data:image/svg+xml,<svg onload=alert(1)>">',
    'img html data url': '<img src="data:text/html;base64,PHNjcmlwdD4=">',
    'style tag': '<style>*{x:expression(alert(1))}</style>',
    'link tag': '<link rel=stylesheet href="javascript:alert(1)">',
    'meta refresh': '<meta http-equiv=refresh content="0;url=javascript:alert(1)">',
    'base tag': '<base href="javascript:alert(1)//">',
    template: '<template><script>alert(1)</script></template>',
    noscript: '<noscript><p title="</noscript><img src=x onerror=alert(1)>"></noscript>',
    'mXSS svg style': '<svg></p><style><a id="</style><img src=1 onerror=alert(1)>">',
    'mXSS math':
        '<math><mtext><table><mglyph><style><!--</style><img title="--&gt;&lt;/mglyph&gt;&lt;img&Tab;src=1&Tab;onerror=alert(1)&gt;">',
    'select/template/style': '<select><template><style></select><img src=x onerror=alert(1)>',
    'unknown tag with action': '<isindex action=javascript:alert(1) type=image>',
    srcset: '<img srcset="javascript:alert(1) 1x" src="/a.png">',
    comment: '<!-- <img src=x onerror=alert(1)> --><b>c</b>',
    'nt- attributes': '<a nt-click="evil()" nt-html="x" nt-compile="y" href="/ok">x</a>',
    'id / name / data-*': '<div id="x" name="y" data-x="1" contenteditable accesskey="x">t</div>',
    textarea: '<textarea><img src=x onerror=alert(1)></textarea>',
    plaintext: '<plaintext><img src=x onerror=alert(1)>',
    xmp: '<xmp><img src=x onerror=alert(1)></xmp>',
}
for (const [name, html] of Object.entries(payloads)) {
    const found = violations(html)
    ok(`X ${name}`, found.length === 0, found.join(', ') + '  ->  ' + clean(html))
}

// ---- what must survive ----
ok(
    'K1 normal markup is kept',
    clean('<p class="a" title="t">Hi <b>there</b></p>') === '<p class="a" title="t">Hi <b>there</b></p>',
)
ok(
    'K2 table with colspan',
    clean('<table><tbody><tr><td colspan="2">x</td></tr></tbody></table>') ===
        '<table><tbody><tr><td colspan="2">x</td></tr></tbody></table>',
)
ok(
    'K3 http, https, mailto, tel, relative links',
    (() => {
        const urls = [
            'http://a.com/x',
            'https://a.com/x?y=1',
            'mailto:a@b.com',
            'tel:+123',
            '/page',
            'page?x=1',
            '#top',
            '//cdn.a.com/x',
        ]
        return urls.every((u) => clean(`<a href="${u}">x</a>`) === `<a href="${u}">x</a>`)
    })(),
)
ok(
    'K4 img with http src and size',
    clean('<img src="https://a.com/p.png" alt="p" width="10" height="5">') ===
        '<img src="https://a.com/p.png" alt="p" width="10" height="5">',
)
ok(
    'K5 data:image/png is allowed on img',
    clean('<img src="data:image/png;base64,AAAA">') === '<img src="data:image/png;base64,AAAA">',
)
ok('K6 data:image on a link is not', clean('<a href="data:image/png;base64,AAAA">x</a>') === '<a>x</a>')
ok(
    'K7 target gets rel="noopener noreferrer"',
    clean('<a href="/a" target="_blank">x</a>') === '<a href="/a" target="_blank" rel="noopener noreferrer">x</a>',
)
ok(
    'K8 text of removed script is not kept, text of unknown tags is',
    clean('a<script>b</script>c<form>d</form>') === 'acd',
)
ok('K9 text stays text (< is escaped, not parsed)', clean('1 &lt; 2 <b>&amp;</b>') === '1 &lt; 2 <b>&amp;</b>')
ok(
    'K10 a script author cannot add rel/target tricks: rel from input is dropped',
    clean('<a href="/a" rel="opener">x</a>') === '<a href="/a">x</a>',
)
ok(
    'K11 empty and non-string input',
    clean('') === '' && clean(null) === '' && clean(undefined) === '' && clean(5) === '5',
)
ok(
    'K12 very deep nesting does not throw',
    (() => {
        try {
            sanitizer.sanitize('<div>'.repeat(20000) + 'x')
            return true
        } catch (e) {
            return false
        }
    })(),
)

// ---- the directive ----
function mount(html, scope, app = createApp()) {
    const host = document.createElement('div')
    host.innerHTML = html
    document.body.appendChild(host)
    app.mount(host, scope)
    return { app, host }
}

{
    const scope = { t: '<b>1</b><img src=x onerror=alert(1)><script>alert(1)</script>' }
    const { host } = mount(`<div nt-html="t"></div>`, scope)
    const div = host.querySelector('div')
    ok('N1 nt-html cleans by default', div.innerHTML === '<b>1</b><img src="x">', div.innerHTML)
    scope.t = '<i>2</i>'
    ok('N2 re-render replaces the old content', div.innerHTML === '<i>2</i>', div.innerHTML)
    scope.t = null
    ok('N3 null keeps the last content (as before)', div.innerHTML === '<i>2</i>', div.innerHTML)
}
{
    const { host } = mount(`<div nt-html="o"></div>`, { o: { a: 1 } })
    ok('N4 an object is shown as JSON text', host.querySelector('div').textContent === '{"a":1}')
}
{
    const html = '<b onclick="x()">1</b><script>1</script>'
    const { host } = mount(`<div nt-html="t" trusted="true"></div>`, { t: html })
    const div = host.querySelector('div')
    ok(
        'T1 trusted="true" puts the HTML in as it is',
        !!div.querySelector('b[onclick]') && !!div.querySelector('script'),
    )
}
{
    const scope = { t: '<b onclick="x()">1</b>', flag: 'true' }
    const { host } = mount(`<div nt-html="t" trusted="{{ flag }}"></div>`, scope)
    ok(
        'T2 trusted coming from data ({{ }}) is ignored',
        host.querySelector('div').innerHTML === '<b>1</b>',
        host.innerHTML,
    )
}
{
    const scope = { t: '<b onclick="x()">1</b>' }
    const { host } = mount(
        `<div nt-html="t" trusted="false"></div><div nt-html="t" trusted="yes"></div><div nt-html="t" trusted></div>`,
        scope,
    )
    ok(
        'T3 only trusted="true" switches cleaning off',
        Array.from(host.querySelectorAll('div')).every((d) => d.innerHTML === '<b>1</b>'),
    )
}
{
    const scope = { user: { name: 'A' }, t: '<span nt-text="user.name"></span><a nt-click="x()" href="/a">l</a>' }
    const { host } = mount(`<div nt-html="t"></div>`, scope)
    ok(
        'T4 nt-html never runs directives inside its content',
        host.querySelector('div').innerHTML === '<span></span><a href="/a">l</a>',
        host.innerHTML,
    )
}
{
    const { host } = mount(`<div nt-html="" literal="true"></div><p nt-html="missing" literal="true"></p>`, {})
    ok('T5 literal="true" is cleaned too', host.querySelector('p').innerHTML === 'missing')
}

// ---- replaceable service ----
{
    class Shout {
        sanitize(html) {
            return String(html).toUpperCase() // a string is fine too
        }
    }
    const app = createApp().service('htmlSanitizer', Shout)
    const { host } = mount(`<div nt-html="t"></div>`, { t: '<b>x</b>' }, app)
    ok('R1 a replacement service that returns a string is used', host.querySelector('div').innerHTML === '<b>X</b>')
}
{
    class WithDetails extends HtmlSanitizer {
        constructor() {
            super()
            this.allowedTags.add('details')
            this.allowedTags.add('summary')
        }
    }
    const app = createApp().service('htmlSanitizer', WithDetails)
    const { host } = mount(
        `<div nt-html="t"></div>`,
        { t: '<details><summary>s</summary>d<script>1</script></details>' },
        app,
    )
    ok(
        'R2 a subclass can extend the allowlist',
        host.querySelector('div').innerHTML === '<details><summary>s</summary>d</details>',
        host.innerHTML,
    )
}
{
    const app = new NitroApp()
    app.service('expressionService', ExpressionService)
    app.directive('nt-html', BindHtml)
    let message = ''
    try {
        mount(`<div nt-html="t"></div>`, { t: '<b>x</b>' }, app)
    } catch (e) {
        message = e.message
    }
    ok(
        'R3 no sanitizer registered -> fails with a clear message instead of rendering unclean HTML',
        /htmlSanitizer/.test(message),
        message,
    )
    const { host } = mount(`<div nt-html="t" trusted="true"></div>`, { t: '<b>x</b>' }, app)
    ok('R4 ... unless the content is trusted', host.querySelector('div').innerHTML === '<b>x</b>')
}

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
