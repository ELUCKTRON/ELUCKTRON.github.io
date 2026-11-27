import SectionCard from '@/components/ui/SectionCard'
import NeuralNetwork from './NeuralNetwork'

export default function NetworkBlock() {
  return (
    <SectionCard
      eyebrow="02 / Path"
      title="How I got here"
      titleId="network-title"
      subtitle="Hover or tap a node to follow its connections."
    >
      <div className="mt-16">
        <NeuralNetwork />
      </div>
    </SectionCard>
  )
}
