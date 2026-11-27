import ActionLink from '@/components/ui/ActionLink'
import { profile } from '@/data/profileData'
import type { SectionProps } from '../registry'

export default function HeroSection({ section }: SectionProps) {
  const titleId = `${section.key}-title`

  return (
    <section id={section.key} aria-labelledby={titleId}>
      <div className="mx-auto max-w-6xl px-5 pt-20 pb-24 sm:pt-32 sm:pb-36">
        <h1 id={titleId} tabIndex={-1} className="text-5xl leading-[1.05] outline-none sm:text-7xl">
          {profile.name}
        </h1>
        <p className="mt-8 max-w-2xl font-heading text-2xl leading-snug text-pretty sm:text-3xl">
          {profile.headline}
        </p>
        <p className="mt-6 max-w-2xl text-lg text-pretty text-muted-foreground">
          {profile.summary}
        </p>
        <p className="mt-4 max-w-2xl text-pretty text-muted-foreground">
          {profile.highlights.join('. ')}. {profile.availability}
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          {profile.actions.map((action, index) => (
            <ActionLink
              key={action.label}
              link={action}
              variant={index === 0 ? 'default' : 'link'}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
