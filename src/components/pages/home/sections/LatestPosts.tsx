import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { latestPosts, linkedInUrl, type LinkedInPost } from '@/data/linkedinData'
import { pathOf } from '@/data/pagesData'
import { formatDate } from '@/utils/date'
import HomeSection from '../HomeSection'

const linkClass =
  'inline-flex items-center gap-1 rounded-sm underline decoration-highlight/60 underline-offset-[6px] hover:decoration-highlight focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'

function PostCard({ post }: { post: LinkedInPost }) {
  return (
    <li>
      <a
        href={post.url}
        target="_blank"
        rel="noreferrer"
        className="glass-panel group flex h-full flex-col rounded-2xl p-5 md:p-6 transition-transform duration-300 hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      >
        <span className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 text-highlight transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
        <h3 className="mt-2 text-lg md:mt-4 leading-snug text-balance">{post.title}</h3>
        <span className="mt-3 hidden text-sm leading-relaxed text-pretty text-muted-foreground md:block">
          {post.summary}
        </span>
        <span className="sr-only"> (opens LinkedIn in a new tab)</span>
      </a>
    </li>
  )
}

/** The three newest LinkedIn posts, in my own summary; phones show date and title only. */
export default function LatestPosts() {
  if (latestPosts.length === 0) return null
  return (
    <HomeSection title="Latest from LinkedIn" id="posts-title">
      <ul className="grid gap-3 md:grid-cols-3 md:gap-5">
        {latestPosts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </ul>
      <p className="mt-7 flex flex-wrap justify-center gap-x-8 gap-y-3">
        <Link to={pathOf('news')} className={linkClass}>
          All news
        </Link>
        <a href={linkedInUrl} target="_blank" rel="noreferrer" className={linkClass}>
          Follow me on LinkedIn
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
    </HomeSection>
  )
}
