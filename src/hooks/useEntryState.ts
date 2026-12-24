import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router'

/**
 * Pass this as `state` when a page only rewrites its own address (its filters): the router then
 * makes a new history entry, and without it the values held here would start again.
 */
export const SAME_VISIT = { sameVisit: true }

const read = <T extends string>(key: string) => window.history.state?.[key] as T | undefined

const write = (key: string, value: string) =>
  window.history.replaceState({ ...window.history.state, [key]: value }, '')

/**
 * State kept in the browser's history entry: Back and reload find the page as it was, a new visit
 * from the menu starts fresh. Changing it does not touch the router, so nothing outside the
 * component renders.
 */
export function useEntryState<T extends string>(key: string, initial: T) {
  const { key: entry, pathname, state } = useLocation()
  const sameVisit = Boolean(state?.sameVisit)
  const [held, setHeld] = useState(() => ({ entry, pathname, value: read<T>(key) ?? initial }))
  // The same page opened again. Another path means this page is on its way out: leave it alone.
  if (held.entry !== entry && held.pathname === pathname) {
    const value = read<T>(key) ?? (sameVisit ? held.value : initial)
    setHeld({ entry, pathname, value })
  }

  const { value } = held
  useEffect(() => {
    if (sameVisit && held.entry === entry && read(key) === undefined) write(key, value)
  }, [sameVisit, held.entry, entry, key, value])

  const update = useCallback(
    (next: T) => {
      setHeld((before) => ({ ...before, value: next }))
      write(key, next)
    },
    [key],
  )
  return [value, update] as const
}
