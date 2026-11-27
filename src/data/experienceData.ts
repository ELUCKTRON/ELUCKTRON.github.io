import { slugify } from '@/utils/slugify'
import portfolio from './portfolio'

export const experience = portfolio.experience

/** A short, stable, made-up commit hash for a role (decoration only). */
function shortHash(text: string) {
  let hash = 2166136261
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return (hash >>> 0).toString(16).padStart(8, '0').slice(0, 7)
}

export type GraphRole = (typeof experience)[number] & {
  slug: string
  hash: string
  /** Lane 1, 2, ...: lane 0 is main. */
  lane: number
  current: boolean
}

export type GraphRow = { type: 'commit'; role: GraphRole } | { type: 'merge'; role: GraphRole }

/**
 * Lays the roles out as a git graph, newest at the top.
 * Each role is a branch: a commit where it starts, a merge back into main where it ends.
 * Roles that overlap in time get different lanes.
 */
function buildGraph() {
  const roles: GraphRole[] = experience.map((job) => ({
    ...job,
    slug: slugify(job.title),
    hash: shortHash(`${job.title}${job.start}`),
    lane: 0,
    current: !job.end,
  }))

  // Oldest first: give each role the lowest lane that is free when it starts.
  const laneFreeFrom: string[] = []
  for (const role of [...roles].sort((a, b) => a.start.localeCompare(b.start))) {
    let lane = laneFreeFrom.findIndex((freeFrom) => freeFrom < role.start)
    if (lane === -1) lane = laneFreeFrom.length
    laneFreeFrom[lane] = role.end ?? '9999'
    role.lane = lane + 1
  }

  // Newest first; at the same date a merge sits above the commit it follows.
  const rows: (GraphRow & { date: string })[] = roles.flatMap((role) => [
    { type: 'commit' as const, role, date: role.start },
    ...(role.end ? [{ type: 'merge' as const, role, date: role.end }] : []),
  ])
  rows.sort((a, b) => b.date.localeCompare(a.date) || (a.type === 'merge' ? -1 : 1))

  return { rows, lanes: laneFreeFrom.length }
}

export const experienceGraph = buildGraph()
