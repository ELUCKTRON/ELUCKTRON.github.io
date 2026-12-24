import { lazy, type ComponentType } from 'react'

const RELOADED_AT = 'elucktron-reloaded-at'
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Pages whose code did not arrive; each entry makes that page load again from scratch. */
const failed = new Set<() => void>()

/** Forgets failed loads. React.lazy keeps a failure for good, so a page would stay broken. */
export function forgetFailedPages() {
  for (const startOver of failed) startOver()
  failed.clear()
}

/**
 * After a new version of the site goes live, the old file names are gone and only a reload helps.
 * Reloads once, and only while the server answers, so being offline never ends on a blank page.
 */
async function reloadForNewVersion() {
  try {
    if (Date.now() - Number(sessionStorage.getItem(RELOADED_AT)) < 60_000) return false
    const answer = await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' })
    if (!answer.ok) return false
    sessionStorage.setItem(RELOADED_AT, String(Date.now()))
    location.reload()
    return true
  } catch {
    return false
  }
}

/** React.lazy for a page: tries twice, then reloads once, and never stays broken. */
export function lazyPage<Props extends object>(
  load: () => Promise<{ default: ComponentType<Props> }>,
): ComponentType<Props> {
  const attempt = async () => {
    try {
      return await load().catch(() => wait(500).then(load))
    } catch (error) {
      failed.add(() => {
        Current = lazy(attempt)
      })
      if (await reloadForNewVersion()) await wait(10_000)
      throw error
    }
  }
  let Current = lazy(attempt)
  return function LazyPage(props: Props) {
    return <Current {...props} />
  }
}
