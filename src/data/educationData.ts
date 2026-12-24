import courses from 'virtual:content/courses'
import type { Book, Shelf } from '@/lib/content/sources/courses'

export type { Book, Shelf }

/** One bookcase per degree or programme, in the order of content/education.json. */
export const shelves = courses.shelves

const byKey = new Map(
  shelves.flatMap((shelf) => shelf.books.map((book) => [book.key, { book, shelf }] as const)),
)

export function findBook(key: string) {
  return byKey.get(key)
}
