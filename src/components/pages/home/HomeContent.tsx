import { useDocumentTitle } from '@/components/layout/useDocumentTitle'
import type { PageProps } from '../registry'
import Hero from './hero/Hero'
import RecognitionBlock from './recognition/RecognitionBlock'
import AboutBlock from './sections/AboutBlock'
import LatestPosts from './sections/LatestPosts'
import NetworkBlock from './sections/NetworkBlock'
import SkillsBlock from './sections/SkillsBlock'
import WorkWithMe from './sections/WorkWithMe'
import SelectedWork from './work/SelectedWork'

/** Who I am, how I got here, what I use; then what I made, what it won, and how to reach me. */
export default function HomeContent({ page }: PageProps) {
  useDocumentTitle(page.key === 'home' ? undefined : page.title)

  return (
    <>
      <Hero />
      <NetworkBlock hint={page.hint} />
      <SkillsBlock />
      <AboutBlock />
      <SelectedWork />
      <RecognitionBlock />
      <LatestPosts />
      <WorkWithMe />
    </>
  )
}
