import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { pathOf } from '@/data/pagesData'

/** The courses of a semester, two in a row, with the way to their books. */
export default function EventCourses({ courses }: { courses: string[] }) {
  if (courses.length === 0) return null
  return (
    <section aria-labelledby="event-courses" className="mt-10">
      <h2 id="event-courses" className="text-xl">
        What I studied
      </h2>
      <ul className="mt-4 grid gap-x-10 sm:grid-cols-2">
        {courses.map((course) => (
          <li key={course} className="border-t border-border py-3 leading-snug text-pretty">
            {course}
          </li>
        ))}
      </ul>
      <Link
        to={pathOf('education')}
        className="mt-5 inline-flex min-h-8 items-center gap-1.5 rounded-sm underline decoration-highlight/60 underline-offset-[6px] hover:decoration-highlight focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        Open my bookshelf
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </section>
  )
}
