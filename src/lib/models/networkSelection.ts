import type { Network } from './network.ts'

/**
 * Which node is selected, kept outside React state: a node or line subscribes to its own small
 * answer, so moving the pointer re-renders only the parts whose answer changed.
 */
export class NetworkSelection {
  private readonly network: Network
  private title: string
  /** The node a click chose. While there is one, hovering changes nothing. */
  private pinned: string | null = null
  private readonly listeners = new Set<() => void>()

  constructor(network: Network, title: string) {
    this.network = network
    this.title = title
  }

  readonly current = () => this.title

  /** The goal is selected: every line leads there. */
  readonly whole = () => this.title === this.network.goal?.title

  /** Is this node on a path through the selected one? */
  readonly includes = (title: string) => this.network.connects(this.title, title)

  private readonly select = (title: string) => {
    if (title === this.title) return
    this.title = title
    for (const listener of this.listeners) listener()
  }

  /** The mouse is over a node: show it, unless a click chose one. */
  readonly preview = (title: string) => {
    if (!this.pinned) this.select(title)
  }

  /** A click keeps a node, so the way to its link is free; a second click lets it go. */
  readonly pin = (title: string) => {
    this.pinned = this.pinned === title ? null : title
    this.select(title)
  }

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }
}
