import { readFileSync } from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'
import { findCopyViolations } from '../src/lib/content/copyRules.ts'
import { contentSources } from '../src/lib/content/sources/index.ts'

const PREFIX = 'virtual:content/'

/** Serves every JSON content source as `virtual:content/<id>`, validated at build time. */
export function jsonContent(): Plugin {
  let root = ''
  return {
    name: 'json-content',
    configResolved(config) {
      root = config.root
    },
    resolveId(id) {
      return id.startsWith(PREFIX) ? `\0${id}` : undefined
    },
    load(id) {
      if (!id.startsWith(`\0${PREFIX}`)) return undefined
      const source = contentSources.find((entry) => entry.id === id.slice(PREFIX.length + 1))
      if (!source) throw new Error(`Unknown content source "${id.slice(1)}".`)

      const names = Object.values(source.files).join(', ')
      const raw: Record<string, unknown> = {}
      for (const [key, file] of Object.entries(source.files)) {
        const absolute = path.resolve(root, file)
        this.addWatchFile(absolute)
        try {
          raw[key] = JSON.parse(readFileSync(absolute, 'utf8'))
        } catch (error) {
          throw new Error(`${file}: ${(error as Error).message}`)
        }
      }

      let value: unknown
      try {
        value = source.build(raw)
      } catch (error) {
        throw new Error(`${names}: ${(error as Error).message}`)
      }

      const violations = findCopyViolations(value)
      if (violations.length) {
        const list = violations.map((v) => `  ${v.path}: ${v.rule}`).join('\n')
        if (source.copyRules === 'error') throw new Error(`${names}: copy rules broken:\n${list}`)
        this.info(`${names}: copy rules (synced text, not blocking):\n${list}`)
      }
      return `export default ${JSON.stringify(value)}`
    },
  }
}
