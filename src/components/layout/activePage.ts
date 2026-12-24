/** Detail pages whose address does not start with their parent's key. */
const PARENTS: Record<string, string> = { hackathons: 'news' }

export interface ActivePage {
  key: string
  /** The page itself is open, not one of its detail pages. */
  exact: boolean
}

/** The menu page a path belongs to: "/projects/what2wear" -> projects, not exact. */
export function activePage(pathname: string): ActivePage {
  const [, first = '', detail] = pathname.toLowerCase().split('/')
  return { key: PARENTS[first] ?? (first || 'home'), exact: !detail }
}

/** aria-current of a menu link: "page" when it is open, "true" when one of its details is. */
export function currentOf(key: string, active: ActivePage) {
  if (key !== active.key) return undefined
  return active.exact ? 'page' : 'true'
}
