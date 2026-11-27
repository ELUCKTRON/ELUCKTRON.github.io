import type { SectionProps } from './registry'
import SectionShell from './SectionShell'

/** Fallback for a section key with no component yet: the page still renders. */
export default function PlaceholderSection({ section, number }: SectionProps) {
  return (
    <SectionShell section={section} number={number}>
      <div className="rounded-lg border border-dashed border-border p-8 font-mono text-sm text-muted-foreground">
        {section.key}: section not built yet
      </div>
    </SectionShell>
  )
}
