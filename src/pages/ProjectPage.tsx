import { useParams } from 'react-router'
import { getProject } from '@/data/projectsData'
import DetailPlaceholder from './DetailPlaceholder'
import NotFoundPage from './NotFoundPage'

export default function ProjectPage() {
  const { slug = '' } = useParams()
  const project = getProject(slug)
  if (!project) return <NotFoundPage />

  return <DetailPlaceholder title={project.title} summary={project.oneLiner} backTo="projects" />
}
