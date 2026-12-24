import type { Hackathon } from '@/types/portfolio'
import { splitLead } from '@/utils/lead'
import FactStrip, { type Fact } from './FactStrip'

const lines = (items: string[]) =>
  items.map((item) => (
    <span key={item} className="block">
      {item}
    </span>
  ))

/** "Final pitch: 24 November 2026, Vienna" as a small name with the date below it. */
function Day({ text }: { text: string }) {
  const named = splitLead(text)
  return (
    <span className="block not-first:mt-2">
      {named && <span className="block text-sm text-muted-foreground">{named.lead}</span>}
      {named?.text ?? text}
    </span>
  )
}

/** When, who and by whom: the frame of the event. */
export default function HackathonFacts({ hackathon }: { hackathon: Hackathon }) {
  const { schedule, date, place, partners, organisers, team } = hackathon
  const facts: Fact[] = [
    [
      'When and where',
      schedule.length > 0
        ? schedule.map((day) => <Day key={day} text={day} />)
        : `${date}, ${place}`,
    ],
    ['Team', lines(team)],
    ['Organisers', lines(organisers)],
  ]
  if (partners.length > 0) facts.push(['Also involved', lines(partners)])
  return <FactStrip items={facts} />
}
