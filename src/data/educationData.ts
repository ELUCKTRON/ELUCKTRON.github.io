import type { Course } from '@/types/portfolio'
import { slugify } from '@/utils/slugify'
import portfolio from './portfolio'
import { getProject } from './projectsData'

export interface ShelfBook {
  title: string
  done: boolean
  /** The course entry, when it comes from # Coursework (names from a degree list have none). */
  course?: Course
  /** True when opening the book shows something beyond its name. */
  hasDetails: boolean
  projectHref?: string
}

function hasDetails(course: Course) {
  return Boolean(
    course.description ||
    course.loved ||
    course.image ||
    course.topics.length ||
    course.built.length,
  )
}

/**
 * One shelf per degree, newest first (the order of userdata.md). Books are the degree's courses
 * from # Coursework in file order, then any names left in the degree's own coursework list.
 */
export const educationTree = portfolio.education.map((entry) => {
  const slug = entry.slug ?? slugify(entry.title)
  const fromCoursework: ShelfBook[] = portfolio.coursework
    .filter((course) => course.degree === slug)
    .map((course) => ({
      title: course.title,
      done: course.status ? course.status === 'done' : !entry.current,
      course,
      hasDetails: hasDetails(course),
      projectHref:
        course.project && getProject(course.project) ? `/projects/${course.project}` : undefined,
    }))
  const known = new Set(fromCoursework.map((book) => book.title))
  const fromList: ShelfBook[] = entry.coursework
    .filter((title) => !known.has(title))
    .map((title) => ({ title, done: !entry.current, hasDetails: false }))

  return { ...entry, slug, courses: [...fromCoursework, ...fromList] }
})

export type EducationNode = (typeof educationTree)[number]
