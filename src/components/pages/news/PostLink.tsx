import { LinkedInIcon } from '@/components/ui/brandIcons'
import type { TimelineEntry } from '@/data/timelineData'
import { cn } from '@/lib/utils'

interface PostLinkProps {
  post: TimelineEntry['posts'][number]
  /** One word beside a date; the whole sentence stays for screen readers. */
  short?: boolean
  className?: string
}

/** Link to the original post on LinkedIn, in a new tab. */
export default function PostLink({ post, short = false, className }: PostLinkProps) {
  return (
    <a
      href={post.url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        'relative inline-flex min-h-6 items-center gap-1.5 rounded-sm text-xs text-muted-foreground underline decoration-transparent underline-offset-4 transition-colors hover:text-foreground hover:decoration-primary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
        // Beside a date the finger gets its 44px from around the link, not from the row.
        short ? 'after:absolute after:-inset-x-2.5 after:-inset-y-2.5' : 'pointer-coarse:min-h-11',
        className,
      )}
    >
      <LinkedInIcon aria-hidden="true" className="size-3 shrink-0" />
      {short ? (
        <>
          Post<span className="sr-only"> on LinkedIn</span>
        </>
      ) : (
        'Read the post on LinkedIn'
      )}
      <span className="sr-only">: {post.title} (opens in a new tab)</span>
    </a>
  )
}
