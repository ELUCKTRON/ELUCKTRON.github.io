/** Role as the graph needs it. Dates are YYYY or YYYY-MM; no end = still going. */
export interface GraphInput {
  slug: string
  start: string
  end?: string
}

/**
 * balanced: main in the middle, branches on both sides.
 * stacked:  main on the left, branches to its right (phones and tablets).
 */
export type GraphMode = 'balanced' | 'stacked'

export type Side = 'left' | 'right'

/**
 * A branch inside one row, drawn bottom to top.
 *   start   leaves main and passes the commit of the role
 *   through passes the row
 *   end     merges back into main
 *   open    reaches the top: the role is still going
 */
export interface Rail {
  slug: string
  part: 'start' | 'through' | 'end' | 'open'
  /** Lanes from main: negative = left, positive = right. */
  lane: number
  /** Colour on the depth ramp: 0 = newest role, 1 = oldest. */
  depth: number
}

export interface GraphRow {
  key: string
  type: 'head' | 'commit' | 'merge'
  /** Role of a commit or merge row. */
  slug?: string
  side: Side
  rails: Rail[]
  /** The oldest commit: main starts here. */
  root: boolean
}

export interface GraphLayout {
  /** Newest first; the first row is HEAD. */
  rows: GraphRow[]
  /** Most lanes used on one side. */
  lanes: number
}

const OPEN = '9999'

/**
 * Gives every role a lane, oldest first. Roles that overlap never share one. In balanced mode the
 * sides alternate, and a role crosses over when its side is busy and the other is free.
 */
export function assignLanes(roles: GraphInput[], mode: GraphMode) {
  const busyUntil: Record<Side, string[]> = { left: [], right: [] }
  const lanes = new Map<string, number>()
  let next: Side = mode === 'balanced' ? 'left' : 'right'

  const freeLane = (side: Side, start: string) => {
    const free = busyUntil[side].findIndex((until) => until < start)
    return free === -1 ? busyUntil[side].length : free
  }

  for (const role of roles.toSorted((a, b) => a.start.localeCompare(b.start))) {
    let side = next
    if (mode === 'balanced') {
      const other: Side = side === 'left' ? 'right' : 'left'
      if (freeLane(side, role.start) > 0 && freeLane(other, role.start) === 0) side = other
      next = side === 'left' ? 'right' : 'left'
    }
    const lane = freeLane(side, role.start)
    busyUntil[side][lane] = role.end ?? OPEN
    lanes.set(role.slug, side === 'left' ? -(lane + 1) : lane + 1)
  }
  return lanes
}

/**
 * Lays roles out like `git log --graph`: a commit where a role starts, a merge where it ends.
 * Every row knows the branches that cross it, so rows draw their own piece of the graph and the
 * lines stay joined at any row height, with nothing to measure.
 */
export function layoutGraph(roles: GraphInput[], mode: GraphMode): GraphLayout {
  const lanes = assignLanes(roles, mode)
  const newestFirst = roles.toSorted((a, b) => b.start.localeCompare(a.start))
  const depths = new Map(
    newestFirst.map((role, index) => [role.slug, index / Math.max(newestFirst.length - 1, 1)]),
  )

  const steps = roles.flatMap((role) => [
    { type: 'commit' as const, role, date: role.start },
    ...(role.end ? [{ type: 'merge' as const, role, date: role.end }] : []),
  ])
  // Newest first; on the same date a merge sits above a commit.
  const rank = { merge: 0, commit: 1 }
  steps.sort((a, b) => b.date.localeCompare(a.date) || rank[a.type] - rank[b.type])

  const rowOf = (type: 'commit' | 'merge', role: GraphInput) =>
    steps.findIndex((step) => step.type === type && step.role === role) + 1
  const spans = roles.map((role) => ({
    slug: role.slug,
    lane: lanes.get(role.slug) ?? 1,
    depth: depths.get(role.slug) ?? 0,
    open: !role.end,
    top: role.end ? rowOf('merge', role) : 0,
    bottom: rowOf('commit', role),
  }))

  const railsAt = (row: number) =>
    spans
      .filter((span) => span.top <= row && row <= span.bottom)
      .map(({ slug, lane, depth, open, top, bottom }): Rail => {
        const part = row === bottom ? 'start' : row > top ? 'through' : open ? 'open' : 'end'
        return { slug, lane, depth, part }
      })

  const rows: GraphRow[] = [
    { key: 'head', type: 'head', side: 'right', rails: railsAt(0), root: false },
    ...steps.map(({ type, role }, index): GraphRow => ({
      key: `${type}-${role.slug}`,
      type,
      slug: role.slug,
      side: (lanes.get(role.slug) ?? 1) < 0 ? 'left' : 'right',
      rails: railsAt(index + 1),
      root: index === steps.length - 1,
    })),
  ]
  return { rows, lanes: Math.max(1, ...[...lanes.values()].map(Math.abs)) }
}
