import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'
import { buildPortfolio } from '../src/lib/content/buildPortfolio.ts'
import { findCopyViolations } from '../src/lib/content/copyRules.ts'

const VIRTUAL_ID = 'virtual:portfolio'
const RESOLVED_ID = `\0${VIRTUAL_ID}`

/** Every image path in the content (fields named photo or image). */
function collectImages(value: unknown, found: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((entry) => collectImages(entry, found))
  else if (value && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value)) {
      if ((key === 'photo' || key === 'image') && typeof entry === 'string') found.push(entry)
      else collectImages(entry, found)
    }
  }
  return found
}

/**
 * Reads content/userdata.md at build time and exposes it as `import portfolio from 'virtual:portfolio'`.
 * Any parse, validation or copy-rule error fails dev and build with the file and line.
 * Images referenced but not yet in public/assets/ are listed (they render as placeholders).
 */
export function portfolioContent(file = 'content/userdata.md'): Plugin {
  let absolute = ''
  let assetsDir = ''

  return {
    name: 'portfolio-content',
    configResolved(config) {
      absolute = path.resolve(config.root, file)
      assetsDir = path.resolve(config.publicDir, 'assets')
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
      // A CV link must never point to a missing file: drop it until the PDF is added.
      const cv = result.portfolio.profile.cv
      if (cv && !existsSync(path.join(assetsDir, cv))) {
        delete result.portfolio.profile.cv
        this.info(`CV not added yet, download button hidden: public/assets/${cv}`)
      }

      const missing = collectImages(result.portfolio).filter(
        (image) => !existsSync(path.join(assetsDir, image)),
      )
      if (missing.length) {
        const list = missing.map((image) => `  public/assets/${image}`).join('\n')
        this.info(`${missing.length} image(s) not added yet (placeholders shown):\n${list}`)
      }

      return `export default ${JSON.stringify(result.portfolio)}`
    },
  }
}
