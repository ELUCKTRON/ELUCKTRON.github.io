import SectionCard from '@/components/ui/SectionCard'
import NeuralNetwork from './NeuralNetwork'

export default function NetworkBlock() {
  return (
    <SectionCard title="How I got here" titleId="network-title">
      <p className="mx-auto -mt-4 max-w-2xl text-center text-pretty text-muted-foreground">
        Hover or tap a node to follow its connections.
      </p>
      <div className="mt-16">
        <NeuralNetwork />
      </div>
    </SectionCard>
  )
}
