import portfolio from './portfolio'
import { getProject } from './projectsData'

const courses = portfolio.coursework.map((course) => ({
  ...course,
  /** Featured projects have their own page. */
  projectHref:
    course.project && getProject(course.project) ? `/projects/${course.project}` : undefined,
}))

/** Courses with something built or written up get a full entry. */
export const detailedCourses = courses.filter(
  (course) => course.built.length || course.topics.length,
)
/** Courses without details yet are listed by name only. */
export const otherCourses = courses.filter(
  (course) => !course.built.length && !course.topics.length,
)
