import type { MouseEvent } from 'react'
import { useNavigate } from 'react-router'
import { siteUrl } from '@/data/cvData'
import { linkText } from '@/lib/models/cvResolver'

/**
 * A link that still reads as an address on paper. Links to this site keep the full address for the
 * PDF, but a click stays here: the full address would leave a preview for the published site.
 */
export default function CvLink({ href, text = linkText(href) }: { href: string; text?: string }) {
  const navigate = useNavigate()
  const own = href.startsWith(siteUrl)
  const external = !own && href.startsWith('http')

  const stay = (event: MouseEvent) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    navigate(href.slice(siteUrl.length).replace(/^\/?#?/, '') || '/')
  }

  return (
    <a
      href={href}
      onClick={own ? stay : undefined}
      {...(external && { target: '_blank', rel: 'noreferrer' })}
    >
      {text}
    </a>
  )
}
