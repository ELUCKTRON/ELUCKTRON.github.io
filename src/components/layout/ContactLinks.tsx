import { AtSign, Code, FileText, Mail } from 'lucide-react'
import type { ComponentType, SVGProps } from 'react'
import { cn } from '@/lib/utils'
import { profile } from '@/data/profileData'
import { GitHubIcon, LinkedInIcon } from '@/components/ui/brandIcons'
import { assetUrl } from '@/utils/assets'

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

const ICONS: Record<string, IconComponent> = {
  GitHub: GitHubIcon,
  LinkedIn: LinkedInIcon,
  Email: Mail,
}

const itemClass =
  'inline-flex items-center gap-1 rounded-md px-1.5 py-1.5 text-foreground underline-offset-4 transition-colors hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'

/**
 * CV, GitHub, LinkedIn, Email. The CV item appears only when the build found the PDF
 * (profile.cv is dropped from builds while public/assets/cv/... is missing).
 */
export default function ContactLinks({ className }: { className?: string }) {
  return (
    <ul className={cn('flex flex-wrap items-center gap-1', className)}>
      {profile.cv && (
        <li>
          <a href={assetUrl(profile.cv)} download className={itemClass}>
            <FileText aria-hidden="true" className="size-4 text-highlight" />
            <span>CV</span>
            <span className="sr-only"> (PDF download)</span>
          </a>
        </li>
      )}
      {profile.links.map((link) => {
        const Icon = ICONS[link.label] ?? (link.kind === 'email' ? AtSign : Code)
        const external = link.kind === 'external'
        return (
          <li key={link.href}>
            <a
              href={link.href}
              {...(external && { target: '_blank', rel: 'noreferrer' })}
              className={itemClass}
            >
              <Icon aria-hidden="true" className="size-4 text-highlight" />
              <span>{link.label}</span>
              {external && <span className="sr-only"> (opens in a new tab)</span>}
            </a>
          </li>
        )
      })}
    </ul>
  )
}
