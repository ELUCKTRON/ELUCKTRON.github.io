import { Mail } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import SectionCard from '@/components/ui/SectionCard'
import { profile } from '@/data/profileData'
import { references } from '@/data/referencesData'
import { cn } from '@/lib/utils'
import PageShell from '../PageShell'
import type { PageProps } from '../registry'
import LetterCard from './LetterCard'

const REQUEST = `mailto:${profile.email}?subject=${encodeURIComponent('Recommendation letters')}`

/** What people who worked with me wrote: one wide letter, the others in pairs below it. */
export default function ReferencesContent({ page }: PageProps) {
  return (
    <PageShell page={page}>
      <SectionCard title={page.intro ?? page.title} subtitle={page.hint}>
        <div className="@container/letters">
          <ul className="grid grid-cols-1 gap-5 wrap-anywhere @min-[42rem]/letters:grid-cols-2 @min-[42rem]/letters:gap-6">
            {references.map((reference, index) => (
              <LetterCard key={reference.title} reference={reference} lead={index === 0} />
            ))}
          </ul>
        </div>
        <p className="mt-12 text-center">
          <a
            href={REQUEST}
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'h-auto min-h-11 max-w-full shrink rounded-full px-6 py-2 text-base whitespace-normal',
            )}
          >
            <Mail aria-hidden="true" />
            Ask for the signed letters
          </a>
        </p>
      </SectionCard>
    </PageShell>
  )
}
