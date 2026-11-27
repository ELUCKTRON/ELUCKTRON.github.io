import SectionCard from '@/components/ui/SectionCard'
import ContactLinks from '@/components/layout/ContactLinks'
import { profile } from '@/data/profileData'

export default function WorkWithMe() {
  return (
    <SectionCard title="Work with me" titleId="work-title" className="text-center">
      <div className="mx-auto max-w-3xl space-y-4 text-lg text-pretty text-muted-foreground">
        {profile.contact.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <a
        href={`mailto:${profile.email}`}
        className="mt-8 inline-block font-heading text-2xl break-all underline decoration-primary/50 underline-offset-8 hover:decoration-primary sm:text-4xl"
      >
        {profile.email}
      </a>
      <ContactLinks className="mt-6 justify-center text-muted-foreground" />
    </SectionCard>
  )
}
