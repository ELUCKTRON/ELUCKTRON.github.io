import { Link as RouterLink } from 'react-router'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'
import { useSectionNavigation } from '@/hooks/useSectionNavigation'
import type { Link } from '@/types/portfolio'

type Variant = 'default' | 'outline' | 'ghost' | 'link'

interface ActionLinkProps {
  link: Link
  variant?: Variant
  className?: string
}

/** Renders a Link from userdata.md: scrolls to a section, routes, mails or opens a new tab. */
export default function ActionLink({ link, variant = 'link', className }: ActionLinkProps) {
  const goTo = useSectionNavigation()
  // cn() merges conflicting classes (e.g. base border-transparent vs variant border-border).
  const classes = cn(
    buttonVariants({ variant, size: 'lg' }),
    variant === 'link' &&
      'h-auto px-0 text-base text-foreground underline decoration-primary/60 underline-offset-[6px] hover:decoration-primary',
    variant !== 'link' && 'px-4 text-base',
    className,
  )

  switch (link.kind) {
    case 'section':
      return (
        <button type="button" className={classes} onClick={() => goTo(link.href)}>
          {link.label}
        </button>
      )
    case 'route':
      return (
        <RouterLink to={link.href} className={classes}>
          {link.label}
        </RouterLink>
      )
    case 'email':
      return (
        <a href={link.href} className={classes}>
          {link.label}
        </a>
      )
    case 'external':
      return (
        <a href={link.href} target="_blank" rel="noreferrer" className={classes}>
          {link.label}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )
  }
}
