import { useParams } from 'react-router'
import { getHackathon } from '@/data/hackathonsData'
import DetailPlaceholder from './DetailPlaceholder'
import NotFoundPage from './NotFoundPage'

export default function HackathonPage() {
  const { slug = '' } = useParams()
  const hackathon = getHackathon(slug)
  if (!hackathon) return <NotFoundPage />

  return (
    <DetailPlaceholder
      title={`${hackathon.project}: ${hackathon.result}, ${hackathon.title}`}
      summary={hackathon.oneLiner}
      backTo="hackathons"
    />
  )
}
