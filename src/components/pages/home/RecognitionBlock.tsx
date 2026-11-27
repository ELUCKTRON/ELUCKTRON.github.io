import { Link } from 'react-router'
import { awards, footnotes, notes } from '@/data/recognitionData'

export default function RecognitionBlock() {
  return (
    <section aria-labelledby="recognition-title" className="mt-24">
      <h2 id="recognition-title" className="text-center text-3xl">
        Recognition
      </h2>
      <ul className="mt-8 divide-y divide-border border-y border-border">
        {awards.map((award) => (
          <li
            key={award.title}
            className="grid gap-2 py-6 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10"
          >
            <p className="font-mono text-xs leading-7 text-muted-foreground">
              {[award.date, award.place].filter(Boolean).join(' / ')}
            </p>
            <div>
              <h3 className="text-xl text-balance">
                {award.hackathon ? (
                  <Link
                    to={`/hackathons/${award.hackathon}`}
                    className="underline decoration-primary/40 underline-offset-[6px] hover:decoration-primary"
                  >
                    {award.title}
                  </Link>
                ) : (
                  award.title
                )}
              </h3>
              {award.summary && (
                <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{award.summary}</p>
              )}
            </div>
          </li>
        ))}
      </ul>

      {notes.map((note) => (
        <p key={note.title} className="mt-8 max-w-2xl text-pretty text-muted-foreground">
          <span className="font-medium text-foreground">{note.title}: </span>
          {note.summary}
        </p>
      ))}
      {footnotes.map((note) => (
        <p key={note.title} className="mt-3 text-sm text-muted-foreground/80">
          {note.title}: {note.summary}
        </p>
      ))}
    </section>
  )
}
