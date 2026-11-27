import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import AssetImage from '@/components/ui/AssetImage'
import Tag from '@/components/ui/Tag'
import { detailedCourses, otherCourses } from '@/data/courseworkData'
import type { SectionProps } from '../registry'
import SectionShell from '../SectionShell'

export default function CourseworkSection({ section }: SectionProps) {
  return (
    <SectionShell section={section}>
      <div className="space-y-16">
        {detailedCourses.map((course) => (
          <article
            key={course.title}
            className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14"
          >
            <AssetImage src={course.image} alt={course.imageAlt ?? course.title} />
            <div>
              <p className="font-mono text-xs text-muted-foreground">
                {course.term} / {course.school} / {course.status}
              </p>
              <h3 className="mt-3 text-2xl sm:text-3xl">{course.title}</h3>

              {course.topics.length > 0 && (
                <ul aria-label="Topics" className="mt-5 flex flex-wrap gap-2">
                  {course.topics.map((topic) => (
                    <li key={topic}>
                      <Tag>{topic}</Tag>
                    </li>
                  ))}
                </ul>
              )}

              {course.built.length > 0 && (
                <>
                  <h4 className="mt-8 font-sans text-sm font-medium text-foreground">
                    What I built
                  </h4>
                  <ul className="mt-3 space-y-2 text-pretty text-muted-foreground">
                    {course.built.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </>
              )}

              {course.projectHref && (
                <Link
                  to={course.projectHref}
                  className="mt-6 inline-flex items-center gap-1.5 underline decoration-primary/60 underline-offset-[6px] hover:decoration-primary"
                >
                  Open the project page
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              )}
              {course.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 mr-6 inline-flex underline decoration-primary/60 underline-offset-[6px] hover:decoration-primary"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </article>
        ))}

        {otherCourses.length > 0 && (
          <div className="border-t border-border pt-8">
            <h3 className="font-sans text-sm font-medium">Also this semester</h3>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground">
              {otherCourses.map((course) => (
                <li key={course.title}>{course.title}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </SectionShell>
  )
}
