import AssetImage from '@/components/ui/AssetImage'
import ScanCover from '@/components/ui/scan/ScanCover'
import type { Hackathon } from '@/types/portfolio'
import PipelineSection from './pipeline/PipelineSection'

/** The diagram when the work has one, otherwise the image or a drawn cover with the real parts. */
export default function HackathonVisual({ hackathon }: { hackathon: Hackathon }) {
  if (hackathon.pipeline.length > 0) {
    return (
      <PipelineSection
        name={hackathon.project}
        steps={hackathon.pipeline}
        note={hackathon.pipelineNote}
        built={hackathon.status === 'built'}
      />
    )
  }
  return (
    <AssetImage
      src={hackathon.image}
      alt={hackathon.imageAlt ?? hackathon.project}
      aspect="aspect-[4/3] sm:aspect-[2/1]"
      className="mt-10 rounded-2xl"
      fallback={
        <ScanCover
          seed={hackathon.slug}
          title={hackathon.project}
          labels={hackathon.conceptElements.map((item) => item.replace(/\.$/, ''))}
        />
      }
    />
  )
}
