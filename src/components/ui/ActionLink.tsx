import { ArrowDown, ExternalLink, Mail } from 'lucide-react'
import type { ComponentType, SVGProps } from 'react'
import { Link as RouterLink } from 'react-router'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'
import { GitHubIcon, LinkedInIcon } from '@/components/ui/brandIcons'
import { useSectionNavigation } from '@/hooks/useSectionNavigation'
import type { Link } from '@/types/portfolio'

type Variant = 'default' | 'outline' | 'ghost' | 'secondary'
type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

const BRAND_ICONS: Record<string, IconComponent> = { GitHub: GitHubIcon, LinkedIn: LinkedInIcon }
const KIND_ICONS: Record<Link['kind'], IconComponent | undefined> = {
  section: ArrowDown,
  email: Mail,
  external: ExternalLink,
  route: undefined,
}

function renderIcon(link: Link) {
  const LinkIcon = BRAND_ICONS[link.label] ?? KIND_ICONS[link.kind]
  return LinkIcon ? (
    <LinkIcon aria-hidden="true" data-icon="inline-start" className="size-4" />
  ) : null
}

interface ActionLinkProps {
  link: Link
  variant?: Variant
}

/** Renders a Link from userdata.md as a button: scrolls, routes, mails or opens a new tab. */
export default function ActionLink({ link, variant = 'outline' }: ActionLinkProps) {
  const goTo = useSectionNavigation()
  // cn() merges conflicting classes (e.g. base border-transparent vs variant border-border).
  const className = cn(buttonVariants({ variant, size: 'lg', className: 'px-3.5' }))
  const content = (
    <>
      {renderIcon(link)}
      {link.label}
    </>
  )

  switch (link.kind) {
    case 'section':
      return (
        <button type="button" className={className} onClick={() => goTo(link.href)}>
          {content}
        </button>
      )
    case 'route':
      return (
        <RouterLink to={link.href} className={className}>
          {content}
        </RouterLink>
      )
    case 'email':
      return (
        <a href={link.href} className={className}>
          {content}
        </a>
      )
    case 'external':
      return (
        <a href={link.href} target="_blank" rel="noreferrer" className={className}>
          {content}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )
  }
}
