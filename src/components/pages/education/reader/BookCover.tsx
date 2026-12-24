interface BookCoverProps {
  title: string
  shelfTitle: string
  color: string
}

/** Front of the closed book: used by the flying copy and by the reader, so they match exactly. */
export default function BookCover({ title, shelfTitle, color }: BookCoverProps) {
  return (
    <div
      className="flex size-full flex-col items-center justify-center overflow-hidden rounded-r-md rounded-l-sm px-10 text-center text-white shadow-2xl"
      style={{
        background: `linear-gradient(90deg, oklch(0 0 0 / 0.35), transparent 5%, oklch(1 0 0 / 0.09) 6.5%, transparent 14%), linear-gradient(150deg, oklch(1 0 0 / 0.08), transparent 45%, oklch(0 0 0 / 0.2)), ${color}`,
      }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-5 right-5 left-9 rounded-sm border border-[oklch(0.86_0.09_88/0.65)]"
      />
      <p className="font-heading text-3xl leading-tight font-semibold text-balance wrap-anywhere">
        {title}
      </p>
      <span aria-hidden="true" className="mt-5 h-px w-12 bg-[oklch(0.86_0.09_88)]" />
      <p className="mt-5 text-sm text-balance">{shelfTitle}</p>
    </div>
  )
}
