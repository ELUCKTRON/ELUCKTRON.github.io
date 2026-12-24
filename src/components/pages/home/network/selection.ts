import { createContext, useContext, useSyncExternalStore } from 'react'
import type { NetworkSelection } from '@/lib/models/networkSelection'

export const SelectionContext = createContext<NetworkSelection | null>(null)

export function useSelection() {
  const selection = useContext(SelectionContext)
  if (!selection) throw new Error('useSelection must be used inside the network')
  return selection
}

/** Subscribes to one primitive answer about the selection. */
export function useSelectionValue<T extends string | boolean>(
  read: (selection: NetworkSelection) => T,
) {
  const selection = useSelection()
  return useSyncExternalStore(selection.subscribe, () => read(selection))
}
