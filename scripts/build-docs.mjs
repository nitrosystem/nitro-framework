// Builds llms-full.txt: every documentation page in one file, in the order of llms.txt.
//   Usage: npm run docs:build
// The tests compare the file with the output of buildLlmsFull(), so it cannot go out of date.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const RAW = 'https://raw.githubusercontent.com/nitrosystem/nitro-framework/main/'

export function docsInOrder() {
    const index = readFileSync(resolve(root, 'llms.txt'), 'utf8').replace(/\r\n/g, '\n')
    const files = []
    for (const m of index.matchAll(/\]\(([^)\s]+)\)/g)) {
        if (m[1].indexOf(RAW) !== 0) continue
        const path = m[1].slice(RAW.length)
        if (/^docs\/.*\.md$/.test(path)) files.push(path)
    }
    return files
}

export function buildLlmsFull() {
    const intro = readFileSync(resolve(root, 'llms.txt'), 'utf8')
        .replace(/\r\n/g, '\n')
        .split('\n## ')[0]
        .replace(/\s+$/, '')
        .replace(/^# nitro-framework/, '# nitro-framework: complete documentation')

    const parts = [
        intro,
        'Every page of `docs/` follows, in the order of llms.txt, each introduced by its path. The machine-readable reference `docs/api.json` is a separate file.',
    ]

    for (const file of docsInOrder()) {
        const text = readFileSync(resolve(root, file), 'utf8').replace(/\r\n/g, '\n').replace(/\s+$/, '')
        parts.push(`\n<!-- ===== file: ${file} ===== -->\n\n${text}`)
    }

    return parts.join('\n\n') + '\n'
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const text = buildLlmsFull()
    writeFileSync(resolve(root, 'llms-full.txt'), text)
    console.log(`llms-full.txt  ${(text.length / 1024).toFixed(1)} KB, ${docsInOrder().length} pages`)
}
