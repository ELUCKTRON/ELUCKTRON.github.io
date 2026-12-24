import type { ComponentType } from 'react'
import type { Page, PageKey } from '@/types/portfolio'
import { lazyPage } from '@/utils/lazyPage'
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
  news: lazyPage(() => import('./news/NewsContent')),
  projects: lazyPage(() => import('./projects/ProjectsContent')),
  education: lazyPage(() => import('./education/EducationContent')),
  experience: lazyPage(() => import('./experience/ExperienceContent')),
  references: lazyPage(() => import('./references/ReferencesContent')),
  globe: lazyPage(() => import('./globe/GlobeContent')),
  cv: lazyPage(() => import('./cv/CvContent')),
}

export function getPageComponent(key: PageKey): ComponentType<PageProps> {
  return registry[key] ?? PlaceholderPage
}
