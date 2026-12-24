import { isMain } from '../models/projectFilters.ts'
import { slugify } from '../../utils/slugify.ts'
import { ContentError } from '../parser/parseMarkdown.ts'
import { NETWORK_LAYERS, type Link, type Portfolio } from './schema.ts'

/** Line of "# Collection", or of one "## item" in it. */
export type LineOf = (collection: string, title?: string) => number

/** Every slug, name and link that points to another entry must find it. Throws with a line number. */
export function checkReferences(portfolio: Portfolio, lineOf: LineOf) {
  checkUnique(portfolio, lineOf)
  checkSlugs(portfolio, lineOf)
  checkNetwork(portfolio, lineOf)
  checkLinks(portfolio, lineOf)
}

/** Two entries with one name would share one page, one lane or one line of the drawing. */
function checkUnique(portfolio: Portfolio, lineOf: LineOf) {
  const unique = (collection: string, entries: { title: string; slug: string }[]) => {
    const seen = new Set<string>()
    for (const { title, slug } of entries) {
      if (seen.has(slug)) {
        throw new ContentError(
          `Duplicate slug "${slug}" in ${collection}.`,
          lineOf(collection, title),
        )
      }
      seen.add(slug)
    }
  }
  unique(
    'pages',
    portfolio.pages.map(({ title, key }) => ({ title, slug: key })),
  )
  unique(
    'network',
    portfolio.network.map(({ title }) => ({ title, slug: title })),
  )
  unique(
    'timeline',
    portfolio.timeline.map(({ title, slug }) => ({ title, slug: slug ?? slugify(title) })),
  )
  unique('hackathons', portfolio.hackathons)
  unique('projects', portfolio.projects)
  unique(
    'experience',
    portfolio.experience.map(({ title }) => ({ title, slug: slugify(title) })),
  )
}

function checkSlugs(portfolio: Portfolio, lineOf: LineOf) {
  const projects = new Map(portfolio.projects.map((project) => [project.slug, project]))
  const hackathons = new Set(portfolio.hackathons.map(({ slug }) => slug))
  const { timeline, experience, recognition, profile } = portfolio

  for (const [collection, entries] of Object.entries({ timeline, experience, recognition })) {
    for (const entry of entries) {
      const { title, hackathon, project }: { title: string; hackathon?: string; project?: string } =
        entry
      if (hackathon && !hackathons.has(hackathon)) {
        throw new ContentError(
          `"${title}" points to unknown hackathon "${hackathon}".`,
          lineOf(collection, title),
        )
      }
      if (project && !projects.has(project)) {
        throw new ContentError(
          `"${title}" points to unknown project "${project}".`,
          lineOf(collection, title),
        )
      }
    }
  }
  for (const slug of profile.selected) {
    const project = projects.get(slug)
    if (!project)
      throw new ContentError(`"selected" names unknown project "${slug}".`, lineOf('profile'))
    if (!isMain(project)) {
      throw new ContentError(
        `"selected" names "${slug}", which has no page: make it featured or add a video.`,
        lineOf('profile'),
      )
    }
  }
}

/** Each node feeds only into the next layer, every name must exist there, and there is one goal. */
function checkNetwork({ network }: Portfolio, lineOf: LineOf) {
  const layerOrder: readonly string[] = NETWORK_LAYERS
  const nodes = new Map(network.map((node) => [node.title, node]))
  for (const { title, layer, feeds } of network) {
    for (const target of feeds) {
      const next = nodes.get(target)
      if (!next)
        throw new ContentError(
          `"${title}" feeds unknown node "${target}".`,
          lineOf('network', title),
        )
      if (layerOrder.indexOf(next.layer) !== layerOrder.indexOf(layer) + 1) {
        throw new ContentError(
          `"${title}" (${layer}) can only feed the next layer, not "${target}" (${next.layer}).`,
          lineOf('network', title),
        )
      }
    }
  }
  const second = network.filter(({ layer }) => layer === 'goal')[1]
  if (second)
    throw new ContentError(
      `"${second.title}" is a second goal, but there is one robot.`,
      lineOf('network', second.title),
    )
}

/** A link inside the site must open a page. */
function checkLinks(portfolio: Portfolio, lineOf: LineOf) {
  const paths = new Set([
    ...portfolio.pages.map(({ key }) => (key === 'home' ? '/' : `/${key}`)),
    ...portfolio.projects.filter(isMain).map(({ slug }) => `/projects/${slug}`),
    ...portfolio.hackathons.map(({ slug }) => `/hackathons/${slug}`),
  ])
  const check = (links: Link[], line: () => number) => {
    for (const { label, href, kind } of links) {
      // An event can come from linkedin.json, which is not known here.
      if (kind !== 'route' || href.startsWith('/news/') || paths.has(href.split('?')[0])) continue
      throw new ContentError(`Link "${label}" points to unknown page "${href}".`, line())
    }
  }
  const { profile, network, hackathons, projects, experience, references } = portfolio
  check([...profile.actions, ...profile.links], () => lineOf('profile'))
  for (const [collection, entries] of Object.entries({
    network,
    hackathons,
    projects,
    experience,
    references,
  })) {
    for (const { title, links } of entries) check(links, () => lineOf(collection, title))
  }
}
