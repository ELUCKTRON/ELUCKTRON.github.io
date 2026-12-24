import type { Book, Shelf } from '../../../../lib/content/sources/courses.ts'

const normalise = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

/** Texts already prepared for searching: typing goes through every book on every letter. */
const prepared = new WeakMap<Book, string>()

/** Everything a visitor may search a book by. */
function haystack({ title }: Shelf, book: Book) {
  const known = prepared.get(book)
  if (known !== undefined) return known
  const topics = book.topics.map((topic) => `${topic.name} ${topic.details ?? ''}`)
  const words = [title, book.name, book.term, book.description, ...topics, ...book.built]
  const text = normalise(words.join(' '))
  prepared.set(book, text)
  return text
}

/**
 * Shelves with only the books that contain every word of the query; empty shelves are left out.
 * Untouched shelves keep their identity, so memoised components skip them.
 */
export function filterShelves(shelves: Shelf[], query: string): Shelf[] {
  const words = normalise(query).split(/\s+/).filter(Boolean)
  if (!words.length) return shelves
  return shelves.flatMap((shelf) => {
    const books = shelf.books.filter((book) => {
      const text = haystack(shelf, book)
      return words.every((word) => text.includes(word))
    })
    if (!books.length) return []
    return books.length === shelf.books.length ? shelf : { ...shelf, books }
  })
}
