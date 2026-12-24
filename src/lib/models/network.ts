import type { NetworkLayer, NetworkNode } from '../content/schema.ts'

export interface NetworkEdge {
  from: string
  to: string
}

const LAYER_ORDER: NetworkLayer[] = ['start', 'learned', 'need', 'goal']

/** The "How I got here" picture as data: layers, lines, the paths through a node and its colour. */
export class Network {
  /** Nodes grouped by layer, in file order within each layer. */
  readonly layers: NetworkNode[][]
  readonly edges: NetworkEdge[]
  private readonly nodes: Map<string, NetworkNode>
  private readonly paths: Map<string, Set<string>>

  constructor(nodes: NetworkNode[]) {
    this.nodes = new Map(nodes.map((node) => [node.title, node]))
    this.layers = LAYER_ORDER.map((layer) => nodes.filter((node) => node.layer === layer))
    this.edges = nodes.flatMap(({ title, feeds }) => feeds.map((to) => ({ from: title, to })))
    this.paths = new Map(
      nodes.map(({ title }) => [title, this.walk(title, true, this.walk(title, false))]),
    )
  }

  readonly node = (title: string) => this.nodes.get(title)

  /** Is `title` on a path through `selected`, upstream or downstream? */
  readonly connects = (selected: string, title: string) =>
    this.paths.get(selected)?.has(title) ?? false

  /** Nodes that feed `title`, in file order. */
  readonly feeders = (title: string) =>
    this.edges.flatMap((edge) => (edge.to === title ? [this.nodes.get(edge.from)!] : []))

  /** Which need the node leads to, by its place in the list; undefined when it leads to several. */
  readonly tone = (title: string) => {
    const reached = this.needs.flatMap((need, index) =>
      this.connects(title, need.title) ? [index] : [],
    )
    return reached.length === 1 ? reached[0] : undefined
  }

  get needs() {
    return this.layers[2]
  }

  get goal(): NetworkNode | undefined {
    return this.layers[3][0]
  }

  private walk(title: string, forward: boolean, found = new Set([title])) {
    for (const { from, to } of this.edges) {
      const [here, next] = forward ? [from, to] : [to, from]
      if (here !== title || found.has(next)) continue
      found.add(next)
      this.walk(next, forward, found)
    }
    return found
  }
}
