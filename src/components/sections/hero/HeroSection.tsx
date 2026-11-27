import { MapPin, Trophy } from 'lucide-react'
import ActionLink from '@/components/ui/ActionLink'
import { profile } from '@/data/profileData'
import type { SectionProps } from '../registry'
import PointCloudMotif from './PointCloudMotif'

export default function HeroSection({ section }: SectionProps) {
  const titleId = `${section.key}-title`

  return (
    <section id={section.key} aria-labelledby={titleId} className="relative overflow-hidden">
      {/* Engineering-notebook grid, fading out toward the bottom. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)] bg-[linear-gradient(var(--grid-line)_1px,transparent_1px),linear-gradient(90deg,var(--grid-line)_1px,transparent_1px)] bg-[size:32px_32px]"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pt-16 pb-20 sm:pt-24 lg:grid-cols-[1.15fr_1fr] lg:pb-28">
        <div>
          <p className="font-mono text-xs tracking-wide text-primary uppercase">{profile.name}</p>
          <h1
            id={titleId}
            tabIndex={-1}
            className="mt-4 text-4xl font-semibold tracking-tight text-balance outline-none sm:text-5xl lg:text-6xl"
          >
            {profile.headline}
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-pretty text-muted-foreground">
            {profile.summary}
          </p>

          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Recent results">
            {profile.highlights.map((highlight) => (
              <li
                key={highlight}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card/70 px-2.5 py-1 font-mono text-xs text-foreground"
              >
                <Trophy aria-hidden="true" className="size-3.5 text-primary" />
                {highlight}
              </li>
            ))}
          </ul>

          <p className="mt-5 flex items-start gap-2 text-sm text-muted-foreground">
            <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            {profile.availability}
          </p>

          <div className="mt-8 flex flex-wrap gap-2.5">
            {profile.actions.map((action, index) => (
              <ActionLink
                key={action.label}
                link={action}
                variant={index === 0 ? 'default' : 'outline'}
              />
            ))}
          </div>
        </div>

        <PointCloudMotif className="mx-auto w-full max-w-md opacity-80 lg:max-w-none" />
      </div>
    </section>
  )
}
