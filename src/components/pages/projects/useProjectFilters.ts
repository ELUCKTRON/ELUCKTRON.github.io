import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { projects } from '@/data/projectsData'
import { SAME_VISIT } from '@/hooks/useEntryState'
import {
  EMPTY_FILTERS,
  filterProjects,
  filtersFromParams,
  filtersToParams,
  isUnfiltered,
  toggleTag,
  type ProjectFilterState,
  type QuickFilter,
} from '@/lib/models/projectFilters'

/** Pause after the last key before the search is written to the address. */
const ADDRESS_DELAY = 250

export interface ProjectFilterActions {
  setQuick: (quick: QuickFilter) => void
  /** Filters the list at once; the address follows after a short pause. */
  setSearch: (search: string) => void
  /** Writes a waiting search to the address now, e.g. when the field loses focus. */
  flush: () => void
  toggle: (tag: string) => void
  clear: () => void
}

/**
 * The filters live in the address, so Back from a project returns to the same filtered list.
 * Text being typed is held here first: the field and the list never wait for the router.
 */
export function useProjectFilters() {
  const [params, setParams] = useSearchParams()
  const query = params.toString()
  const address = useMemo(() => filtersFromParams(new URLSearchParams(query)), [query])

  const [draft, setDraft] = useState<string | null>(null)
  if (draft !== null && draft === address.search) setDraft(null)
  const search = draft ?? address.search

  const filters = useMemo(() => ({ ...address, search }), [address, search])
  const listSearch = useDeferredValue(search)
  const shown = useMemo(
    () => filterProjects(projects, { ...address, search: listSearch }),
    [address, listSearch],
  )

  const latest = useRef({ filters, setParams })
  useLayoutEffect(() => {
    latest.current = { filters, setParams }
  })
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Created once, so the controls that receive these do not re-render while typing.
  const actions = useMemo<ProjectFilterActions>(() => {
    const write = (change: Partial<ProjectFilterState>) => {
      window.clearTimeout(timer.current)
      timer.current = undefined
      latest.current.setParams(filtersToParams({ ...latest.current.filters, ...change }), {
        replace: true,
        preventScrollReset: true,
        state: SAME_VISIT,
      })
    }
    return {
      setQuick: (quick) => write({ quick }),
      setSearch: (next) => {
        setDraft(next)
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => write({ search: next }), ADDRESS_DELAY)
      },
      flush: () => {
        if (timer.current !== undefined) write({})
      },
      toggle: (tag) => write({ tags: toggleTag(latest.current.filters.tags, tag) }),
      clear: () => {
        setDraft('')
        write(EMPTY_FILTERS)
      },
    }
  }, [])

  return { filters, shown, unfiltered: isUnfiltered({ ...address, search: listSearch }), actions }
}
