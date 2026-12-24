import { useRef } from 'react'
import HeroScan from './HeroScan'
import HeroText from './HeroText'
import PhotoCard from './PhotoCard'

/** First screen: who I am, inside a live LiDAR scan that RANSAC takes apart into shapes. */
export default function Hero() {
  const host = useRef<HTMLElement>(null)
  const text = useRef<HTMLDivElement>(null)
  const photo = useRef<HTMLDivElement>(null)

  return (
    <section ref={host} aria-labelledby="home-title" className="relative overflow-clip">
      <HeroScan host={host} text={text} photo={photo} />
      {/* The bottom padding keeps room for the floor's label and the scan controls. */}
      <div className="relative z-10 flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center gap-9 px-5 pt-8 pb-60 text-center sm:pt-6 sm:pb-56 lg:pb-32">
        <HeroText ref={text} />
        <PhotoCard ref={photo} />
      </div>
    </section>
  )
}
