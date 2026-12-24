// npm run check:map: compares private/PROJECT_MAP.md with the files on disk. The map is on the owner's
// computer only; without it there is nothing to check.
import { existsSync, globSync, readFileSync } from 'node:fs'

const MAP = 'private/PROJECT_MAP.md'
/** Files the map must name one by one. */
const LISTED = ['{src,plugins,scripts,tests,content,docs}/**/*.*']

if (existsSync(MAP)) {
  const named = new Set<string>()
  let folder = ''
  for (const line of readFileSync(MAP, 'utf8').split(/\r?\n/)) {
    // "### `src/data/`" opens a folder; the "- `file`" lines below it are inside that folder.
    if (line.startsWith('#')) folder = /`([^`]+\/)`/.exec(line)?.[1] ?? ''
    const inFolder = folder && line.startsWith('- `')
    for (const [, name] of line.matchAll(/`([\w@./-]+(?:\/|\.\w+))`/g)) {
      named.add(inFolder && existsSync(folder + name) ? folder + name : name)
    }
  }
  const wrong = [...named].filter((name) => !existsSync(name))
  const unlisted = globSync(LISTED)
    .map((file) => file.replaceAll('\\', '/'))
    .filter((file) => !named.has(file))
  for (const name of wrong) console.error(`Not on disk: ${name}`)
  for (const file of unlisted) console.error(`Not in the map: ${file}`)
  if (wrong.length + unlisted.length > 0) process.exitCode = 1
  else console.log(`${MAP}: all ${named.size} paths exist, and every source file is in it.`)
}
