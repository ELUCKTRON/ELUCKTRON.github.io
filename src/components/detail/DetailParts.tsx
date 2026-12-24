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
      className="inline-flex min-h-8 items-center gap-1.5 rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      {label}
    </button>
  )
}

/** One titled block of a detail page, open on the background. */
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
    <section className={cn('mx-auto mt-14 max-w-[65ch]', className)}>
      <h2 className="text-center text-2xl">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  )
}

/** A titled block on its own glass surface. Text inside sets its own width. */
export function DetailPanel({
  title,
  children,
  className,
}: {
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn('glass-panel rounded-2xl p-6 sm:p-9', className)}>
      <h2 className="text-center text-2xl">{title}</h2>
      <div className="mt-6">{children}</div>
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

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-3 pl-5 leading-relaxed text-pretty text-foreground/85 marker:text-primary">
      {items.map((item) => (
        <li key={item} className="pl-1">
          <InlineText text={item} />
        </li>
      ))}
    </ul>
  )
}

/** Framed note for honest limits and caveats. */
export function Callout({
  title,
  children,
  className,
}: {
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <aside className={cn('glass-panel mt-6 rounded-2xl border-kind-work/60 p-6 sm:p-9', className)}>
      <h2 className="text-center text-2xl">{title}</h2>
      <div className="mx-auto mt-5 max-w-[65ch]">{children}</div>
    </aside>
  )
}
