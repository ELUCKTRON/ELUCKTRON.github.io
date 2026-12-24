import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Book, Shelf } from '@/data/educationData'
import { INK_SOFT } from './paper'

function PageLabel({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-sm tracking-normal" style={{ color: INK_SOFT }}>
      {children}
    </h3>
  )
}

/** Left page: what the course is. */
export function FrontMatter({ book, shelf }: { book: Book; shelf: Shelf }) {
  const facts = [book.term, book.school, book.done ? 'Finished' : 'In progress'].filter(Boolean)
  return (
    <>
      <p className="text-sm" style={{ color: INK_SOFT }}>
        {shelf.title}
      </p>
      <h2 className="mt-3 text-3xl leading-tight text-balance wrap-anywhere">{book.name}</h2>
      <p className="mt-2 text-sm" style={{ color: INK_SOFT }}>
        {facts.join(', ')}
      </p>
      <p className="mt-6 text-[1.05rem] leading-relaxed text-pretty">{book.description}</p>
      {book.loved && (
        <div className="mt-6 border-l-2 pl-4" style={{ borderColor: INK_SOFT }}>
          <PageLabel>What I loved</PageLabel>
          <p className="mt-1 font-heading text-lg leading-snug text-pretty italic">{book.loved}</p>
        </div>
      )}
    </>
  )
}

function BookLinks({ book }: { book: Book }) {
  if (!book.url && !book.page) return null
  const link =
    'inline-flex items-center gap-1.5 rounded-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-current'
  return (
    <p className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
      {book.page && (
        <Link to={book.page} className={link}>
          {book.page.startsWith('/hackathons')
            ? 'Open the hackathon page'
            : 'Open the project page'}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      )}
      {book.url && (
        <a href={book.url} target="_blank" rel="noreferrer" className={link}>
          View the repository
          <ArrowUpRight aria-hidden="true" className="size-4" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
    </p>
  )
}

/**
 * Right page: topics, what I built, and where to see more. `alone`: on a page of its own, not below
 * the front matter.
 */
export function BackMatter({ book, alone }: { book: Book; alone: boolean }) {
  const { topics, built, url, page } = book
  if (!topics.length && !built.length && !url && !page) {
    // An empty right page reads as the end of a short chapter.
    if (!alone) return null
    return (
      <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
        <p className="font-heading text-2xl" style={{ color: INK_SOFT }}>
          ~
        </p>
      </div>
    )
  }
  return (
    <div className={alone ? undefined : 'mt-8'}>
      {topics.length > 0 && (
        <>
          <PageLabel>Topics</PageLabel>
          <ul className="mt-3 space-y-2.5">
            {topics.map((topic) => (
              <li key={topic.name} className="leading-snug text-pretty">
                <span className="font-semibold">{topic.name}</span>
                {topic.details && (
                  <span className="block text-sm" style={{ color: INK_SOFT }}>
                    {topic.details}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {built.length > 0 && (
        <div className="mt-6">
          <PageLabel>What I built</PageLabel>
          <ul className="mt-2 space-y-2">
            {built.map((line) => (
              <li key={line} className="text-pretty">
                {line}
              </li>
            ))}
          </ul>
        </div>
      )}
      <BookLinks book={book} />
    </div>
  )
}
