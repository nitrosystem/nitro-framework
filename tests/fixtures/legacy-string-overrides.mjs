// Preloaded (node --import) to make the test run look like a page where an old ASP.NET AJAX script
// is loaded. The five implementations below are copied from what such a page really has on
// String.prototype (printed with String.prototype.trim.toString() etc. in the browser console).
// They are installed the way that script does it: a plain, enumerable assignment, in sloppy mode.
//
// They only know the one-argument form with a string argument. The test tools (Node, jsdom) also call
// these methods in other ways, so any other call shape is handed to the native method, EXCEPT when the
// call comes from the framework's own code (src/): that call would break on such a page, so it throws.
import { fileURLToPath } from 'node:url'

const srcDir = fileURLToPath(new URL('../../src/', import.meta.url))
const sloppy = (source) => (0, eval)('(' + source + ')')

const legacy = {
    trim: sloppy('function(){return this.replace(/^\\s+|\\s+$/g,"")}'),
    trimStart: sloppy('function(){return this.replace(/^\\s+/,"")}'),
    trimEnd: sloppy('function(){return this.replace(/\\s+$/,"")}'),
    startsWith: sloppy('function(a){return this.substr(0,a.length)===a}'),
    endsWith: sloppy('function(a){return this.substr(this.length-a.length)===a}'),
}

for (const name of Object.keys(legacy)) {
    const native = String.prototype[name]
    String.prototype[name] = function (...args) {
        const supported = args.length === legacy[name].length && (args.length === 0 || typeof args[0] === 'string')
        if (supported) return legacy[name].apply(this, args)
        if (new Error().stack.includes(srcDir))
            throw new Error(
                `String.prototype.${name}(${args.map((a) => typeof a).join(', ')}) is not safe on pages with the old AJAX script`,
            )
        return native.apply(this, args)
    }
}
