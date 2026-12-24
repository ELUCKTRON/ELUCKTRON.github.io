import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type Fact = [label: string, value: ReactNode]

/** Columns on wide screens: all facts in one row. */
const COLUMNS: Record<number, string> = {
  1: 'md:grid-cols-1',
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
}

interface FactStripProps {
  items: Fact[]
  /** Something below the facts on the same surface, e.g. what the project is built with. */
  children?: ReactNode
}

/** The key facts of a page side by side, centred, stacked on small screens. */
export default function FactStrip({ items, children }: FactStripProps) {
  if (items.length === 0 && !children) return null
  return (
    <div className="glass-panel mt-6 rounded-2xl p-6 text-center sm:px-8">
      {items.length > 0 && (
        <dl
          className={cn(
            'mx-auto grid max-w-4xl gap-x-10 gap-y-6',
            COLUMNS[items.length] ?? 'sm:grid-cols-2 lg:grid-cols-4',
          )}
        >
          {items.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-pretty">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </div>
  )
}
