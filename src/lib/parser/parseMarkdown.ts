/**
 * Strict Markdown reader for content/userdata.md.
 *
 *   # Collection          -> a collection (Projects, Hackathons, ...)
 *   ## Item title         -> one item in the collection
 *   - key: value          -> a field of the item (repeat a key to give several values)
 *   ### Block heading     -> a block inside the item: "- " lines become a list,
 *                            plain lines become paragraphs
 *   plain text under ##   -> body paragraphs of the item
 *   <!-- comment -->      -> ignored
 *
 * An indented line continues the line above it. Anything else is an error with its line number.
 */

export interface RawField {
  key: string
  value: string
  line: number
}

export interface RawBlock {
  heading: string
  line: number
  items: string[]
  paragraphs: string[]
}

export interface RawItem {
  title: string
  line: number
  fields: RawField[]
  blocks: RawBlock[]
  body: string[]
}

export interface RawCollection {
  name: string
  line: number
  items: RawItem[]
}

export class ContentError extends Error {
  readonly line: number

  constructor(message: string, line: number) {
    super(`line ${line}: ${message}`)
    this.name = 'ContentError'
    this.line = line
  }
}

const FIELD = /^- ([A-Za-z][A-Za-z0-9]*):\s*(.*)$/

export function parseMarkdown(source: string): RawCollection[] {
  const collections: RawCollection[] = []
  let collection: RawCollection | undefined
  let item: RawItem | undefined
  let block: RawBlock | undefined
  // The text target that an indented continuation line extends.
  let appendToLast: ((text: string) => void) | undefined
  // Lines of the paragraph being collected and where it goes when it ends.
  let paragraph: string[] = []
  let paragraphTarget: string[] | undefined
  let inComment = false

  const flushParagraph = () => {
    if (paragraph.length && paragraphTarget) paragraphTarget.push(paragraph.join(' '))
    paragraph = []
    paragraphTarget = undefined
  }

  const lines = source.replace(/\r\n?/g, '\n').split('\n')

  lines.forEach((rawLine, index) => {
    const lineNo = index + 1
    let line = rawLine

    // Comments, single or multi-line.
    if (inComment) {
      const end = line.indexOf('-->')
      if (end === -1) return
      inComment = false
      line = line.slice(end + 3)
    }
    line = line.replace(/<!--.*?-->/g, '')
    const open = line.indexOf('<!--')
    if (open !== -1) {
      inComment = true
      line = line.slice(0, open)
    }

    const trimmed = line.trim()

    if (trimmed === '') {
      flushParagraph()
      appendToLast = undefined
      return
    }

    // Indented line continues the previous field, list item or paragraph.
    if (/^\s{2,}\S/.test(line) && !trimmed.startsWith('#')) {
      if (appendToLast) {
        appendToLast(trimmed)
        return
      }
      if (paragraph.length) {
        paragraph.push(trimmed)
        return
      }
      throw new ContentError('Indented line has nothing to continue.', lineNo)
    }

    const heading = /^(#{1,3}) (.+)$/.exec(trimmed)
    if (heading) {
      flushParagraph()
      appendToLast = undefined
      const level = heading[1].length
      const text = heading[2].trim()
      if (level === 1) {
        collection = { name: text, line: lineNo, items: [] }
        collections.push(collection)
        item = undefined
        block = undefined
      } else if (level === 2) {
        if (!collection)
          throw new ContentError(`"## ${text}" must be inside a "# Collection".`, lineNo)
        item = { title: text, line: lineNo, fields: [], blocks: [], body: [] }
        collection.items.push(item)
        block = undefined
      } else {
        if (!item) throw new ContentError(`"### ${text}" must be inside a "## Item".`, lineNo)
        block = { heading: text, line: lineNo, items: [], paragraphs: [] }
        item.blocks.push(block)
      }
      return
    }

    if (/^#{4,} /.test(trimmed)) {
      throw new ContentError('Only #, ## and ### headings are allowed.', lineNo)
    }

    if (!item) {
      throw new ContentError('Text must be inside a "## Item".', lineNo)
    }

    if (trimmed.startsWith('- ')) {
      flushParagraph()
      if (block) {
        const items = block.items
        items.push(trimmed.slice(2).trim())
        appendToLast = (text) => {
          items[items.length - 1] += ` ${text}`
        }
        return
      }
      const match = FIELD.exec(trimmed)
      if (!match) {
        throw new ContentError(`Expected "- key: value", got "${trimmed}".`, lineNo)
      }
      const field: RawField = { key: match[1], value: match[2].trim(), line: lineNo }
      item.fields.push(field)
      appendToLast = (text) => {
        field.value = `${field.value} ${text}`.trim()
      }
      return
    }

    // Plain text: paragraph in the current block, or the item body.
    appendToLast = undefined
    if (!paragraph.length) paragraphTarget = block ? block.paragraphs : item.body
    paragraph.push(trimmed)
  })

  flushParagraph()
  if (inComment) throw new ContentError('Comment "<!--" is never closed.', lines.length)
  return collections
}

/** Splits "a, b (c, d), e" on commas outside parentheses. */
export function splitList(value: string): string[] {
  const parts: string[] = []
  let depth = 0
  let current = ''
  for (const char of value) {
    if (char === '(') depth++
    if (char === ')') depth = Math.max(0, depth - 1)
    if (char === ',' && depth === 0) {
      parts.push(current)
      current = ''
    } else {
      current += char
    }
  }
  parts.push(current)
  return parts.map((part) => part.trim()).filter(Boolean)
}
