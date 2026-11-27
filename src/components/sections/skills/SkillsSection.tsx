import Tag from '@/components/ui/Tag'
import { skillGroups, studyingGroups } from '@/data/skillsData'
import type { SectionProps } from '../registry'
import SectionShell from '../SectionShell'

export default function SkillsSection({ section }: SectionProps) {
  return (
    <SectionShell section={section}>
      <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((group) => (
          <div key={group.title}>
            <dt className="text-sm font-medium">
              {group.title}
              {group.note && (
                <span className="ml-2 font-normal text-muted-foreground">({group.note})</span>
              )}
            </dt>
            <dd className="mt-3 flex flex-wrap gap-1.5">
              {group.tags.map((tag) => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </dd>
          </div>
        ))}
      </dl>

      {studyingGroups.map((group) => (
        <div key={group.title} className="mt-14 border-t border-dashed border-border pt-8">
          <h3 className="font-sans text-sm font-medium">
            {group.title}
            {group.note && (
              <span className="ml-2 font-normal text-muted-foreground">({group.note})</span>
            )}
          </h3>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {group.tags.map((tag) => (
              <li key={tag}>
                <Tag className="border-dashed">{tag}</Tag>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </SectionShell>
  )
}
