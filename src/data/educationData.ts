import type { Course } from '@/types/portfolio'
import { slugify } from '@/utils/slugify'
import portfolio from './portfolio'
import { getProject } from './projectsData'

export type TreeCourse =
  | { kind: 'detailed'; title: string; done: boolean; course: Course; projectHref?: string }
  | { kind: 'name'; title: string; done: boolean }

/**
 * The education tree, newest degree first (the order of userdata.md).
 * Each degree carries every course studied in it: courses written up in # Coursework first,
 * then the names from the degree's own coursework list.
 */
export const educationTree = portfolio.education.map((entry) => {
  const slug = entry.slug ?? slugify(entry.title)
  // A course opens only when there is something to show; otherwise it is listed by name.
  const detailed: TreeCourse[] = portfolio.coursework
    .filter((course) => course.degree === slug)
    .map((course) =>
      course.topics.length || course.built.length
        ? {
            kind: 'detailed',
            title: course.title,
            done: course.status === 'done',
            course,
            projectHref:
              course.project && getProject(course.project)
                ? `/projects/${course.project}`
                : undefined,
          }
        : { kind: 'name', title: course.title, done: course.status === 'done' },
    )
  const known = new Set(detailed.map((course) => course.title))
  const named: TreeCourse[] = entry.coursework
    .filter((title) => !known.has(title))
    .map((title) => ({ kind: 'name', title, done: !entry.current }))

  return { ...entry, slug, courses: [...detailed, ...named] }
})

export type EducationNode = (typeof educationTree)[number]
