import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { MemoryRouter, type InitialEntry } from 'react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useEntryState } from '../src/hooks/useEntryState.ts'

/** The browser's history with one entry, as the router leaves it. */
const history = {
  state: null as Record<string, unknown> | null,
  replaceState(state: Record<string, unknown>) {
    this.state = structuredClone(state)
  },
}

/** Opens a page that uses the hook, as after a reload: only `history` survives from before. */
function open(entry: InitialEntry = '/news') {
  let result!: readonly [string, (value: string) => void]
  const Page = () => {
    result = useEntryState<string>('kind', 'all')
    return null
  }
  renderToString(createElement(MemoryRouter, { initialEntries: [entry] }, createElement(Page)))
  return result
}

beforeEach(() => {
  history.state = { idx: 3, key: 'abc', usr: null }
  vi.stubGlobal('window', { history })
})
afterEach(() => vi.unstubAllGlobals())

it('starts fresh on a new visit', () => {
  history.state = null
  expect(open()[0]).toBe('all')
})

it('is still there after a reload', () => {
  open()[1]('work')
  expect(open()[0]).toBe('work')
})

it('leaves what the router and other parts of the page keep there alone', () => {
  history.state!.projects = 'open'
  open()[1]('work')
  expect(history.state).toEqual({ idx: 3, key: 'abc', usr: null, projects: 'open', kind: 'work' })
})
