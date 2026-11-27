import { profile } from '@/data/profileData'

/** The about text: first paragraph as a lead, the rest as body text. */
export default function AboutBlock() {
  const [lead, ...rest] = profile.about

  return (
    <section aria-labelledby="about-title" className="mt-24">
      <h2 id="about-title" className="text-center text-3xl">
        About me
      </h2>
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <p className="font-heading text-2xl leading-relaxed text-pretty">{lead}</p>
        <div className="space-y-6 text-lg leading-relaxed text-pretty text-muted-foreground">
          {rest.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  )
}
