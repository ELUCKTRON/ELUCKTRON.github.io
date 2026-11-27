import ContactLinks from '@/components/layout/ContactLinks'
import { profile } from '@/data/profileData'

export default function WorkWithMe() {
  return (
    <section
      aria-labelledby="work-title"
      className="mt-24 rounded-md border border-border bg-card/40 p-8 text-center sm:p-10"
    >
      <h2 id="work-title" className="text-3xl">
        Work with me
      </h2>
      <div className="mx-auto mt-5 max-w-3xl space-y-4 text-lg text-pretty text-muted-foreground">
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
    </section>
  )
}
