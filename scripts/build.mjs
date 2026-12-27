// Builds the browser bundles into dist/.   Usage: npm run build
//
//   Every entry of the package is a separate file, so a page downloads only what it uses:
//
//   dist/nitro-framework.*        engine + basic directives (the default entry)        esm, esm.min, iife.min
//   dist/nitro-framework-full.*   everything (core + all modules)                      esm, esm.min, iife.min
//   dist/core.*                   engine only, no directives                           esm, esm.min
//   dist/basic.*  display.*  form.*  date.*  html.*  compile.*   one module each      esm, esm.min
//
//   *.esm.js        readable ES module (debugging)
//   *.esm.min.js    minified ES module  (<script type="module"> / bundlers)
//   *.iife.min.js   minified classic script, global name: NitroFramework
//
// Each minified file also gets a pre-compressed copy (.gz and .br), the size a browser downloads.
//
// Identifiers are NOT renamed: dependency injection reads parameter names
// (function BindFor(app, expressionService) ...), so renaming them would break it.
//
// Every file has a size budget (gzipped). The build fails when a file gets bigger, so nothing grows
// without anyone noticing. Raise a limit on purpose, not by accident.
import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { gzipSync, brotliCompressSync } from 'node:zlib'

const entries = [
    { name: 'nitro-framework', entry: 'src/index.js', iife: true, maxGzipKb: 12 },
    { name: 'nitro-framework-full', entry: 'src/full.js', iife: true, maxGzipKb: 20 },
    { name: 'core', entry: 'src/core.js', maxGzipKb: 9 },
    { name: 'basic', entry: 'src/modules/basic/index.js', maxGzipKb: 4 },
    { name: 'display', entry: 'src/modules/display/index.js', maxGzipKb: 3 },
    { name: 'form', entry: 'src/modules/form/index.js', maxGzipKb: 3 },
    { name: 'date', entry: 'src/modules/date/index.js', maxGzipKb: 4 },
    { name: 'html', entry: 'src/modules/html/index.js', maxGzipKb: 3 },
    { name: 'compile', entry: 'src/modules/compile/index.js', maxGzipKb: 2 },
]

rmSync('dist', { recursive: true, force: true })
mkdirSync('dist')

const common = {
    bundle: true,
    target: 'es2020',
    legalComments: 'none',
    sourcemap: true,
    logLevel: 'warning',
}
const minify = { minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: false }

const kb = (n) => (n / 1024).toFixed(1).padStart(6) + ' KB'
const built = []

for (const { name, entry, iife, maxGzipKb } of entries) {
    await build({ ...common, entryPoints: [entry], format: 'esm', outfile: `dist/${name}.esm.js` })
    await build({ ...common, ...minify, entryPoints: [entry], format: 'esm', outfile: `dist/${name}.esm.min.js` })
    built.push({ file: `${name}.esm.js`, maxGzipKb })
    built.push({ file: `${name}.esm.min.js`, maxGzipKb })

    if (iife) {
        await build({
            ...common,
            ...minify,
            entryPoints: [entry],
            format: 'iife',
            globalName: 'NitroFramework',
            outfile: `dist/${name}.iife.min.js`,
        })
        built.push({ file: `${name}.iife.min.js`, maxGzipKb })
    }
}

for (const { file, maxGzipKb } of built) {
    const code = readFileSync('dist/' + file)
    const gz = gzipSync(code, { level: 9 })
    const br = brotliCompressSync(code)
    const minified = file.includes('.min.')

    if (minified) {
        writeFileSync('dist/' + file + '.gz', gz)
        writeFileSync('dist/' + file + '.br', br)
    }

    console.log(file.padEnd(40), kb(code.length), ' gzip', kb(gz.length), ' brotli', kb(br.length))

    if (minified && gz.length > maxGzipKb * 1024) {
        console.error(`\nSize budget exceeded: ${file} is ${kb(gz.length).trim()} gzipped, the limit is ${maxGzipKb} KB.`)
        process.exitCode = 1
    }
}
