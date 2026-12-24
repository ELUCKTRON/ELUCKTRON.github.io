import { useState } from 'react'
import { network } from '@/data/networkData'
import { NetworkSelection } from '@/lib/models/networkSelection'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import './network.css'
import PhoneNetwork from './PhoneNetwork'
import { SelectionContext } from './selection'
import WideNetwork from './WideNetwork'

/**
 * "How I got here" as a network that ends in a robot: what I did -> what I learned -> what a robot
 * needs -> the robot. Phones get their own drawing; data and selection are shared.
 */
export default function NeuralNetwork() {
  const phone = useMediaQuery('(max-width: 767px)')
  // One stable object for the component's life. It opens on the whole robot; on a phone on the
  // first need, because only one strand is open there.
  const [selection] = useState(
    () => new NetworkSelection(network, (phone ? network.needs[0] : network.goal)?.title ?? ''),
  )

  return (
    <SelectionContext value={selection}>
      {phone ? <PhoneNetwork /> : <WideNetwork />}
    </SelectionContext>
  )
}
