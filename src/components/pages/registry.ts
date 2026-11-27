import { lazy, type ComponentType } from 'react'
import type { Page, PageKey } from '@/types/portfolio'
import HomeContent from './home/HomeContent'
import PlaceholderPage from './PlaceholderPage'

export interface PageProps {
  page: Page
}

/**
 * Page key (from the # Pages collection in content/userdata.md) -> component.
 * Home loads with the site; every other page's code loads the first time it is opened.
 * Add a page by writing its component and registering it here.
 */
const registry: Partial<Record<PageKey, ComponentType<PageProps>>> = {
  home: HomeContent,
  news: lazy(() => import('./news/NewsContent')),
  projects: lazy(() => import('./projects/ProjectsContent')),
  education: lazy(() => import('./education/EducationContent')),
  experience: lazy(() => import('./experience/ExperienceContent')),
}

export function getPageComponent(key: PageKey): ComponentType<PageProps> {
  return registry[key] ?? PlaceholderPage
}
