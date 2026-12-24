/** Text of content/cvs.json: `**words**` are bold, for the label at the start of a bullet. */
export default function CvText({ text }: { text: string }) {
  const parts = text.split('**')
  // An unmatched pair leaves the text as written.
  if (parts.length % 2 === 0) return text
  return parts.map((part, index) => (index % 2 === 1 ? <strong key={index}>{part}</strong> : part))
}
