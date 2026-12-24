import type { CvEntry } from '@/lib/models/cvResolver'

/** One line per course: its name, when, then what I did there. */
export default function CvCourses({ courses }: { courses: CvEntry[] }) {
  return (
    <ul className="cv-bullets">
      {courses.map(({ title, period, bullets }) => (
        <li key={title}>
          <h5>{title}</h5>
          {period && <span className="cv-meta"> ({period})</span>}: {bullets.join(' ')}
        </li>
      ))}
    </ul>
  )
}
