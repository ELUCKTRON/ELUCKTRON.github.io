/** Side by side where they fit. */
export default function CvAwards({ titles }: { titles: string[] }) {
  return (
    <ul className="cv-row">
      {titles.map((title) => (
        <li key={title}>{title}</li>
      ))}
    </ul>
  )
}
