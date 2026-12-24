import { Minus, Pause, Play, Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { GlobeEngine } from '@/lib/globe/GlobeEngine'

const STEP = 1.35

interface GlobeControlsProps {
  engine: GlobeEngine
  /** Nothing moves by itself, so there is nothing to pause. */
  still: boolean
}

/** Zoom and pause buttons, and how to use the globe directly. */
export default function GlobeControls({ engine, still }: GlobeControlsProps) {
  const [playing, setPlaying] = useState(true)
  const togglePlaying = () => {
    engine.setPlaying(!playing)
    setPlaying(!playing)
  }
  return (
    <div className="flex flex-col items-center gap-2.5">
      <div role="group" aria-label="Globe controls" className="glass-panel flex rounded-full p-1">
        <ControlButton label="Zoom out" onClick={() => engine.zoom(STEP)} icon={Minus} />
        {!still && (
          <ControlButton
            label={playing ? 'Pause motion' : 'Resume motion'}
            onClick={togglePlaying}
            icon={playing ? Pause : Play}
          />
        )}
        <ControlButton label="Zoom in" onClick={() => engine.zoom(1 / STEP)} icon={Plus} />
      </div>
      <p className="text-center text-xs text-muted-foreground">
        <span className="pointer-coarse:hidden">
          Flick it to spin, click to catch it. Scroll on it to zoom.
        </span>
        <span className="hidden pointer-coarse:inline">
          Swipe sideways to spin, tap to catch it. Pinch to zoom.
        </span>
      </p>
    </div>
  )
}

interface ControlButtonProps {
  label: string
  onClick: () => void
  icon: typeof Plus
}

function ControlButton({ label, onClick, icon: Icon }: ControlButtonProps) {
  return (
    <Button
      variant="ghost"
      size="icon-lg"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="size-10 rounded-full"
    >
      <Icon aria-hidden="true" />
    </Button>
  )
}
