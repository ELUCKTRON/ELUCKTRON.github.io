import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { network } from '@/data/networkData'
import { LAYER_CAPTION, toneColor } from './layers'
import { useSelectionValue } from './selection'

/**
 * Why the selected node is in the picture. Low and wide, so picture and answer fit on one screen;
 * the minimum height keeps the page still.
 */
export default function NetworkDetail() {
  const node = network.node(useSelectionValue((selection) => selection.current()))
  if (!node) return null
  const color = toneColor(network.tone(node.title), 'var(--highlight)')

  return (
    <div
      aria-live="polite"
      className="glass-panel mx-auto mt-4 flex min-h-62 flex-col justify-center rounded-2xl p-5 md:mt-6 md:grid md:min-h-42 lg:min-h-36 md:max-w-4xl md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:content-center md:gap-8 md:px-8"
    >
      <div>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full"
            style={{ background: color }}
          />
          {[LAYER_CAPTION[node.layer], node.note].filter(Boolean).join(', ')}
        </p>
        <h3 className="mt-1.5 text-lg text-balance md:text-xl">{node.title}</h3>
      </div>
      <div>
        <p className="mt-1.5 text-[15px] text-pretty text-muted-foreground md:mt-0">
          {node.detail}
        </p>
        {node.links.map((link) => (
          <Link
            key={link.href}
            to={link.href}
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-sm underline decoration-highlight/60 underline-offset-[6px] hover:decoration-highlight focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {link.label}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        ))}
      </div>
    </div>
  )
}
