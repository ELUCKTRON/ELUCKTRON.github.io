import type { CvSkillGroup } from '@/lib/content/sources/cv'

/** One line per group: its name, then the skills. */
export default function CvSkills({ groups }: { groups: CvSkillGroup[] }) {
  return groups.map(({ group, note, items }) => (
    <p key={group}>
      <strong>
        {group}
        {note && <span className="cv-context"> ({note})</span>}:
      </strong>{' '}
      {items.join(', ')}
    </p>
  ))
}
