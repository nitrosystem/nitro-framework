// Runs every *.test.mjs in this folder and fails if any suite fails.
// Each suite runs twice, in its own process: once normally, and once with the string methods replaced
// by the versions an old ASP.NET AJAX script puts on String.prototype (fixtures/legacy-string-overrides.mjs).
// The second run makes sure the framework also works on such pages.
import { readdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const dir = dirname(fileURLToPath(import.meta.url))
const legacy = pathToFileURL(join(dir, 'fixtures', 'legacy-string-overrides.mjs')).href
let failed = 0

for (const file of readdirSync(dir)
    .filter((f) => f.endsWith('.test.mjs'))
    .sort()) {
    for (const mode of ['', 'legacy strings']) {
        const args = mode ? ['--import', legacy, join(dir, file)] : [join(dir, file)]
        const result = spawnSync(process.execPath, args, { encoding: 'utf8' })
        const summary = (result.stdout.match(/\d+ passed, \d+ failed/) || ['(no summary)'])[0]
        console.log(`${result.status === 0 ? 'ok  ' : 'FAIL'} ${file.padEnd(22)} ${summary}  ${mode}`.trimEnd())
        if (result.status !== 0) {
            failed++
            console.log(
                result.stdout
                    .split('\n')
                    .filter((l) => /FAIL|Error|^\s+->/.test(l))
                    .join('\n') + result.stderr,
            )
        }
    }
}

process.exit(failed ? 1 : 0)
