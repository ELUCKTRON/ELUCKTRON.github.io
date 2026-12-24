import type { ReactNode } from 'react'
import StatusTag from '@/components/ui/StatusTag'
import type { Status } from '@/types/portfolio'

interface DetailHeaderProps {
  /** Line above the title: what kind of work this is, or the result it got. */
  kicker?: ReactNode
  title: string
  /** Small remark next to the title, e.g. "working name". */
  titleNote?: string
  lead: string
  status: Status
  /** Text next to the status when the tag alone could be misread. */
  statusText?: string
  /** Links or buttons under the lead. */
  children?: ReactNode
}

/** Centred opening of a detail page. */
export default function DetailHeader({
  kicker,
  title,
  titleNote,
  lead,
  status,
  statusText,
  children,
}: DetailHeaderProps) {
  return (
    <header className="mx-auto max-w-3xl text-center">
      {kicker && <p className="text-lg text-balance text-muted-foreground">{kicker}</p>}
      <h1 className="mt-3 text-4xl leading-tight text-balance sm:text-6xl">{title}</h1>
      {titleNote && <p className="mt-2 text-muted-foreground">({titleNote})</p>}
      <p className="mt-5 text-lg leading-relaxed text-balance text-foreground/85 sm:text-xl">
        {lead}
      </p>
      <p className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-pretty text-muted-foreground">
        <StatusTag status={status} />
        {statusText}
      </p>
      {children}
    </header>
  )
}
