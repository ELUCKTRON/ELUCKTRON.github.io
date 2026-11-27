/** Renders `backtick` spans from userdata.md as inline code; everything else stays plain text. */
export default function InlineText({ text }: { text: string }) {
  const parts = text.split('`')
  // An unmatched backtick leaves the text as written.
  if (parts.length % 2 === 0) return <>{text}</>
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <code
            key={index}
            className="rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.85em] text-foreground"
          >
            {part}
          </code>
        ) : (
          part
        ),
      )}
    </>
  )
}
