import { honours, wins } from '@/data/homeData'
import HomeSection from '../HomeSection'
import WinPiece from './WinPiece'

/** The places won, large and side by side; scholarship and offer in small type below. */
export default function RecognitionBlock() {
  if (wins.length + honours.length === 0) return null
  return (
    <HomeSection title="Recognition" id="recognition" tone="quiet">
      <ul className="grid divide-y divide-border md:grid-cols-2 md:grid-rows-[repeat(6,auto)] md:divide-x md:divide-y-0">
        {wins.map((win) => (
          <WinPiece key={win.hackathon.slug} win={win} />
        ))}
      </ul>
      {honours.length > 0 && (
        <ul className="mt-10 grid gap-y-7 border-t border-border pt-8 text-center text-sm md:grid-cols-2">
          {honours.map((award) => (
            <li key={award.title} className="mx-auto max-w-lg md:px-8">
              <h3 className="text-base text-balance">{award.title}</h3>
              <p className="mt-1.5 leading-relaxed text-balance text-muted-foreground">
                {award.summary}
                {award.date && <span className="ml-1.5 font-mono text-[11px]">{award.date}</span>}
              </p>
            </li>
          ))}
        </ul>
      )}
    </HomeSection>
  )
}
