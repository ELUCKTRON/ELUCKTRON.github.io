import ContactLinks from '@/components/layout/ContactLinks'
import ActionLink from '@/components/ui/ActionLink'
import AssetImage from '@/components/ui/AssetImage'
import { profile } from '@/data/profileData'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import type { PageProps } from '../registry'
import AboutBlock from './AboutBlock'
import NameReveal from './NameReveal'
import NetworkBlock from './NetworkBlock'
import RecognitionBlock from './RecognitionBlock'
import WorkWithMe from './WorkWithMe'

export default function HomeContent({ page }: PageProps) {
  useDocumentTitle(page.key === 'home' ? undefined : page.title)

  return (
    <>
      <section aria-labelledby="home-title">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-14 pb-8 sm:pt-24 sm:pb-12 lg:grid-cols-[1fr_minmax(0,16.5rem)] lg:gap-16">
          <div className="lg:order-2 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-700 motion-safe:fill-mode-both">
            <AssetImage
              src={profile.photo}
              alt={profile.photoAlt ?? profile.name}
              aspect="aspect-square"
              className="w-32 sm:w-40 lg:w-full"
            />
            <ContactLinks className="mt-3 flex-nowrap justify-between gap-0 text-[0.8rem] text-muted-foreground" />
          </div>

          <div className="lg:order-1">
            <h1 id="home-title" className="text-5xl leading-[1.02] sm:text-7xl lg:text-8xl">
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

              {profile.actions.length > 0 && (
                <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                  {profile.actions.map((action, index) => (
                    <ActionLink
                      key={action.label}
                      link={action}
                      variant={index === 0 ? 'default' : 'link'}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-5 pb-24">
        <AboutBlock />
        <NetworkBlock />
        <RecognitionBlock />
        <WorkWithMe />
      </div>
    </>
  )
}
