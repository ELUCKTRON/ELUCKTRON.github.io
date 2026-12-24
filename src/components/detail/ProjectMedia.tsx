import { useState, type SyntheticEvent } from 'react'
import AssetImage from '@/components/ui/AssetImage'
import ScanCover from '@/components/ui/scan/ScanCover'
import VideoPlayer from '@/components/ui/VideoPlayer'
import { cn } from '@/lib/utils'
import type { Project } from '@/types/portfolio'
import CloudViewer from './cloud/CloudViewer'

/** 3D scenes, or the video behind its thumbnail, or the image, or a drawn cover. */
export default function ProjectMedia({ project }: { project: Project }) {
  const [videoFailed, setVideoFailed] = useState(false)
  const fallback = (
    <ScanCover
      seed={project.slug}
      title={project.languages.join(', ')}
      // Under a play button the words would be covered.
      labels={
        project.video ? [] : project.stack.filter((item) => !project.languages.includes(item))
      }
    />
  )
  const image = (
    <AssetImage
      src={project.image}
      alt={project.imageAlt ?? project.title}
      className="mt-10 rounded-2xl"
      ratio={project.imageRatio}
      fallback={fallback}
    />
  )
  if (project.clouds.length > 0) return <CloudViewer scenes={project.clouds} />
  if (project.video && !videoFailed) {
    // Media errors do not bubble, but they can be caught on the way down.
    const onError = (event: SyntheticEvent) => {
      if (event.target instanceof HTMLVideoElement) setVideoFailed(true)
    }
    // The play button is gone once the video runs: keep the keyboard on the video's own controls.
    const onPlay = (event: SyntheticEvent) => {
      if (document.activeElement === document.body && event.target instanceof HTMLVideoElement) {
        event.target.focus({ preventScroll: true })
      }
    }
    return (
      <div onErrorCapture={onError} onPlayCapture={onPlay}>
        <VideoPlayer
          src={project.video}
          poster={project.videoPoster ?? project.image}
          title={project.title}
          // The player takes the shape of the cover, so the thumbnail is never cut.
          className={cn('mt-10', !project.imageRatio && 'aspect-[16/10]')}
          fallback={fallback}
        />
      </div>
    )
  }
  return (
    <>
      {image}
      {videoFailed && (
        <p role="status" className="mt-3 text-center text-sm text-muted-foreground">
          The video did not load. Reload the page to try again.
        </p>
      )}
    </>
  )
}
