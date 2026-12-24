import { memo, type CSSProperties } from 'react'
import { network } from '@/data/networkData'
import { cn } from '@/lib/utils'
import type { NetworkNode as Node } from '@/types/portfolio'
import NodeGlyph from './glyphs/NodeGlyph'
import { LAYER_CAPTION, toneColor } from './layers'
import { useNode } from './useNode'

interface NetworkNodeProps {
  node: Node
  /** Draws the start of the outgoing line, from the label to the edge. */
  stub?: boolean
  className?: string
  style?: CSSProperties
}

/** One node: its drawing, its name and a small line under it. The same on every screen. */
function NetworkNode({ node, stub = true, className, style }: NetworkNodeProps) {
  const { active, on, whole, buttonProps } = useNode(node.title)
  return (
    <button
      {...buttonProps}
      style={{ ...style, '--tone': toneColor(network.tone(node.title)) } as CSSProperties}
      className={cn(
        'flex items-center gap-2 rounded-2xl border border-transparent p-1 text-left transition-colors duration-300 outline-none focus-visible:ring-3 focus-visible:ring-ring lg:gap-3',
        active && 'border-(--tone)/50 bg-(--tone)/10',
        className,
      )}
    >
      <span
        className={cn(
          'transition-opacity duration-300',
          on ? 'text-(--tone)' : 'text-(--tone) opacity-50',
        )}
      >
        <NodeGlyph glyph={node.glyph} live={active} />
      </span>
      <span className="min-w-0">
        <span
          className={cn(
            'block leading-tight font-medium transition-colors duration-300',
            node.layer === 'need'
              ? 'text-[15px] whitespace-nowrap lg:text-[17px]'
              : 'text-sm lg:text-[15px]',
            on ? 'text-foreground' : 'text-muted-foreground',
          )}
        >
          <span className="sr-only">{LAYER_CAPTION[node.layer]}: </span>
          {node.short}
        </span>
        {node.note && (
          <span className="mt-0.5 block text-[13px] leading-tight text-muted-foreground">
            {node.note}
          </span>
        )}
      </span>
      {stub && (
        <span
          aria-hidden="true"
          className={cn(
            // The negative margin carries it over the padding to the line in the picture.
            '-mr-[5px] h-0.5 flex-1 bg-(--tone) transition-opacity duration-300',
            !on ? 'opacity-15' : whole ? 'opacity-60' : 'opacity-100',
          )}
        />
      )}
    </button>
  )
}

export default memo(NetworkNode)
