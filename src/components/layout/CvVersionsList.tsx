import { Link } from 'react-router'
import { cvHref, cvs } from '@/data/cvData'

/** Opaque on purpose: it opens from the glass header, and glass is never nested in glass. */
export default function CvVersionsList() {
  return (
    <ul className="absolute top-full right-0 mt-4 w-72 rounded-2xl border border-border bg-popover p-2 text-left shadow-2xl motion-safe:animate-in motion-safe:duration-150 motion-safe:fade-in motion-safe:slide-in-from-top-1">
      {cvs.map((cv) => (
        <li key={cv.slug}>
          <Link
            to={cvHref(cv.slug)}
            className="block rounded-xl px-3 py-2 transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <span className="block text-sm font-medium">{cv.label}</span>
            <span className="mt-0.5 block text-xs text-pretty text-muted-foreground">
              {cv.summary}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
