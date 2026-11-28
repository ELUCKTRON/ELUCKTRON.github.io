import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'
import { syncPlaceholders } from './assetPlaceholders.ts'
import { buildPortfolio } from '../src/lib/content/buildPortfolio.ts'
import { findCopyViolations } from '../src/lib/content/copyRules.ts'

const VIRTUAL_ID = 'virtual:portfolio'
const RESOLVED_ID = `\0${VIRTUAL_ID}`

/**
 * Reads content/userdata.md at build time and exposes it as `import portfolio from 'virtual:portfolio'`.
 * Any parse, validation or copy-rule error fails dev and build with the file and line.
 * In dev, missing files in public/assets/ get a ".tmp" reminder (see assetPlaceholders.ts).
 */
export function portfolioContent(file = 'content/userdata.md'): Plugin {
  let absolute = ''
  let assetsDir = ''
  let serving = false
  let outDir = ''

  return {
    name: 'portfolio-content',
    configResolved(config) {
      absolute = path.resolve(config.root, file)
      assetsDir = path.resolve(config.publicDir, 'assets')
      serving = config.command === 'serve'
      outDir = path.resolve(config.root, config.build.outDir)
    },
    // Vite copies public/ as is: drop the .tmp reminders from the build output.
    closeBundle() {
      if (serving || !existsSync(outDir)) return
      for (const entry of readdirSync(outDir, { recursive: true, encoding: 'utf8' })) {
        if (entry.endsWith('.tmp')) rmSync(path.join(outDir, entry))
      }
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
      // In dev, keep a ".tmp" reminder next to every missing file (git-ignored, never deployed).
      if (serving) {
        const missing = syncPlaceholders(result.portfolio, assetsDir)
        if (missing.length) {
          this.info(
            `${missing.length} asset file(s) still missing, see public/assets/_MISSING-FILES.tmp`,
          )
        }
      }

      // A published video must exist too: drop missing video files from builds.
      if (!serving) {
        for (const project of result.portfolio.projects) {
          const { video } = project
          if (video && !video.startsWith('https://') && !existsSync(path.join(assetsDir, video))) {
            delete project.video
            this.info(`Video not added yet, page shows the image: public/assets/${video}`)
          }
        }
      }

      // A published CV link must never point to a missing file: drop it from builds until the PDF
      // is added. In dev it stays, so the page can show where the button will be.
      const cv = result.portfolio.profile.cv
      if (cv && !serving && !existsSync(path.join(assetsDir, cv))) {
        delete result.portfolio.profile.cv
        if (!serving) this.info(`CV not added yet, download button hidden: public/assets/${cv}`)
      }

      return `export default ${JSON.stringify(result.portfolio)}`
    },
  }
}
