import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** Both faces share one cell, so the button keeps its width when the label changes. */
const cell = 'col-start-1 row-start-1 flex items-center justify-center gap-1.5'

/** Copies the address, for visitors whose browser has no mail program set up. Green with a tick once it worked. */
export default function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
    } catch {
      // Clipboard blocked: the address is still on screen to select.
    }
  }

  return (
    <Button
      variant="outline"
      onClick={copy}
      className={cn(
        'h-12 rounded-full px-6 text-base',
        copied &&
          'border-success/60 bg-success/12 text-success hover:bg-success/12 hover:text-success dark:border-success/60 dark:bg-success/15 dark:hover:bg-success/15',
      )}
    >
      <span aria-live="polite" className="grid">
        <span className={cn(cell, copied && 'invisible')}>
          <Copy aria-hidden="true" />
          Copy address
        </span>
        <span className={cn(cell, !copied && 'invisible')}>
          {copied && (
            <Check
              aria-hidden="true"
              strokeWidth={3}
              className="motion-safe:animate-in motion-safe:duration-300 motion-safe:zoom-in-0"
            />
          )}
          Copied
        </span>
      </span>
    </Button>
  )
}
