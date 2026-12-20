// Builds the browser bundles into dist/.   Usage: npm run build
//
//   dist/nitro-framework.esm.js        readable ES module (debugging)
//   dist/nitro-framework.esm.min.js    minified ES module  (<script type="module"> / bundlers)
//   dist/nitro-framework.iife.min.js   minified classic script, global name: NitroFramework
//
// Each minified file also gets a pre-compressed copy (.gz and .br), the size a browser downloads.
// A server that supports pre-compressed files can serve them as they are.
//
// Identifiers are NOT renamed: dependency injection reads parameter names
// (function BindFor(app, expressionService) ...), so renaming them would break it.
import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { gzipSync, brotliCompressSync } from 'node:zlib'

rmSync('dist', { recursive: true, force: true })
mkdirSync('dist')

const common = {
    entryPoints: ['src/index.js'],
    bundle: true,
    target: 'es2020',
    legalComments: 'none',
    sourcemap: true,
    logLevel: 'warning',
}

const minify = { minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: false }

await build({ ...common, format: 'esm', outfile: 'dist/nitro-framework.esm.js' })
await build({ ...common, ...minify, format: 'esm', outfile: 'dist/nitro-framework.esm.min.js' })
await build({
    ...common,
    ...minify,
    format: 'iife',
    globalName: 'NitroFramework',
    outfile: 'dist/nitro-framework.iife.min.js',
})

// The size we promise in the README ("~16 KB gzipped"). The build fails when the minified bundle gets
// bigger than this, so the core cannot grow without anyone noticing. Raise it on purpose, not by accident.
const MAX_GZIP_KB = 20

const kb = (n) => (n / 1024).toFixed(1).padStart(6) + ' KB'
const files = ['nitro-framework.esm.js', 'nitro-framework.esm.min.js', 'nitro-framework.iife.min.js']
for (const file of files) {
    const code = readFileSync('dist/' + file)
    const gz = gzipSync(code, { level: 9 })
    const br = brotliCompressSync(code)
    if (file.includes('.min.')) {
        writeFileSync('dist/' + file + '.gz', gz)
        writeFileSync('dist/' + file + '.br', br)
    }
    console.log(file.padEnd(40), kb(code.length), ' gzip', kb(gz.length), ' brotli', kb(br.length))
    if (file.includes('.min.') && gz.length > MAX_GZIP_KB * 1024) {
        console.error(
            `\nSize budget exceeded: ${file} is ${kb(gz.length).trim()} gzipped, the limit is ${MAX_GZIP_KB} KB.`,
        )
        process.exitCode = 1
    }
}
