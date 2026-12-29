import './letter.css'
import ActionLink from '@/components/ui/ActionLink'
import { cn } from '@/lib/utils'
import type { Reference } from '@/types/portfolio'

interface LetterCardProps {
  reference: Reference
  /** The first letter: as wide as the page, its quote beside the text. */
  lead: boolean
}

/** One letter as a sheet with a folded corner: the strongest sentence, more of it, who wrote it. */
export default function LetterCard({ reference, lead }: LetterCardProps) {
  const { title, role, org, context, date, quote, excerpt, links } = reference
  return (
    <li className={cn(lead && '@min-[42rem]/letters:col-span-2')}>
      <figure className="letter glass-panel flex h-full flex-col rounded-2xl p-[min(1.5rem,7cqw)] sm:p-8">
        <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 pr-[min(2.5rem,11cqw)] text-sm text-muted-foreground">
          {context}
          {date && <span className="font-mono text-[11px]">{date}</span>}
        </p>
        <blockquote
          className={cn(
            'mt-5 grid grow content-start gap-5',
            lead && '@min-[56rem]/letters:grid-cols-2 @min-[56rem]/letters:gap-12',
          )}
        >
          <p
            className={cn(
              'font-heading font-medium text-pretty',
              lead ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl',
              // After the size: cn() drops a line height that comes before one.
              'leading-snug',
            )}
          >
            “{quote}”
          </p>
          <div className="space-y-3 leading-relaxed text-pretty text-muted-foreground">
            {excerpt.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </blockquote>
        <figcaption className="mt-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-t border-border pt-5">
          <span>
            <span className="block font-heading text-lg font-semibold">{title}</span>
            <span className="mt-0.5 block text-sm text-muted-foreground">
              {role}, {org}
            </span>
          </span>
          {links.map((link) => (
            <ActionLink
              key={link.href}
              link={link}
              className="min-h-7 min-w-0 shrink text-sm whitespace-normal pointer-coarse:min-h-11"
            />
          ))}
        </figcaption>
      </figure>
    </li>
  )
}
