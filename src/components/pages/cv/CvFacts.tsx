interface Fact {
  label: string
  value: string
}

/** Short label and value pairs, side by side where they fit. */
export default function CvFacts({ facts }: { facts: Fact[] }) {
  return (
    <ul className="cv-row">
      {facts.map(({ label, value }) => (
        <li key={label}>
          {label} <span className="cv-period">({value})</span>
        </li>
      ))}
    </ul>
  )
}
