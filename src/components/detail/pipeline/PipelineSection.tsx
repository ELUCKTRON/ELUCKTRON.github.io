import PipelineDiagram from './PipelineDiagram'
import type { PipelineStep } from './pipelineLayout'

interface PipelineSectionProps {
  /** What the diagram is about, e.g. "FridgeMate". */
  name: string
  steps: PipelineStep[]
  note?: string
  /** False for a design or a concept, so the heading does not promise a working thing. */
  built?: boolean
}

/** "How it works" as a heading and a diagram; nothing without steps. */
export default function PipelineSection({ name, steps, note, built = true }: PipelineSectionProps) {
  if (steps.length === 0) return null
  const works = built ? 'works' : 'would work'
  return (
    <section aria-labelledby="pipeline-title" className="mt-14">
      <h2 id="pipeline-title" className="text-center text-2xl">
        How it {works}
      </h2>
      <div className="mt-6">
        <PipelineDiagram steps={steps} title={`How ${name} ${works}, step by step`} note={note} />
      </div>
    </section>
  )
}
