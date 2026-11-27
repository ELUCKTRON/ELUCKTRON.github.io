import ActionLink from '@/components/ui/ActionLink'
import AssetImage from '@/components/ui/AssetImage'
import { profile } from '@/data/profileData'
import type { PageProps } from '../registry'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import NameReveal from './NameReveal'

export default function HomeContent({ page }: PageProps) {
  useDocumentTitle(page.title === 'Home' ? undefined : page.title)

  return (
    <section aria-labelledby="home-title">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-14 pb-24 sm:pt-24 sm:pb-32 lg:grid-cols-[1fr_minmax(0,22rem)] lg:gap-20">
        <AssetImage
          src={profile.photo}
          alt={profile.photoAlt ?? profile.name}
          aspect="aspect-[4/5]"
          className="w-40 sm:w-52 lg:order-2 lg:w-full motion-safe:animate-in motion-safe:fade-in motion-safe:duration-700 motion-safe:fill-mode-both"
        />

        <div className="lg:order-1">
          <h1
            id="home-title"
            className="text-5xl leading-[1.02] outline-none sm:text-7xl lg:text-8xl"
          >
            <NameReveal name={profile.name} />
          </h1>

          <div className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:fill-mode-both motion-safe:delay-500 motion-safe:duration-700">
            <p className="mt-8 max-w-2xl font-heading text-2xl leading-snug text-pretty sm:text-3xl">
              {profile.headline}
            </p>
            <p className="mt-6 max-w-xl text-lg text-pretty text-muted-foreground">
              {profile.summary}
            </p>
            <p className="mt-4 max-w-xl text-pretty text-muted-foreground">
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
        </div>
      </div>
    </section>
  )
}
