// npm run cv:pdf [-- --all]: prints every CV whose content or look changed to public/assets/cv/, from a
// fresh build of the site with the installed Chrome or Edge (CHROME_PATH picks another one).
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build, preview } from 'vite'
import { ChromePrinter } from './cv/ChromePrinter.ts'
import { printFontCss } from './cv/printFonts.ts'
import { countPages, LOCK_FILE, pdfUrl, readCvs } from './cv/cvFiles.ts'

const all = process.argv.includes('--all')
const cvs = readCvs()
const outdated = cvs.filter((state) => all || !state.current)

/** PDFs of CVs that are no longer in cvs.json. */
function removeLeftovers() {
  const folder = path.dirname(fileURLToPath(pdfUrl('any')))
  mkdirSync(folder, { recursive: true })
  const known = new Set(cvs.map(({ cv }) => path.basename(fileURLToPath(pdfUrl(cv.slug)))))
  for (const file of readdirSync(folder)) {
    if (file.endsWith('.pdf') && !known.has(file)) rmSync(path.join(folder, file))
  }
}

async function printOutdated() {
  const outDir = mkdtempSync(path.join(tmpdir(), 'cv-site-'))
  await build({ logLevel: 'error', build: { outDir, emptyOutDir: true, copyPublicDir: false } })
  const server = await preview({ logLevel: 'error', build: { outDir }, preview: { port: 0 } })
  const fonts = printFontCss()
  const printer = new ChromePrinter()
  try {
    const { port } = server.httpServer.address() as { port: number }
    for (const { cv } of outdated) {
      const pdf = await printer.print(
        `http://localhost:${port}/#/cv?v=${cv.slug}`,
        '.cv-sheet',
        fonts,
      )
      writeFileSync(pdfUrl(cv.slug), pdf)
      const pages = countPages(pdf)
      console.log(`${cv.slug}: ${pages} page(s), ${Math.round(pdf.length / 1024)} KB`)
      if (pages !== 1)
        console.warn(`  ${cv.slug} should fit on one page: shorten content/cvs.json.`)
    }
  } finally {
    await printer.close()
    await server.close()
    rmSync(outDir, { recursive: true, force: true })
  }
}

removeLeftovers()
if (outdated.length > 0) {
  await printOutdated()
  const lock = Object.fromEntries(cvs.map(({ cv, fingerprint }) => [cv.slug, fingerprint]))
  writeFileSync(LOCK_FILE, `${JSON.stringify(lock, null, 2)}\n`)
} else {
  console.log('Every CV PDF is up to date.')
}
