import { createHashRouter } from 'react-router'
import Layout from '@/components/layout/Layout'
import { getPageComponent } from '@/components/pages/registry'
import { pages, pathOf } from '@/data/pagesData'
import NotFoundPage from '@/pages/NotFoundPage'
import { lazyPage } from '@/utils/lazyPage'

// Detail pages load on first visit, so their code stays out of the landing page.
const EventPage = lazyPage(() => import('@/pages/EventPage'))
const HackathonPage = lazyPage(() => import('@/pages/HackathonPage'))
const ProjectPage = lazyPage(() => import('@/pages/ProjectPage'))

// Hash routing: GitHub Pages cannot rewrite unknown paths, so deep links live after "#".
// One route per page in userdata.md, plus the detail pages.
export const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      ...pages.map((page) => {
        const Component = getPageComponent(page.key)
        const element = <Component page={page} />
        return page.key === 'home'
          ? { index: true, element }
          : { path: pathOf(page.key).slice(1), element }
      }),
      { path: 'projects/:slug', element: <ProjectPage /> },
      { path: 'hackathons/:slug', element: <HackathonPage /> },
      { path: 'news/:slug', element: <EventPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
