import { profile } from '@/data/profileData'
import type { SectionProps } from '../registry'
import SectionShell from '../SectionShell'

export default function AboutSection({ section }: SectionProps) {
  const [lead, ...rest] = profile.about

  return (
    <SectionShell section={section}>
      <div className="max-w-3xl">
        <p className="font-heading text-2xl leading-relaxed text-pretty sm:text-[1.75rem]">
          {lead}
        </p>
        <div className="mt-8 space-y-6 text-lg leading-relaxed text-pretty text-muted-foreground">
          {rest.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </SectionShell>
  )
}
