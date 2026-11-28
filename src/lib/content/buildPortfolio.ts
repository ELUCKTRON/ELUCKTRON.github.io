import type { ZodType } from 'zod'
import {
  ContentError,
  parseMarkdown,
  splitList,
  type RawCollection,
  type RawItem,
} from '../parser/parseMarkdown.ts'
import {
  AwardSchema,
  CourseSchema,
  EducationSchema,
  ExperienceSchema,
  HackathonSchema,
  NetworkNodeSchema,
  PortfolioSchema,
  ProfileSchema,
  ProjectSchema,
  PageSchema,
  TimelineEventSchema,
  type Link,
  type Portfolio,
} from './schema.ts'

/**
 * How each "- key:" value is read.
 *   text   one value
 *   list   one value, split on commas outside parentheses
 *   bool   true | false
 *   int    whole number
 *   repeat the key may appear many times; each line is one entry
 *   link   repeat, each line "Label | target"
 */
type FieldKind = 'text' | 'list' | 'bool' | 'int' | 'repeat' | 'link'

interface FieldSpec {
  kind: FieldKind
  /** Property name in the typed object, when it differs from the Markdown key. */
  as?: string
}

interface BlockSpec {
  key: string
  kind: 'list' | 'prose'
}

interface CollectionSpec {
  /** Property of Portfolio this collection fills. */
  key: keyof Portfolio
  /** Property that receives the "## Item title". */
  titleAs: string
  fields: Record<string, FieldSpec>
  blocks?: Record<string, BlockSpec>
  /** Exactly one item expected. */
  single?: boolean
  schema: ZodType
}

/** Keys allowed on every item. `draft: true` hides the item; `todo` lines are notes, never rendered. */
const COMMON: Record<string, FieldSpec> = {
  draft: { kind: 'bool' },
  todo: { kind: 'repeat' },
}

/** Markdown "# Heading" -> spec. */
const SPECS: Record<string, CollectionSpec> = {
  Pages: {
    key: 'pages',
    titleAs: 'title',
    fields: { key: { kind: 'text' }, nav: { kind: 'bool' }, intro: { kind: 'text' } },
    schema: PageSchema,
  },
  Coursework: {
    key: 'coursework',
    titleAs: 'title',
    fields: {
      degree: { kind: 'text' },
      description: { kind: 'text' },
      loved: { kind: 'text' },
      color: { kind: 'text' },
      term: { kind: 'text' },
      school: { kind: 'text' },
      status: { kind: 'text' },
      image: { kind: 'text' },
      imageAlt: { kind: 'text' },
      project: { kind: 'text' },
      link: { kind: 'link', as: 'links' },
    },
    blocks: {
      Topics: { key: 'topics', kind: 'list' },
      'What I built': { key: 'built', kind: 'list' },
    },
    schema: CourseSchema,
  },
  Profile: {
    key: 'profile',
    titleAs: 'name',
    single: true,
    fields: {
      fullName: { kind: 'text' },
      photo: { kind: 'text' },
      photoAlt: { kind: 'text' },
      cv: { kind: 'text' },
      location: { kind: 'text' },
      headline: { kind: 'text' },
      summary: { kind: 'text' },
      highlight: { kind: 'repeat', as: 'highlights' },
      availability: { kind: 'text' },
      email: { kind: 'text' },
      action: { kind: 'link', as: 'actions' },
      link: { kind: 'link', as: 'links' },
    },
    blocks: {
      About: { key: 'about', kind: 'prose' },
      Contact: { key: 'contact', kind: 'prose' },
    },
    schema: ProfileSchema,
  },
  Network: {
    key: 'network',
    titleAs: 'title',
    fields: {
      short: { kind: 'text' },
      layer: { kind: 'text' },
      period: { kind: 'text' },
      detail: { kind: 'text' },
      feeds: { kind: 'list' },
      link: { kind: 'link', as: 'links' },
    },
    schema: NetworkNodeSchema,
  },
  Timeline: {
    key: 'timeline',
    titleAs: 'title',
    fields: {
      slug: { kind: 'text' },
      date: { kind: 'text' },
      dateLabel: { kind: 'text' },
      kind: { kind: 'text' },
      upcoming: { kind: 'bool' },
      image: { kind: 'text' },
      imageAlt: { kind: 'text' },
      hackathon: { kind: 'text' },
      project: { kind: 'text' },
    },
    blocks: { Description: { key: 'description', kind: 'prose' } },
    schema: TimelineEventSchema,
  },
  Hackathons: {
    key: 'hackathons',
    titleAs: 'title',
    fields: {
      slug: { kind: 'text' },
      result: { kind: 'text' },
      rank: { kind: 'int' },
      project: { kind: 'text' },
      projectNote: { kind: 'text' },
      status: { kind: 'text' },
      date: { kind: 'text' },
      place: { kind: 'text' },
      schedule: { kind: 'repeat' },
      organisers: { kind: 'list' },
      partners: { kind: 'list' },
      team: { kind: 'list' },
      oneLiner: { kind: 'text' },
      image: { kind: 'text' },
      imageAlt: { kind: 'text' },
      link: { kind: 'link', as: 'links' },
    },
    blocks: {
      Problem: { key: 'problem', kind: 'prose' },
      'My part': { key: 'myPart', kind: 'list' },
      'Team work': { key: 'teamWork', kind: 'list' },
      Estimates: { key: 'estimates', kind: 'list' },
      'Concept elements': { key: 'conceptElements', kind: 'list' },
      'Honest limits': { key: 'honestLimits', kind: 'list' },
      'AI assistance': { key: 'aiNote', kind: 'prose' },
    },
    schema: HackathonSchema,
  },
  Projects: {
    key: 'projects',
    titleAs: 'title',
    fields: {
      slug: { kind: 'text' },
      subtitle: { kind: 'text' },
      status: { kind: 'text' },
      featured: { kind: 'bool' },
      coursework: { kind: 'bool' },
      period: { kind: 'text' },
      context: { kind: 'text' },
      oneLiner: { kind: 'text' },
      languages: { kind: 'list' },
      stack: { kind: 'list' },
      repoNote: { kind: 'text' },
      image: { kind: 'text' },
      imageAlt: { kind: 'text' },
      video: { kind: 'text' },
      videoPoster: { kind: 'text' },
      link: { kind: 'link', as: 'links' },
    },
    blocks: {
      'What I built': { key: 'built', kind: 'list' },
      'Honest note': { key: 'honestNote', kind: 'prose' },
    },
    schema: ProjectSchema,
  },
  Experience: {
    key: 'experience',
    titleAs: 'title',
    fields: {
      org: { kind: 'text' },
      period: { kind: 'text' },
      start: { kind: 'text' },
      end: { kind: 'text' },
      endLabel: { kind: 'text' },
      kind: { kind: 'text' },
      summary: { kind: 'text' },
      project: { kind: 'text' },
    },
    schema: ExperienceSchema,
  },
  Education: {
    key: 'education',
    titleAs: 'title',
    fields: {
      slug: { kind: 'text' },
      current: { kind: 'bool' },
      school: { kind: 'text' },
      period: { kind: 'text' },
      result: { kind: 'text' },
      compact: { kind: 'bool' },
      coursework: { kind: 'list' },
    },
    blocks: { Details: { key: 'details', kind: 'list' } },
    schema: EducationSchema,
  },
  Recognition: {
    key: 'recognition',
    titleAs: 'title',
    fields: {
      kind: { kind: 'text' },
      date: { kind: 'text' },
      place: { kind: 'text' },
      summary: { kind: 'text' },
      hackathon: { kind: 'text' },
    },
    schema: AwardSchema,
  },
}

/** Values filled in when a key is left out, so the file stays short. */
const DEFAULTS: Partial<Record<keyof Portfolio, Record<string, unknown>>> = {
  pages: { nav: true },
  timeline: { upcoming: false },
  projects: { featured: false, coursework: false },
  experience: { kind: 'work' },
  education: { compact: false, current: false },
  recognition: { kind: 'award' },
}

export function parseLink(value: string, line: number): Link {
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
      if (!/^\d+$/.test(value)) throw new ContentError(`Expected a whole number, got "${value}".`, line)
      return Number(value)
    case 'link':
      return parseLink(value, line)
  }
}

interface BuiltItem {
  value: Record<string, unknown>
  /** Property name -> source line, for error messages. */
  lines: Record<string, number>
  line: number
  draft: boolean
}

function buildItem(raw: RawItem, spec: CollectionSpec): BuiltItem {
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
      throw new ContentError(`Unknown key "${field.key}" in "${raw.title}". Allowed: ${allowed}.`, field.line)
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
    value[blockSpec.key] = blockSpec.kind === 'list' ? block.items : block.paragraphs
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

function validate(item: BuiltItem, spec: CollectionSpec, title: string): unknown {
  const result = spec.schema.safeParse(item.value)
  if (result.success) return result.data
  const issue = result.error.issues[0]
  const property = String(issue.path[0] ?? '')
  const line = item.lines[property] ?? item.line
  const where = property ? `"${property}" in "${title}"` : `"${title}"`
  throw new ContentError(`${where}: ${issue.message}`, line)
}

function checkReferences(portfolio: Portfolio, lineOf: (key: string) => number) {
  const unique = (collection: string, slugs: string[]) => {
    const seen = new Set<string>()
    for (const slug of slugs) {
      if (seen.has(slug)) throw new ContentError(`Duplicate slug "${slug}" in ${collection}.`, lineOf(collection))
      seen.add(slug)
    }
  }
  unique('projects', portfolio.projects.map((p) => p.slug))
  unique('hackathons', portfolio.hackathons.map((h) => h.slug))
  unique('pages', portfolio.pages.map((p) => p.key))

  const projects = new Set(portfolio.projects.map((p) => p.slug))
  const hackathons = new Set(portfolio.hackathons.map((h) => h.slug))
  const pagePaths = new Set(portfolio.pages.map((p) => (p.key === 'home' ? '/' : `/${p.key}`)))

  for (const event of portfolio.timeline) {
    if (event.hackathon && !hackathons.has(event.hackathon)) {
      throw new ContentError(`"${event.title}" points to unknown hackathon "${event.hackathon}".`, lineOf('timeline'))
    }
    if (event.project && !projects.has(event.project)) {
      throw new ContentError(`"${event.title}" points to unknown project "${event.project}".`, lineOf('timeline'))
    }
  }
  // Network: each node feeds only into the next layer, and every name must exist there.
  const layerOrder = ['input', 'hidden', 'output']
  const nodes = new Map(portfolio.network.map((node) => [node.title, node]))
  for (const node of portfolio.network) {
    for (const target of node.feeds) {
      const next = nodes.get(target)
      if (!next) throw new ContentError(`"${node.title}" feeds unknown node "${target}".`, lineOf('network'))
      if (layerOrder.indexOf(next.layer) !== layerOrder.indexOf(node.layer) + 1) {
        throw new ContentError(`"${node.title}" (${node.layer}) can only feed the next layer, not "${target}" (${next.layer}).`, lineOf('network'))
      }
    }
  }
  const degrees = new Set(portfolio.education.map((e) => e.slug).filter(Boolean))
  for (const course of portfolio.coursework) {
    if (!degrees.has(course.degree)) {
      throw new ContentError(`"${course.title}" points to unknown degree "${course.degree}" (give the Education entry that slug).`, lineOf('coursework'))
    }
    if (course.project && !projects.has(course.project)) {
      throw new ContentError(`"${course.title}" points to unknown project "${course.project}".`, lineOf('coursework'))
    }
  }
  for (const job of portfolio.experience) {
    if (job.project && !projects.has(job.project)) {
      throw new ContentError(`"${job.title}" points to unknown project "${job.project}".`, lineOf('experience'))
    }
  }
  for (const award of portfolio.recognition) {
    if (award.hackathon && !hackathons.has(award.hackathon)) {
      throw new ContentError(
        `"${award.title}" points to unknown hackathon "${award.hackathon}".`,
        lineOf('recognition'),
      )
    }
  }
  const allLinks = [...portfolio.profile.actions, ...portfolio.profile.links]
  for (const link of allLinks) {
    if (link.kind === 'route' && !pagePaths.has(link.href)) {
      throw new ContentError(`Link "${link.label}" points to unknown page "${link.href}".`, lineOf('profile'))
    }
  }
}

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
  const collectionLines: Record<string, number> = {}
  let todos = 0
  let drafts = 0

  for (const collection of collections) {
    const spec = SPECS[collection.name]
    if (!spec) {
      const allowed = Object.keys(SPECS).join(', ')
      throw new ContentError(`Unknown collection "# ${collection.name}". Allowed: ${allowed}.`, collection.line)
    }
    if (spec.key in output) {
      throw new ContentError(`Collection "# ${collection.name}" appears twice.`, collection.line)
    }
    collectionLines[spec.key] = collection.line

    const items: unknown[] = []
    for (const raw of collection.items) {
      todos += raw.fields.filter((field) => field.key === 'todo').length
      const built = buildItem(raw, spec)
      if (built.draft) {
        drafts++
        continue
      }
      items.push(validate(built, spec, raw.title))
    }

    if (spec.single) {
      if (items.length !== 1) {
        throw new ContentError(`"# ${collection.name}" needs exactly one "## item".`, collection.line)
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
  checkReferences(portfolio, (key) => collectionLines[key] ?? 1)
  return { portfolio, todos, drafts }
}
