import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import AssetImage from '@/components/ui/AssetImage'
import Tag from '@/components/ui/Tag'
import type { EducationNode, TreeCourse } from '@/data/educationData'
import { cn } from '@/lib/utils'

const SPINE_TOKENS = [
  '--kind-study',
  '--kind-course',
  '--kind-work',
  '--kind-hackathon',
  '--kind-life',
]

/** Stable small number from a title, so each book keeps its look between visits. */
function seed(text: string) {
  let hash = 7
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash
}

function spineStyle(course: TreeCourse) {
  const n = seed(course.title)
  const detailed = course.kind === 'detailed'
  return {
    height: 196 + (n % 5) * 12,
    width: (detailed ? 56 : 46) + (n % 3) * 5,
    background: `color-mix(in oklch, var(${SPINE_TOKENS[n % SPINE_TOKENS.length]}) 32%, var(--card))`,
  }
}

function bookKey(node: EducationNode, course: TreeCourse) {
  return `${node.slug}/${course.title}`
}

function OpenBook({ node, course }: { node: EducationNode; course: TreeCourse }) {
  const status = course.done ? 'finished' : 'in progress'
  return (
    <div className="mt-6 rounded-md border border-border bg-card/60 p-6">
      <p className="font-mono text-xs text-muted-foreground">
        {node.title} / {status}
      </p>
      <h3 className="mt-2 text-2xl">{course.title}</h3>
      {course.kind === 'detailed' && (
        <div className="mt-5 grid gap-6 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
          <AssetImage src={course.course.image} alt={course.course.imageAlt ?? course.title} />
          <div>
            <p className="font-mono text-xs text-muted-foreground">
              {course.course.term} / {course.course.school}
            </p>
            {course.course.topics.length > 0 && (
              <ul aria-label="Topics" className="mt-3 flex flex-wrap gap-1.5">
                {course.course.topics.map((topic) => (
                  <li key={topic}>
                    <Tag>{topic}</Tag>
                  </li>
                ))}
              </ul>
            )}
            {course.course.built.length > 0 && (
              <>
                <p className="mt-4 text-sm font-medium">What I built</p>
                <ul className="mt-1.5 space-y-1.5 text-sm text-pretty text-muted-foreground">
                  {course.course.built.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </>
            )}
            {course.projectHref && (
              <Link
                to={course.projectHref}
                className="mt-4 inline-flex items-center gap-1.5 text-sm underline decoration-primary/60 underline-offset-4 hover:decoration-primary"
              >
                Open the project page
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function Shelf({
  node,
  open,
  onOpen,
}: {
  node: EducationNode
  open: string | undefined
  onOpen: (key: string | undefined) => void
}) {
  const [pointed, setPointed] = useState<TreeCourse>()
  const openCourse = node.courses.find((course) => bookKey(node, course) === open)
  const caption = pointed ?? openCourse

  return (
    <section aria-labelledby={`shelf-${node.slug}`}>
      <p className="font-mono text-xs text-muted-foreground">
        {node.period}
        {node.current && <span className="ml-2 text-primary">now</span>}
      </p>
      <h2 id={`shelf-${node.slug}`} className="mt-1.5 text-3xl">
        {node.title}
      </h2>
      <p className="mt-1 text-muted-foreground">
        {node.school}
        {node.result && <span className="text-foreground"> / {node.result}</span>}
      </p>
      {node.details.length > 0 && (
        <ul className="mt-3 max-w-3xl space-y-1 text-sm text-pretty text-muted-foreground">
          {node.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      )}

      {node.courses.length > 0 && (
        <>
          <div className="mt-8 overflow-x-auto pt-4 [scrollbar-width:thin]">
            <ul
              aria-label={`Courses in ${node.title}`}
              className="flex w-max min-w-full items-end gap-1 px-3"
            >
              {node.courses.map((course) => {
                const key = bookKey(node, course)
                const isOpen = key === open
                const style = spineStyle(course)
                return (
                  <li key={key}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => onOpen(isOpen ? undefined : key)}
                      onPointerEnter={() => setPointed(course)}
                      onPointerLeave={() => setPointed(undefined)}
                      onFocus={() => setPointed(course)}
                      onBlur={() => setPointed(undefined)}
                      className={cn(
                        'relative flex items-center justify-center overflow-hidden rounded-t-[3px] rounded-b-[1px] border border-black/25 shadow-[inset_-3px_0_6px_rgb(0_0_0/0.25)] transition-transform duration-200 hover:-translate-y-3 focus-visible:-translate-y-3 focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none',
                        isOpen && '-translate-y-4 ring-2 ring-primary/70',
                      )}
                      style={style}
                    >
                      {/* Printed bands near the top and bottom of the spine. */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-1 top-3 h-px bg-foreground/25"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-1 bottom-5 h-px bg-foreground/25"
                      />
                      {course.kind === 'detailed' && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-1.5 bottom-8 h-4 rounded-[2px] bg-kind-work/75"
                        />
                      )}
                      {!course.done && (
                        <span
                          aria-hidden="true"
                          className="absolute top-0 right-1.5 h-6 w-2 bg-primary [clip-path:polygon(0_0,100%_0,100%_100%,50%_75%,0_100%)]"
                        />
                      )}
                      <span className="max-h-[78%] overflow-hidden px-0.5 text-[11px] leading-[1.15] font-medium text-balance text-foreground/90 [writing-mode:vertical-rl] rotate-180">
                        {course.title}
                      </span>
                      <span className="sr-only">, {course.done ? 'finished' : 'in progress'}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
            {/* The shelf board. */}
            <div
              aria-hidden="true"
              className="h-3 w-full min-w-max rounded-sm bg-[color-mix(in_oklch,var(--kind-work)_22%,var(--muted))] shadow-[0_6px_12px_rgb(0_0_0/0.35)]"
            />
          </div>
          <p aria-hidden="true" className="mt-3 h-5 font-mono text-xs text-muted-foreground">
            {caption
              ? `${caption.title} / ${caption.done ? 'finished' : 'in progress'}`
              : 'Hover a book to read its spine, click to open it.'}
          </p>
          {openCourse && <OpenBook node={node} course={openCourse} />}
        </>
      )}
    </section>
  )
}

/** Education as bookshelves: one shelf per degree, newest first; each course is a book. */
export default function Bookshelf({ nodes }: { nodes: EducationNode[] }) {
  const [open, setOpen] = useState<string>()

  return (
    <div className="space-y-20">
      {nodes.map((node) => (
        <Shelf key={node.slug} node={node} open={open} onOpen={setOpen} />
      ))}
    </div>
  )
}
