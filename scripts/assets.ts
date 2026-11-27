// npm run assets: writes a .tmp reminder for every file still missing in public/assets/.
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { syncPlaceholders } from '../plugins/assetPlaceholders.ts'
import { buildPortfolio } from '../src/lib/content/buildPortfolio.ts'

const root = path.resolve(import.meta.dirname, '..')
const { portfolio } = buildPortfolio(readFileSync(path.join(root, 'content/userdata.md'), 'utf8'))
const missing = syncPlaceholders(portfolio, path.join(root, 'public/assets'))

if (missing.length) {
  console.log(`${missing.length} file(s) still missing. Reminders written next to each:`)
  for (const asset of missing) console.log(`  public/assets/${asset.path}`)
} else {
  console.log('All asset files are in place.')
}
