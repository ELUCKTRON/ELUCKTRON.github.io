import type { RefObject } from 'react'
import ContactLinks from '@/components/layout/ContactLinks'
import ActionLink from '@/components/ui/ActionLink'
import { profile } from '@/data/profileData'
import { cn } from '@/lib/utils'
import NameReveal from './NameReveal'

/** Contact links as four equal cells on phones (icon above its name), as one row from 640px. */
const contactCells =
  'grid w-full max-w-sm grid-cols-4 justify-center gap-0.5 text-xs sm:flex sm:w-auto sm:max-w-none sm:text-sm max-sm:[&_a]:h-14 max-sm:[&_a]:w-full max-sm:[&_a]:flex-col max-sm:[&_a]:justify-center max-sm:[&_a]:px-0'

/** Name, direction and links. The point cloud fades out behind this block. */
export default function HeroText({ ref }: { ref: RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={ref} className="flex max-w-3xl flex-col items-center">
      <h1 id="home-title" className="text-[clamp(2.3rem,10.5vw,4.75rem)] leading-none">
        <NameReveal name={profile.name} />
      </h1>
      <p className="mt-5 max-w-2xl font-heading text-xl leading-snug font-medium text-balance sm:text-2xl">
        {profile.headline}
      </p>
      <p className="mt-3 max-w-2xl text-balance text-foreground/80">{profile.summary}</p>
      <p className="mt-3 max-w-3xl font-medium text-balance">
        {profile.highlights.join('. ')}.<span className="block">{profile.availability}</span>
      </p>
      <div className="mt-5 flex w-full flex-col flex-wrap items-center justify-center gap-3 sm:flex-row">
        {profile.actions.map((action, index) => (
          <ActionLink
            key={action.href}
            link={action}
            variant={index === 0 ? 'default' : 'link'}
            className={index === 0 ? 'shine hover:bg-primary' : undefined}
          />
        ))}
        <ContactLinks
          className={cn(contactCells, 'glass-panel rounded-3xl px-1.5 py-0.5 sm:rounded-full')}
        />
      </div>
    </div>
  )
}
