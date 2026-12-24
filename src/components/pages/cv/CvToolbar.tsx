import { Download, Printer } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button, buttonVariants } from '@/components/ui/button'
import { cvFile } from '@/data/cvData'
import { assetUrl } from '@/utils/assets'
import type { Cv } from '@/lib/models/cvResolver'

export default function CvToolbar({ cv }: { cv: Cv }) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-center gap-3">
      <a
        href={assetUrl(cvFile(cv.slug))}
        download
        className={cn(buttonVariants({ size: 'lg' }), 'h-11 px-4')}
      >
        <Download aria-hidden="true" />
        Download PDF
      </a>
      <Button variant="outline" size="lg" className="h-11 px-4" onClick={() => window.print()}>
        <Printer aria-hidden="true" />
        Print
      </Button>
      {cv.draft && (
        <span className="rounded-full border border-highlight/60 px-3 py-1 text-xs text-highlight">
          Work in progress
        </span>
      )}
    </div>
  )
}
