import { ContentError, splitList, type RawItem } from '../parser/parseMarkdown.ts'
import { COMMON, DEFAULTS, type CollectionSpec, type FieldKind } from './collections.ts'
import type { Link } from './schema.ts'

function parseLink(value: string, line: number): Link {
  const [label, target, ...rest] = value.split('|').map((part) => part.trim())
  if (!label || !target || rest.length) {
    throw new ContentError(`Link must look like "Label | target", got "${value}".`, line)
  }
  if (target.startsWith('mailto:')) return { label, href: target, kind: 'email' }
  if (/^https:\/\/\S+$/.test(target)) return { label, href: target, kind: 'external' }
  if (target.startsWith('/')) return { label, href: target, kind: 'route' }
  throw new ContentError(
    `Link target must start with https://, mailto: or /, got "${target}".`,
    line,
  )
}

/** "one | two" with columns [a, b] -> { a: 'one', b: 'two' }. */
function readColumns(value: string, columns: string[], line: number) {
  const parts = value.split('|').map((part) => part.trim())
  if (parts.length !== columns.length) {
    throw new ContentError(
      `List line must look like "${columns.join(' | ')}", got "${value}".`,
      line,
    )
  }
  return Object.fromEntries(columns.map((column, index) => [column, parts[index]]))
}

function readValue(kind: FieldKind, value: string, line: number): unknown {
  switch (kind) {
    case 'text':
    case 'repeat':
      return value
    case 'list':
      return splitList(value)
    case 'bool':
      if (value !== 'true' && value !== 'false') {
        throw new ContentError(`Expected true or false, got "${value}".`, line)
      }
      return value === 'true'
    case 'int':
      if (!/^\d+$/.test(value))
        throw new ContentError(`Expected a whole number, got "${value}".`, line)
      return Number(value)
    case 'link':
      return parseLink(value, line)
  }
}

export interface BuiltItem {
  value: Record<string, unknown>
  /** Property name -> source line, for error messages. */
  lines: Record<string, number>
  line: number
  draft: boolean
}

export function buildItem(raw: RawItem, spec: CollectionSpec): BuiltItem {
  const fields = { ...COMMON, ...spec.fields }
  const value: Record<string, unknown> = { ...DEFAULTS[spec.key], [spec.titleAs]: raw.title }
  const lines: Record<string, number> = { [spec.titleAs]: raw.line }
  let draft = false

  // Repeatable keys always produce an array, even when absent.
  for (const [key, field] of Object.entries(spec.fields)) {
    if (field.kind === 'repeat' || field.kind === 'link') value[field.as ?? key] = []
    if (field.kind === 'list') value[field.as ?? key] = []
  }
  for (const block of Object.values(spec.blocks ?? {})) value[block.key] = []

  const seen = new Set<string>()
  for (const field of raw.fields) {
    const fieldSpec = fields[field.key]
    if (!fieldSpec) {
      const allowed = Object.keys(fields).join(', ')
      throw new ContentError(
        `Unknown key "${field.key}" in "${raw.title}". Allowed: ${allowed}.`,
        field.line,
      )
    }
    const repeatable = fieldSpec.kind === 'repeat' || fieldSpec.kind === 'link'
    if (!repeatable && seen.has(field.key)) {
      throw new ContentError(`Key "${field.key}" appears twice in "${raw.title}".`, field.line)
    }
    seen.add(field.key)

    const parsed = readValue(fieldSpec.kind, field.value, field.line)
    if (field.key === 'draft') {
      draft = parsed as boolean
      continue
    }
    if (field.key === 'todo') continue

    const target = fieldSpec.as ?? field.key
    lines[target] ??= field.line
    if (repeatable) (value[target] as unknown[]).push(parsed)
    else value[target] = parsed
  }

  for (const block of raw.blocks) {
    const blockSpec = spec.blocks?.[block.heading]
    if (!blockSpec) {
      const allowed = Object.keys(spec.blocks ?? {}).join(', ') || 'none'
      throw new ContentError(
        `Unknown block "### ${block.heading}" in "${raw.title}". Allowed: ${allowed}.`,
        block.line,
      )
    }
    if (blockSpec.kind === 'list' && block.paragraphs.length) {
      throw new ContentError(`"### ${block.heading}" takes "- " list lines only.`, block.line)
    }
    if (blockSpec.kind === 'prose' && block.items.length) {
      throw new ContentError(`"### ${block.heading}" takes plain paragraphs only.`, block.line)
    }
    const { columns } = blockSpec
    if (columns)
      value[blockSpec.key] = block.items.map((item) => readColumns(item, columns, block.line))
    else value[blockSpec.key] = blockSpec.kind === 'list' ? block.items : block.paragraphs
    lines[blockSpec.key] = block.line
  }

  if (raw.body.length) {
    throw new ContentError(
      `"${raw.title}" has plain text outside a "### Block". Put it in a block or a "- key:".`,
      raw.line,
    )
  }

  return { value, lines, line: raw.line, draft }
}

export function validate(item: BuiltItem, spec: CollectionSpec, title: string): unknown {
  const result = spec.schema.safeParse(item.value)
  if (result.success) return result.data
  const issue = result.error.issues[0]
  const property = String(issue.path[0] ?? '')
  const line = item.lines[property] ?? item.line
  const where = property ? `"${property}" in "${title}"` : `"${title}"`
  throw new ContentError(`${where}: ${issue.message}`, line)
}
