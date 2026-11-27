import type { FallbackProps } from 'react-error-boundary'
import { Button } from '@/components/ui/button'

export default function ErrorFallback({ resetErrorBoundary }: FallbackProps) {
  return (
    <div role="alert" className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="font-mono text-xs text-primary">error</p>
      <h1 className="mt-2 text-2xl font-semibold">This part of the page failed to load.</h1>
      <p className="mt-3 text-muted-foreground">Try again, or reload the page.</p>
      <Button className="mt-6" onClick={resetErrorBoundary}>
        Try again
      </Button>
    </div>
  )
}
