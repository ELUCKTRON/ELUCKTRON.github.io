import { AtSign, Code, Mail } from 'lucide-react'
import type { ComponentType, SVGProps } from 'react'
import { cn } from '@/lib/utils'
import { profile } from '@/data/profileData'
import { GitHubIcon, LinkedInIcon } from '@/components/ui/brandIcons'

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

const ICONS: Record<string, IconComponent> = {
  GitHub: GitHubIcon,
  LinkedIn: LinkedInIcon,
  Email: Mail,
}

export default function ContactLinks({ className }: { className?: string }) {
  return (
    <ul className={cn('flex flex-wrap items-center gap-1', className)}>
      {profile.links.map((link) => {
        const Icon = ICONS[link.label] ?? (link.kind === 'email' ? AtSign : Code)
        const external = link.kind === 'external'
        return (
          <li key={link.href}>
            <a
              href={link.href}
              {...(external && { target: '_blank', rel: 'noreferrer' })}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <Icon aria-hidden="true" className="size-4" />
              <span>{link.label}</span>
              {external && <span className="sr-only"> (opens in a new tab)</span>}
            </a>
          </li>
        )
      })}
    </ul>
  )
}
