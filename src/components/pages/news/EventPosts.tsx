import Tag from '@/components/ui/Tag'
import type { TimelineEntry } from '@/data/timelineData'
import PostLink from './PostLink'

/** LinkedIn posts of an event. When the event is the post itself, only its link and tags show. */
export default function EventPosts({ event }: { event: TimelineEntry }) {
  if (event.posts.length === 0) return null

  return (
    <section aria-label="On LinkedIn" className="mt-10 border-t border-border">
      {event.posts.map((post) => (
        <div key={post.slug} className="border-b border-border py-6">
          {!event.fromPost && (
            <>
              <p className="font-mono text-xs text-muted-foreground">{post.label}</p>
              <h2 className="mt-1 text-xl leading-snug">{post.title}</h2>
              <p className="mt-2 mb-3 text-pretty text-muted-foreground">{post.summary}</p>
            </>
          )}
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <PostLink post={post} className="text-sm text-foreground" />
            <ul aria-label="Topics" className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <li key={tag}>
                  <Tag>{tag}</Tag>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </section>
  )
}
