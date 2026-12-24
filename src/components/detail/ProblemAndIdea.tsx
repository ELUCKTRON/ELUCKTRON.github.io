import type { Hackathon } from '@/types/portfolio'
import { DetailPanel, Paragraphs } from './DetailParts'

/** What is wrong and what the team proposed, side by side. */
export default function ProblemAndIdea({ hackathon }: { hackathon: Hackathon }) {
  if (hackathon.problem.length + hackathon.idea.length === 0) return null
  return (
    <div className="mt-10 grid gap-6 md:grid-flow-col md:auto-cols-fr">
      {hackathon.problem.length > 0 && (
        <DetailPanel title="The problem">
          <Paragraphs items={hackathon.problem} />
        </DetailPanel>
      )}
      {hackathon.idea.length > 0 && (
        <DetailPanel title="The idea">
          <Paragraphs items={hackathon.idea} />
        </DetailPanel>
      )}
    </div>
  )
}
