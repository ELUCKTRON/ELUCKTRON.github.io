import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import InlineText from '@/components/ui/InlineText'
import { useBack } from '@/hooks/useBack'

/** Back to the previous page (and its scroll position), or to `fallback` when opened directly. */
export function BackLink({ fallback, label }: { fallback: string; label: string }) {
  const back = useBack(fallback)
  return (
    <button
      type="button"
      onClick={back}
      className="inline-flex items-center gap-1.5 rounded-sm font-mono text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <ArrowLeft aria-hidden="true" className="size-3.5" />
      {label}
    </button>
  )
}

/** One titled block of a detail page. Renders nothing when it has no content. */
export function DetailBlock({
  title,
  children,
  className,
}: {
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn('mt-14', className)}>
      <h2 className="text-2xl">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  )
}

export function Paragraphs({ items }: { items: string[] }) {
  return (
    <div className="space-y-4 text-lg leading-relaxed text-pretty text-muted-foreground">
      {items.map((item) => (
        <p key={item}>
          <InlineText text={item} />
        </p>
      ))}
    </div>
  )
}

/** Numbered list for "what I built" style items. */
export function NumberedList({ items }: { items: string[] }) {
  return (
    <ol className="divide-y divide-border border-y border-border">
      {items.map((item, index) => (
        <li key={item} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-2 py-4">
          <span className="pt-1 font-mono text-xs text-primary">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="text-pretty text-muted-foreground">
            <InlineText text={item} />
          </span>
        </li>
      ))}
    </ol>
  )
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 text-pretty text-muted-foreground marker:text-primary/60">
      {items.map((item) => (
        <li key={item}>
          <InlineText text={item} />
        </li>
      ))}
    </ul>
  )
}

/** Side facts: a label and its value. */
export function Facts({ items }: { items: [label: string, value: ReactNode][] }) {
  return (
    <dl className="space-y-5">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="font-mono text-xs text-muted-foreground">{label}</dt>
          <dd className="mt-1.5 text-sm text-pretty">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Framed note for honest limits and caveats. */
export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="mt-14 rounded-md border border-kind-work/40 bg-kind-work/5 p-6">
      <h2 className="font-sans text-sm font-medium text-kind-work">{title}</h2>
      <div className="mt-3">{children}</div>
    </aside>
  )
}
