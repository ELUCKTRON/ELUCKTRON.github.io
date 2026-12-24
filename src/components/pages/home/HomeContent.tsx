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

/** Who I am, what I made, what it won, what I use; then the person behind it, and how to reach me. */
export default function HomeContent({ page }: PageProps) {
  useDocumentTitle(page.key === 'home' ? undefined : page.title)

  return (
    <>
      <Hero />
      <SelectedWork />
      <RecognitionBlock />
      <SkillsBlock />
      <AboutBlock />
      <NetworkBlock hint={page.hint} />
      <LatestPosts />
      <WorkWithMe />
    </>
  )
}
