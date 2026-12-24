import { memo } from 'react'
import type { Shelf } from '@/data/educationData'
import { cn } from '@/lib/utils'
import Bookcase from './Bookcase'
import Cabinet from './Cabinet'

interface ShelfSectionProps {
  shelf: Shelf
  /** Few books: shares its row with the next small shelf on wide screens. */
  small: boolean
  openKey?: string
  /** A search is running: only told to shelves behind doors, so the others need not render. */
  searching: boolean
}

/** One degree or programme: its facts, then its bookcase. */
const ShelfSection = memo(function ShelfSection(props: ShelfSectionProps) {
  const { shelf, small, openKey, searching } = props
  const headingId = `shelf-${shelf.key}`
  const count = shelf.books.length
  const label = `Books on the shelf ${shelf.title}`
  return (
    <section
      aria-labelledby={headingId}
      className={cn('flex w-full flex-col', small && 'lg:w-[calc(50%-1rem)]')}
    >
      <header className="mx-auto mb-10 max-w-[65ch] text-center">
        <h2 id={headingId} className="text-2xl text-balance sm:text-3xl">
          {shelf.title}
        </h2>
        <p className="mt-2 text-pretty text-muted-foreground">
          {shelf.school}
          {shelf.result && <span className="text-foreground">, {shelf.result}</span>}
        </p>
        {/* The plate shows the period too, for sighted visitors only. */}
        <p className="sr-only">{shelf.period}</p>
        {shelf.details.length > 0 && (
          <ul className="mt-4 space-y-1 text-sm text-balance text-muted-foreground">
            {shelf.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        )}
        <p className="mt-3 font-mono text-[11px] text-muted-foreground">
          {count} {count === 1 ? 'book' : 'books'}
          {shelf.current && ', still going'}
        </p>
      </header>
      <div className="mt-auto">
        {shelf.closed ? (
          <Cabinet shelf={shelf} label={label} openKey={openKey} searching={searching} />
        ) : (
          <Bookcase label={label} plate={shelf.period} books={shelf.books} openKey={openKey} />
        )}
      </div>
    </section>
  )
})

export default ShelfSection
