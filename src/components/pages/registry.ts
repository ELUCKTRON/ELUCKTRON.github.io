import type { ComponentType } from 'react'
import type { Page, PageKey } from '@/types/portfolio'
import AboutContent from './about/AboutContent'
import EducationContent from './education/EducationContent'
import ExperienceContent from './experience/ExperienceContent'
import HomeContent from './home/HomeContent'
import NewsContent from './news/NewsContent'
import PlaceholderPage from './PlaceholderPage'
import ProjectsContent from './projects/ProjectsContent'

export interface PageProps {
  page: Page
}

/**
 * Page key (from the # Pages collection in content/userdata.md) -> component.
 * Add a page by writing its component and registering it here.
 */
const registry: Partial<Record<PageKey, ComponentType<PageProps>>> = {
  home: HomeContent,
  news: NewsContent,
  projects: ProjectsContent,
  experience: ExperienceContent,
  education: EducationContent,
  about: AboutContent,
}

export function getPageComponent(key: PageKey): ComponentType<PageProps> {
  return registry[key] ?? PlaceholderPage
}
