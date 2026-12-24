import { profile } from '@/data/profileData'
import HomeSection from '../HomeSection'

/** Splits off the first sentence. Decimals like 4.73 do not end one. */
function firstSentence(paragraph: string) {
  const end = paragraph.search(/[.!?]\s/)
  return end === -1 ? [paragraph, ''] : [paragraph.slice(0, end + 1), paragraph.slice(end + 1)]
}

/** The about text: the first paragraph as a statement, the others in pairs, each led by its point. */
export default function AboutBlock() {
  const [lead, ...rest] = profile.about

  return (
    <HomeSection title="About me" id="about" tone="quiet">
      <p className="mx-auto max-w-4xl text-center font-heading text-[1.7rem] leading-[1.2] font-medium tracking-tight text-balance sm:text-5xl">
        {lead}
      </p>
      <div className="mx-auto mt-10 grid max-w-5xl gap-x-10 gap-y-8 md:grid-cols-2 lg:mt-12 lg:gap-x-16">
        {rest.map((paragraph) => {
          const [first, others] = firstSentence(paragraph)
          return (
            <div key={paragraph} className="border-t border-border pt-4 leading-relaxed">
              <p className="font-heading text-lg leading-snug font-medium text-balance">{first}</p>
              <p className="mt-2 text-pretty text-muted-foreground">{others}</p>
            </div>
          )
        })}
      </div>
    </HomeSection>
  )
}
