// Finds a source file by its short name, e.g. MAP['nt-for'] -> 'directives/structure/nt-for.directive.js'
import { readdirSync, statSync } from 'node:fs'
import { join, relative, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', 'src')
export const MAP = {}

;(function walk(dir) {
    for (const name of readdirSync(dir)) {
        const full = join(dir, name)
        if (statSync(full).isDirectory()) walk(full)
        else if (name.endsWith('.js'))
            MAP[name.replace(/(\.directive)?\.js$/, '')] = relative(SRC, full).split('\\').join('/')
    }
})(SRC)
