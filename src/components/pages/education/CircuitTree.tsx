import { ArrowRight, ChevronDown } from 'lucide-react'
import { Link } from 'react-router'
import AssetImage from '@/components/ui/AssetImage'
import Tag from '@/components/ui/Tag'
import type { EducationNode, TreeCourse } from '@/data/educationData'
import { cn } from '@/lib/utils'

/*
 * Layout in pixels (kept in one place so the traces meet):
 *   main trace centre x = 12, degree content starts at x = 48
 *   course branch at x = 0 of its list, course text starts at x = 40
 *   first line of a course is 36px high, so its trace sits at y = 18
 */

// IC pins along the top and bottom edge of a chip.
const PINS =
  "before:pointer-events-none before:absolute before:inset-x-6 before:-top-[7px] before:h-[6px] before:bg-[repeating-linear-gradient(90deg,var(--kind-study)_0_3px,transparent_3px_14px)] before:opacity-50 before:content-[''] after:pointer-events-none after:absolute after:inset-x-6 after:-bottom-[7px] after:h-[6px] after:bg-[repeating-linear-gradient(90deg,var(--kind-study)_0_3px,transparent_3px_14px)] after:opacity-50 after:content-['']"

function Pad({ done }: { done: boolean }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="absolute top-[18px] -left-10 h-px w-[30px] bg-kind-course/50"
      />
      <span
        aria-hidden="true"
        className={cn(
          'absolute top-[12.5px] -left-[13px] size-[11px] rounded-full border-[1.5px] border-kind-course',
          done ? 'bg-kind-course' : 'bg-background',
        )}
      />
    </>
  )
}

function CourseItem({ item }: { item: TreeCourse }) {
  const status = item.done ? 'finished' : 'in progress'

  if (item.kind === 'name') {
    return (
      <li className="relative py-1.5 leading-6 text-muted-foreground">
        <Pad done={item.done} />
        {item.title}
        <span className="sr-only"> ({status})</span>
      </li>
    )
  }

  const { course, projectHref } = item
  return (
    <li className="relative py-1.5 leading-6">
      <Pad done={item.done} />
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-sm text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
          <span className="underline decoration-kind-course/50 underline-offset-4 group-open:decoration-kind-course">
            {course.title}
          </span>
          <span className="font-mono text-[11px] text-kind-course">{course.status}</span>
          <ChevronDown
            aria-hidden="true"
            className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
          />
        </summary>
        <div className="mt-3 mb-4 grid gap-6 rounded-md border border-kind-course/30 bg-card/60 p-5 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
          <AssetImage src={course.image} alt={course.imageAlt ?? course.title} />
          <div>
            <p className="font-mono text-xs text-muted-foreground">
              {course.term} / {course.school}
            </p>
            {course.topics.length > 0 && (
              <ul aria-label="Topics" className="mt-3 flex flex-wrap gap-1.5">
                {course.topics.map((topic) => (
                  <li key={topic}>
                    <Tag>{topic}</Tag>
                  </li>
                ))}
              </ul>
            )}
            {course.built.length > 0 && (
              <>
                <p className="mt-4 text-sm font-medium">What I built</p>
                <ul className="mt-1.5 space-y-1.5 text-sm text-pretty text-muted-foreground">
                  {course.built.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </>
            )}
            {projectHref && (
              <Link
                to={projectHref}
                className="mt-4 inline-flex items-center gap-1.5 text-sm underline decoration-primary/60 underline-offset-4 hover:decoration-primary"
              >
                Open the project page
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            )}
          </div>
        </div>
      </details>
    </li>
  )
}

function Chip({ node, designator }: { node: EducationNode; designator: string }) {
  return (
    <article
      className={cn(
        'relative max-w-3xl rounded-sm border border-kind-study/45 bg-card',
        PINS,
        node.compact ? 'px-5 py-3' : 'px-5 py-5 sm:px-7',
      )}
    >
      <span
        aria-hidden="true"
        className="absolute top-2.5 left-2.5 size-1.5 rounded-full bg-kind-study/70"
      />
      <span
        aria-hidden="true"
        className="absolute top-2 right-3 font-mono text-[10px] text-muted-foreground/70"
      >
        {designator}
      </span>
      <p className="font-mono text-xs text-muted-foreground">
        {node.period}
        {node.current && <span className="ml-2 text-kind-study">now</span>}
      </p>
      <h2 className={cn('mt-1.5', node.compact ? 'text-lg' : 'text-2xl')}>{node.title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{node.school}</p>
      {node.result && <p className="mt-3 text-sm font-medium">{node.result}</p>}
      {node.details.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm text-pretty text-muted-foreground">
          {node.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      )}
      {node.courses.length > 0 && (
        <p className="mt-4 font-mono text-[11px] text-kind-course">
          {node.courses.length} {node.courses.length === 1 ? 'course' : 'courses'}
        </p>
      )}
    </article>
  )
}

/** Education as a circuit board: degrees are chips on one trace, courses branch off as pads. */
export default function CircuitTree({ nodes }: { nodes: EducationNode[] }) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="absolute top-3 bottom-3 left-[11px] w-0.5 rounded-full bg-gradient-to-b from-kind-study/60 via-kind-study/30 to-kind-study/10"
      />
      <ol aria-label="Education, newest first" className="space-y-16">
        {nodes.map((node, index) => (
          <li key={node.slug} className="relative pl-12">
            <span
              aria-hidden="true"
              className="absolute top-[26px] left-[5px] grid size-4 place-items-center rounded-full border-2 border-kind-study bg-background"
            >
              <span className="size-1.5 rounded-full bg-kind-study" />
            </span>
            <span
              aria-hidden="true"
              className="absolute top-[33px] left-[19px] h-0.5 w-[29px] bg-kind-study/60"
            />

            <Chip node={node} designator={`U${index + 1}`} />

            {node.courses.length > 0 && (
              <ul aria-label={`Courses in ${node.title}`} className="relative ml-8 pt-5 pl-10">
                <span
                  aria-hidden="true"
                  className="absolute top-0 bottom-[18px] left-0 w-px bg-kind-course/45"
                />
                {node.courses.map((course) => (
                  <CourseItem key={course.title} item={course} />
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}
