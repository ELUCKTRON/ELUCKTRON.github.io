import type { ZodType } from 'zod'
import {
  AwardSchema,
  ExperienceSchema,
  HackathonSchema,
  NetworkNodeSchema,
  PageSchema,
  ProfileSchema,
  ProjectSchema,
  ReferenceSchema,
  TimelineEventSchema,
  type Portfolio,
} from './schema.ts'

/*
 * Which keys and "### blocks" each "# Collection" of content/userdata.md may use. A new key needs
 * two lines: one here (how it is read) and one in schema.ts (what is valid).
 */

/**
 * How each "- key:" value is read.
 *   text   one value
 *   list   one value, split on commas outside parentheses
 *   bool   true | false
 *   int    whole number
 *   repeat the key may appear many times; each line is one entry
 *   link   repeat, each line "Label | target"
 */
export type FieldKind = 'text' | 'list' | 'bool' | 'int' | 'repeat' | 'link'

interface FieldSpec {
  kind: FieldKind
  /** Property name in the typed object, when it differs from the Markdown key. */
  as?: string
}

interface BlockSpec {
  key: string
  kind: 'list' | 'prose'
  /** List lines written as "one | two | three": the property each part fills. */
  columns?: string[]
}

export interface CollectionSpec {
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
export const COMMON: Record<string, FieldSpec> = {
  draft: { kind: 'bool' },
  todo: { kind: 'repeat' },
}

/** Markdown "# Heading" -> spec. */
export const SPECS: Record<string, CollectionSpec> = {
  Pages: {
    key: 'pages',
    titleAs: 'title',
    fields: {
      key: { kind: 'text' },
      nav: { kind: 'bool' },
      intro: { kind: 'text' },
      hint: { kind: 'text' },
    },
    schema: PageSchema,
  },
  Profile: {
    key: 'profile',
    titleAs: 'name',
    single: true,
    fields: {
      fullName: { kind: 'text' },
      photo: { kind: 'text' },
      photoAlt: { kind: 'text' },
      location: { kind: 'text' },
      headline: { kind: 'text' },
      summary: { kind: 'text' },
      highlight: { kind: 'repeat', as: 'highlights' },
      availability: { kind: 'text' },
      privacy: { kind: 'text' },
      email: { kind: 'text' },
      action: { kind: 'link', as: 'actions' },
      selected: { kind: 'list' },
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
      glyph: { kind: 'text' },
      note: { kind: 'text' },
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
      major: { kind: 'bool' },
      image: { kind: 'text' },
      imageAlt: { kind: 'text' },
      hackathon: { kind: 'text' },
      project: { kind: 'text' },
    },
    blocks: {
      Description: { key: 'description', kind: 'prose' },
      Courses: { key: 'courses', kind: 'list' },
    },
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
      estimatesNote: { kind: 'text' },
      pipelineNote: { kind: 'text' },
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
      Idea: { key: 'idea', kind: 'prose' },
      'My part': { key: 'myPart', kind: 'list' },
      'Team work': { key: 'teamWork', kind: 'list' },
      Estimates: { key: 'estimates', kind: 'list' },
      'Concept elements': { key: 'conceptElements', kind: 'list' },
      'Honest limits': { key: 'honestLimits', kind: 'list' },
      'What I learned': { key: 'learned', kind: 'prose' },
      'AI assistance': { key: 'aiNote', kind: 'prose' },
      Pipeline: { key: 'pipeline', kind: 'list', columns: ['stage', 'title', 'detail'] },
      Certificates: {
        key: 'certificates',
        kind: 'list',
        columns: ['title', 'image', 'shape', 'alt'],
      },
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
      pipelineNote: { kind: 'text' },
      image: { kind: 'text' },
      imageAlt: { kind: 'text' },
      imageRatio: { kind: 'text' },
      video: { kind: 'text' },
      videoPoster: { kind: 'text' },
      link: { kind: 'link', as: 'links' },
    },
    blocks: {
      Why: { key: 'why', kind: 'prose' },
      Pipeline: { key: 'pipeline', kind: 'list', columns: ['stage', 'title', 'detail'] },
      'What I built': { key: 'built', kind: 'list' },
      'How it works': { key: 'howItWorks', kind: 'list' },
      'Honest note': { key: 'honestNote', kind: 'prose' },
      'What I learned': { key: 'learned', kind: 'prose' },
      Clouds: {
        key: 'clouds',
        kind: 'list',
        columns: ['title', 'cloud', 'photo', 'photoAlt', 'drawing', 'caption'],
      },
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
      link: { kind: 'link', as: 'links' },
    },
    blocks: { Highlights: { key: 'highlights', kind: 'list' } },
    schema: ExperienceSchema,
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
  References: {
    key: 'references',
    titleAs: 'title',
    fields: {
      role: { kind: 'text' },
      org: { kind: 'text' },
      context: { kind: 'text' },
      date: { kind: 'text' },
      quote: { kind: 'text' },
      link: { kind: 'link', as: 'links' },
    },
    blocks: { Excerpt: { key: 'excerpt', kind: 'prose' } },
    schema: ReferenceSchema,
  },
}

/** Values filled in when a key is left out, so the file stays short. */
export const DEFAULTS: Partial<Record<keyof Portfolio, Record<string, unknown>>> = {
  pages: { nav: true },
  timeline: { upcoming: false, major: false },
  projects: { featured: false, coursework: false },
  experience: { kind: 'work' },
  recognition: { kind: 'award' },
}
