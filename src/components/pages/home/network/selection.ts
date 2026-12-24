import { createContext, useContext, useSyncExternalStore } from 'react'
import { network } from '@/data/networkData'

/**
 * Which node is selected, kept outside React state: a node or line subscribes to its own small
 * answer, so moving the pointer re-renders only the parts whose answer changed.
 */
export class Selection {
  private title: string
  private readonly listeners = new Set<() => void>()

  constructor(title: string) {
    this.title = title
  }

  readonly current = () => this.title

  /** The goal is selected: every line leads there. */
  readonly whole = () => this.title === network.goal?.title

  /** Is this node on a path through the selected one? */
  readonly includes = (title: string) => network.connects(this.title, title)

  readonly select = (title: string) => {
    if (title === this.title) return
    this.title = title
    for (const listener of this.listeners) listener()
  }

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }
}

export const SelectionContext = createContext<Selection | null>(null)

export function useSelection() {
  const selection = useContext(SelectionContext)
  if (!selection) throw new Error('useSelection must be used inside the network')
  return selection
}

/** Subscribes to one primitive answer about the selection. */
export function useSelectionValue<T extends string | boolean>(read: (selection: Selection) => T) {
  const selection = useSelection()
  return useSyncExternalStore(selection.subscribe, () => read(selection))
}
