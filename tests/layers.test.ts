import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/** What each layer of src/ may import, besides itself and types/. The same rule is in CLAUDE.md. */
const MAY_USE: Record<string, string[]> = {
  utils: [],
  hooks: [],
  lib: ['utils'],
  data: ['lib', 'utils'],
  providers: [],
  'components/ui': ['lib', 'utils', 'hooks'],
  'components/detail': ['components/ui', 'data', 'lib', 'utils', 'hooks'],
  'components/layout': ['components/ui', 'data', 'lib', 'utils', 'hooks', 'providers'],
}
const LAYERS = [...Object.keys(MAY_USE), 'components/pages', 'types', 'pages', 'router']

const src = path.resolve(import.meta.dirname, '../src')
const files = readdirSync(src, { recursive: true, encoding: 'utf8' })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => /\.tsx?$/.test(file))

/** Files of src/ that a file imports, as paths from src/. */
function importsOf(file: string) {
  const code = readFileSync(path.join(src, file), 'utf8')
  return [...code.matchAll(/(?:from|import)\s*\(?\s*'(@\/|\.\.?\/)([^']+)'/g)].map(
    ([, base, to]) => (base === '@/' ? to : path.posix.join(path.posix.dirname(file), base + to)),
  )
}

const layerOf = (file: string) =>
  LAYERS.find((layer) => file === layer || file.startsWith(`${layer}/`)) ?? file
const pageOf = (file: string) => /^components\/pages\/([^/]+)\//.exec(file)?.[1]

describe('the layers of src/', () => {
  it.each(Object.entries(MAY_USE))('%s imports only from layers below it', (layer, allowed) => {
    const wrong = files
      .filter((file) => layerOf(file) === layer)
      .flatMap((file) => importsOf(file).map((to) => ({ file, to })))
      .filter(({ to }) => ![layer, 'types', ...allowed].includes(layerOf(to)))
    expect(wrong).toEqual([])
  })

  it('keeps the menu pages apart: none imports from another', () => {
    const wrong = files
      .filter((file) => pageOf(file))
      .flatMap((file) => importsOf(file).map((to) => ({ file, to })))
      .filter(({ file, to }) => pageOf(to) && pageOf(to) !== pageOf(file))
    expect(wrong).toEqual([])
  })
})
