import type { NetworkLayer } from '@/types/portfolio'
import portfolio from './portfolio'

export const NETWORK_LAYER_ORDER: NetworkLayer[] = ['input', 'hidden', 'output']

/** Nodes grouped by layer, in file order within each layer. */
export const networkLayers = NETWORK_LAYER_ORDER.map((layer) =>
  portfolio.network.filter((node) => node.layer === layer),
).filter((nodes) => nodes.length > 0)

export const networkEdges = portfolio.network.flatMap((node) =>
  node.feeds.map((target) => ({ from: node.title, to: target })),
)
