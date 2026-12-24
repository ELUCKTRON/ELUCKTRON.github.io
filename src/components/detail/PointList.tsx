import InlineText from '@/components/ui/InlineText'
import { cn } from '@/lib/utils'
import { splitLeads } from '@/utils/lead'
import { BulletList } from './DetailParts'

/**
 * The facts of a section, made to be scanned: when every line starts with a short name
 * ("Privacy: no video...") the names become headings in two columns, otherwise a plain list.
 */
export default function PointList({ items }: { items: string[] }) {
  const points = splitLeads(items)
  if (!points) {
    return (
      <div className="mx-auto max-w-[65ch]">
        <BulletList items={items} />
      </div>
    )
  }
  return (
    <dl className="grid gap-x-12 gap-y-7 md:grid-cols-2">
      {points.map(({ lead, text }, index) => (
        <div
          key={lead}
          className={cn(
            'border-t border-border pt-4',
            // A last point without a neighbour takes the whole row.
            index === points.length - 1 && index % 2 === 0 && 'md:col-span-2',
          )}
        >
          <dt className="font-heading text-[17px] font-semibold text-balance">{lead}</dt>
          <dd className="mt-1.5 max-w-[65ch] leading-relaxed text-pretty text-muted-foreground">
            <InlineText text={text} />
          </dd>
        </div>
      ))}
    </dl>
  )
}
