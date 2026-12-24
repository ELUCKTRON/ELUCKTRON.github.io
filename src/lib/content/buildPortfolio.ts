import { ContentError, parseMarkdown, type RawCollection } from '../parser/parseMarkdown.ts'
import { checkReferences } from './checkReferences.ts'
import { SPECS } from './collections.ts'
import { buildItem, validate } from './readItem.ts'
import { PortfolioSchema, type Portfolio } from './schema.ts'

export interface BuildResult {
  portfolio: Portfolio
  /** Number of `todo:` notes still in the file. */
  todos: number
  /** Number of items hidden by `draft: true`. */
  drafts: number
}

/** Markdown text -> validated Portfolio. Throws ContentError with a line number on any problem. */
export function buildPortfolio(source: string): BuildResult {
  const collections: RawCollection[] = parseMarkdown(source)
  const output: Record<string, unknown> = {}
  /** Of every "# Collection", and of every "## item" under "collection/title". */
  const lines: Record<string, number> = {}
  let todos = 0
  let drafts = 0

  for (const collection of collections) {
    const spec = SPECS[collection.name]
    if (!spec) {
      const allowed = Object.keys(SPECS).join(', ')
      throw new ContentError(
        `Unknown collection "# ${collection.name}". Allowed: ${allowed}.`,
        collection.line,
      )
    }
    if (spec.key in output) {
      throw new ContentError(`Collection "# ${collection.name}" appears twice.`, collection.line)
    }
    lines[spec.key] = collection.line

    const items: unknown[] = []
    for (const raw of collection.items) {
      todos += raw.fields.filter((field) => field.key === 'todo').length
      const built = buildItem(raw, spec)
      if (built.draft) {
        drafts++
        continue
      }
      items.push(validate(built, spec, raw.title))
      // The last one of a name, so a duplicate is reported where it was added.
      lines[`${spec.key}/${raw.title}`] = raw.line
    }

    if (spec.single) {
      if (items.length !== 1) {
        throw new ContentError(
          `"# ${collection.name}" needs exactly one "## item".`,
          collection.line,
        )
      }
      output[spec.key] = items[0]
    } else {
      output[spec.key] = items
    }
  }

  for (const [name, spec] of Object.entries(SPECS)) {
    if (!(spec.key in output)) throw new ContentError(`Missing collection "# ${name}".`, 1)
  }

  const portfolio = PortfolioSchema.parse(output)
  checkReferences(portfolio, (key, title) => lines[`${key}/${title}`] ?? lines[key] ?? 1)
  return { portfolio, todos, drafts }
}
