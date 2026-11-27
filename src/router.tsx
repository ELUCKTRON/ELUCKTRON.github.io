import { createHashRouter } from 'react-router'
import Layout from '@/components/layout/Layout'
import HackathonPage from '@/pages/HackathonPage'
import HomePage from '@/pages/HomePage'
import NotFoundPage from '@/pages/NotFoundPage'
import ProjectPage from '@/pages/ProjectPage'

// Hash routing: GitHub Pages cannot rewrite unknown paths, so deep links live after "#".
export const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'projects/:slug', element: <ProjectPage /> },
      { path: 'hackathons/:slug', element: <HackathonPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
