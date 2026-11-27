import { readFileSync } from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'
import { buildPortfolio } from '../src/lib/content/buildPortfolio.ts'
import { findCopyViolations } from '../src/lib/content/copyRules.ts'

const VIRTUAL_ID = 'virtual:portfolio'
const RESOLVED_ID = `\0${VIRTUAL_ID}`

/**
 * Reads content/userdata.md at build time and exposes it as `import portfolio from 'virtual:portfolio'`.
 * Any parse, validation or copy-rule error fails dev and build with the file and line.
 */
export function portfolioContent(file = 'content/userdata.md'): Plugin {
  let absolute = ''

  return {
    name: 'portfolio-content',
    configResolved(config) {
      absolute = path.resolve(config.root, file)
    },
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined
      this.addWatchFile(absolute)

      let result
      try {
        result = buildPortfolio(readFileSync(absolute, 'utf8'))
      } catch (error) {
        throw new Error(`${file}: ${(error as Error).message}`)
      }

      const violations = findCopyViolations(result.portfolio)
      if (violations.length) {
        const list = violations.map((v) => `  ${v.path}: ${v.rule}`).join('\n')
        throw new Error(`${file}: copy rules broken:\n${list}`)
      }

      if (result.todos || result.drafts) {
        this.info(`${result.todos} todo note(s), ${result.drafts} draft item(s) hidden`)
      }
      return `export default ${JSON.stringify(result.portfolio)}`
    },
  }
}
