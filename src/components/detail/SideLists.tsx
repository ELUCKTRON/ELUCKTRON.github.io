import type { Hackathon } from '@/types/portfolio'
import { splitLeads } from '@/utils/lead'
import { BulletList, DetailPanel } from './DetailParts'

/** "Device: about €49." -> the name above, the number below. */
function Estimates({ items }: { items: string[] }) {
  const leads = splitLeads(items)
  if (!leads) return <BulletList items={items} />
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-6 text-center">
      {leads.map(({ lead, text }) => (
        <div key={lead}>
          <dt className="text-sm text-muted-foreground">{lead}</dt>
          <dd className="mt-1 text-balance">{text.replace(/\.$/, '')}</dd>
        </div>
      ))}
    </dl>
  )
}

/** What the team did, next to the parts of the concept or the numbers behind it. */
export default function SideLists({ hackathon }: { hackathon: Hackathon }) {
  return (
    <div className="mt-6 grid gap-6 empty:hidden md:grid-flow-col md:auto-cols-fr">
      {hackathon.teamWork.length > 0 && (
        <DetailPanel title="What the team did">
          <BulletList items={hackathon.teamWork} />
        </DetailPanel>
      )}
      {hackathon.conceptElements.length > 0 && (
        <DetailPanel title="Concept elements">
          <BulletList items={hackathon.conceptElements} />
        </DetailPanel>
      )}
      {hackathon.estimates.length > 0 && (
        <DetailPanel title="Business estimates">
          <Estimates items={hackathon.estimates} />
          {hackathon.estimatesNote && (
            <p className="mt-7 text-center text-sm text-muted-foreground">
              {hackathon.estimatesNote}
            </p>
          )}
        </DetailPanel>
      )}
    </div>
  )
}
