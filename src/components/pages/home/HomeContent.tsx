import { useDocumentTitle } from '@/components/layout/useDocumentTitle'
import type { PageProps } from '../registry'
import Hero from './hero/Hero'
import RecognitionBlock from './recognition/RecognitionBlock'
import AboutBlock from './sections/AboutBlock'
import FollowLinks from './sections/FollowLinks'
import NetworkBlock from './sections/NetworkBlock'
import SkillsBlock from './sections/SkillsBlock'
import WorkWithMe from './sections/WorkWithMe'
import SelectedWork from './work/SelectedWork'

/** Who I am, what I made, what it won; then how I got here, what I use, and how to reach me. */
export default function HomeContent({ page }: PageProps) {
  useDocumentTitle(page.key === 'home' ? undefined : page.title)

  return (
    <>
      <Hero />
      <SelectedWork />
      <RecognitionBlock />
      <NetworkBlock hint={page.hint} />
      <SkillsBlock />
      <AboutBlock />
      <FollowLinks />
      <WorkWithMe />
    </>
  )
}
