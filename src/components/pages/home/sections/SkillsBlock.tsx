import type { ReactNode } from 'react'
import { leadSkills, otherSkills } from '@/data/linkedinData'
import { footnotes, notes } from '@/data/recognitionData'
import HomeSection from '../HomeSection'

/** One cell of the table: a small name, then what belongs to it. */
function Group({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="border-t border-border pt-3.5 md:max-lg:last:odd:col-span-2">
      <dt className="text-sm text-muted-foreground">{name}</dt>
      <dd className="mt-1.5">{children}</dd>
    </div>
  )
}

/** Longer names may break over two lines, shorter ones stay whole. */
const LONG = 28

/** Skills with commas between them. */
function SkillList({ items }: { items: string[] }) {
  return items.map((item, index) => (
    <span key={item}>
      <span className={item.length > LONG ? undefined : 'whitespace-nowrap'}>
        {item}
        {index < items.length - 1 && ','}
      </span>{' '}
    </span>
  ))
}

/** Every group in the same size: coursework says so in its name, and gets no more room for it. */
export default function SkillsBlock() {
  return (
    <HomeSection title="What I work with" id="skills-title" tone="quiet">
      <dl className="mt-8 grid gap-x-10 gap-y-7 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-12 lg:gap-y-9">
        {[leadSkills, ...otherSkills].map(({ group, note, items }) => (
          <Group key={group} name={[group, note].filter(Boolean).join(', ')}>
            <p className="text-lg leading-[1.6] font-medium">
              <SkillList items={items} />
            </p>
          </Group>
        ))}
        {[...notes, ...footnotes].map(({ title, summary }) => (
          <Group key={title} name={title}>
            <p className="leading-[1.7] text-pretty text-foreground/85">{summary}</p>
          </Group>
        ))}
      </dl>
    </HomeSection>
  )
}
