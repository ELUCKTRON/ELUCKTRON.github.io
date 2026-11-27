import ContactLinks from '@/components/layout/ContactLinks'
import { profile } from '@/data/profileData'
import type { SectionProps } from '../registry'
import SectionShell from '../SectionShell'

export default function ContactSection({ section }: SectionProps) {
  return (
    <SectionShell section={section}>
      <div className="max-w-3xl">
        {profile.contact.map((paragraph) => (
          <p
            key={paragraph}
            className="font-heading text-2xl leading-relaxed text-pretty sm:text-[1.75rem]"
          >
            {paragraph}
          </p>
        ))}
        <a
          href={`mailto:${profile.email}`}
          className="mt-10 inline-block font-heading text-3xl break-all underline decoration-primary/50 decoration-1 underline-offset-8 hover:decoration-primary sm:text-5xl"
        >
          {profile.email}
        </a>
        <ContactLinks className="mt-8 -ml-2 text-muted-foreground" />
      </div>
    </SectionShell>
  )
}
