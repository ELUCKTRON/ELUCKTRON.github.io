import { Mail } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { profile } from '@/data/profileData'
import { cn } from '@/lib/utils'
import { trackSpot } from '@/utils/pointerEffects'
import HomeSection from '../HomeSection'
import CopyEmail from './CopyEmail'

/** The way out of the page: one obvious thing to do, email me. */
export default function WorkWithMe() {
  return (
    <HomeSection title="Work with me" id="work-title" className="max-w-6xl pb-0 sm:pb-0">
      <div className="glass-panel mx-auto flex flex-col items-center rounded-3xl px-5 py-10 text-center sm:px-12 sm:py-16">
        <div className="max-w-2xl space-y-4 text-lg text-balance text-foreground/85">
          {profile.contact.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <p className="mt-8 font-heading text-[clamp(0.95rem,5vw,1.25rem)] font-semibold break-all select-all sm:text-4xl lg:text-6xl">
          {profile.email}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <a
            href={`mailto:${profile.email}`}
            onPointerMove={trackSpot}
            className={cn(
              buttonVariants(),
              // Solid on hover: the spotlight is the feedback, and a tint under it would cost contrast.
              'spotlight h-12 rounded-full px-8 text-base font-semibold hover:bg-primary dark:bg-highlight dark:text-highlight-foreground dark:hover:bg-highlight/85',
            )}
          >
            <Mail aria-hidden="true" />
            Email me
          </a>
          <CopyEmail email={profile.email} />
        </div>
      </div>
    </HomeSection>
  )
}
