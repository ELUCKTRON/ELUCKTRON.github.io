import { profile } from '@/data/profileData'
import PageShell from '../PageShell'
import type { PageProps } from '../registry'
import RecognitionBlock from './RecognitionBlock'

export default function AboutContent({ page }: PageProps) {
  const [lead, ...rest] = profile.about

  return (
    <PageShell page={page}>
      <div className="max-w-3xl">
        <p className="font-heading text-2xl leading-relaxed text-pretty sm:text-[1.75rem]">
          {lead}
        </p>
        <div className="mt-8 space-y-6 text-lg leading-relaxed text-pretty text-muted-foreground">
          {rest.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <div className="mt-12 rounded-md border border-border p-6">
          {profile.contact.map((paragraph) => (
            <p key={paragraph} className="text-pretty">
              {paragraph}
            </p>
          ))}
          <a
            href={`mailto:${profile.email}`}
            className="mt-4 inline-block underline decoration-primary/60 underline-offset-[6px] hover:decoration-primary"
          >
            {profile.email}
          </a>
        </div>
      </div>
      <RecognitionBlock />
    </PageShell>
  )
}
