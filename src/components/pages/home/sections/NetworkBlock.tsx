import { network } from '@/data/networkData'
import HomeSection from '../HomeSection'
import NeuralNetwork from '../network/NeuralNetwork'

export default function NetworkBlock({ hint }: { hint?: string }) {
  // Without the robot and its needs there is no story to draw.
  if (!network.goal || network.needs.length === 0) return null
  return (
    <HomeSection title="How I got here" id="network-title" subtitle={hint} className="max-w-7xl">
      <NeuralNetwork />
    </HomeSection>
  )
}
