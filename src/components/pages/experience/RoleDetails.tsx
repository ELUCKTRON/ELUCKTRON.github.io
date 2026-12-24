import { memo } from 'react'
import { BulletList } from '@/components/detail/DetailParts'
import ActionLink from '@/components/ui/ActionLink'
import Tag from '@/components/ui/Tag'
import type { GraphRole } from '@/data/experienceData'

/** What an opened commit shows: the facts, the technology and where to see the work. */
const RoleDetails = memo(function RoleDetails({ role }: { role: GraphRole }) {
  return (
    <div className="glass-panel space-y-5 rounded-xl p-5 text-left">
      {role.highlights.length > 0 && (
        <div className="text-sm leading-relaxed">
          <BulletList items={role.highlights} />
        </div>
      )}
      {role.stack.length > 0 && (
        <ul aria-label="Technology" className="flex flex-wrap gap-1.5">
          {role.stack.map((item) => (
            <li key={item}>
              <Tag className="px-2.5 py-0.5 text-xs">{item}</Tag>
            </li>
          ))}
        </ul>
      )}
      {role.links.length > 0 && (
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {role.links.map((link) => (
            <ActionLink
              key={link.href}
              link={link}
              className="min-h-7 min-w-0 shrink text-sm whitespace-normal pointer-coarse:min-h-11"
            />
          ))}
        </div>
      )}
    </div>
  )
})

export default RoleDetails
