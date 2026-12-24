import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildPortfolio } from '../src/lib/content/buildPortfolio.ts'
import { globeSource } from '../src/lib/content/sources/globe.ts'

const read = (file: string) =>
  readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const real = read('content/userdata.md')

/** The real file with `text` as the first thing in a collection. */
const withItem = (collection: string, text: string) =>
  real.replace(new RegExp(`^# ${collection}\n(\n<!--[^]*?-->\n)?`, 'm'), (head) => head + text)

const role = (title: string, extra = '') =>
  `## ${title}\n- org: O\n- period: P\n- start: 2020\n- kind: work\n- summary: S.\n${extra}\n`
const node = (title: string, layer: string, extra = '') =>
  `## ${title}\n- short: S\n- layer: ${layer}\n- glyph: robot\n- detail: D.\n${extra}\n`
const event = (title: string) => `## ${title}\n- date: 2020\n- kind: life\n### Description\nText.\n`
const project = (slug: string, extra = '') =>
  `## P\n- slug: ${slug}\n- status: built\n- oneLiner: O.\n- stack: C\n${extra}\n`

const build = (source: string) => () => buildPortfolio(source)

describe('new entries', () => {
  it('need no code: only their own lines', () => {
    const source = [
      withItem('Experience', role('New role')),
      withItem('Network', node('New start', 'start', '- feeds: Motors and drives')),
      withItem('Timeline', event('New event')),
      withItem('Projects', project('new-one')),
    ]
    for (const text of source) {
      expect(text).not.toBe(real)
      expect(build(text)).not.toThrow()
    }
  })
})

describe('mistakes', () => {
  it.each([
    ['two roles with one name', 'Experience', role('Twin') + role('Twin'), /slug "twin"/],
    ['two events with one name', 'Timeline', event('Twin') + event('Twin!'), /slug "twin"/],
    ['two nodes with one name', 'Network', node('T', 'need') + node('T', 'need'), /slug "T"/],
    ['a second goal', 'Network', node('Another goal', 'goal'), /second goal/],
    ['a line that skips a layer', 'Network', node('N', 'start', '- feeds: See'), /next layer/],
    [
      'a role that ends before it starts',
      'Experience',
      role('R', '- end: 2019-05'),
      /"end" in "R": must not be before the start/,
    ],
    [
      'a link to a project that is not there',
      'Network',
      node('N', 'need', '- link: Gone | /projects/gone'),
      /unknown page "\/projects\/gone"/,
    ],
    [
      'a link to a small project, which has no page',
      'Projects',
      project('small', '- link: Mine | /projects/small'),
      /unknown page "\/projects\/small"/,
    ],
  ])('%s', (_name, collection, text, message) => {
    expect(build(withItem(collection, text))).toThrow(message)
  })

  it('are reported with the line of the entry', () => {
    const source = withItem('Timeline', event('Twin') + event('Twin'))
    const second = source.split('\n').lastIndexOf('## Twin') + 1
    expect(build(source)).toThrow(new RegExp(`\\b${second}\\b`))
  })

  it('on the landing page: selected work needs a page of its own', () => {
    const selected = real.replace(/^- selected: /m, '- selected: small, ')
    const source = selected.replace(/^# Projects\n/m, `# Projects\n${project('small')}`)
    expect(build(source)).toThrow(/"small", which has no page/)
  })

  it('in a JSON file name the file and the entry', () => {
    const globe = JSON.parse(read('content/globe.json'))
    globe.modes[0].countries[0].status = 7
    expect(() => globeSource.build({ globe })).toThrow(
      /content\/globe\.json is not valid:\n.*in "\w+", "[A-Z]{3}"/,
    )
  })
})

it('index.html carries the name of the profile', () => {
  const { name } = buildPortfolio(real).portfolio.profile
  expect(read('index.html')).toContain(`<title>${name}</title>`)
})
