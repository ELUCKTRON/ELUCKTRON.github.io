import { useCallback, useState } from 'react'
import SectionCard from '@/components/ui/SectionCard'
import { globeModes } from '@/data/globeData'
import { useEntryState } from '@/hooks/useEntryState'
import PageShell from '../PageShell'
import type { PageProps } from '../registry'
import CountryList from './CountryList'
import GlobeCanvas, { type Selection } from './GlobeCanvas'
import Legend from './Legend'
import ModeSwitch from './ModeSwitch'
import StoryList from './StoryList'

/** Globe page: one globe, several modes. Modes, statuses and countries come from content/globe.json. */
export default function GlobeContent({ page }: PageProps) {
  // Back and reload keep the mode.
  const [modeKey, changeMode] = useEntryState('globeMode', globeModes[0].key)
  const mode = globeModes.find(({ key }) => key === modeKey) ?? globeModes[0]
  const [selection, setSelection] = useState<Selection | null>(null)
  const [shownMode, setShownMode] = useState(mode)
  if (shownMode !== mode) {
    setShownMode(mode)
    setSelection(null)
  }

  const pickOnGlobe = useCallback((code: string | null) => {
    setSelection(code === null ? null : { code, fly: false })
  }, [])
  // A new object every time: choosing the same country again flies back to it.
  const pickInList = useCallback((code: string) => setSelection({ code, fly: true }), [])

  return (
    <PageShell page={page}>
      <SectionCard title={page.intro ?? page.title} titleId="globe-title" className="py-8 sm:py-12">
        <div className="flex flex-col items-center">
          <ModeSwitch modes={globeModes} value={mode.key} onChange={changeMode} />
          <p className="mt-4 text-center text-sm text-pretty text-muted-foreground">
            {mode.description}
          </p>
          <div className="globe-frame relative flex w-full flex-col items-center">
            <GlobeCanvas mode={mode} selection={selection} onPick={pickOnGlobe} />
            <Legend mode={mode} />
            <CountryList mode={mode} selected={selection?.code} onSelect={pickInList} />
            <StoryList stories={mode.stories} selected={selection?.code} onSelect={pickInList} />
          </div>
        </div>
      </SectionCard>
    </PageShell>
  )
}
