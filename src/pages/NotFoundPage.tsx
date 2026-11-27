import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="font-mono text-xs text-primary">404</p>
      <h1 className="mt-2 text-2xl font-semibold">There is no page at this address.</h1>
      <Link to="/" className={cn(buttonVariants(), 'mt-6')}>
        Back to the home page
      </Link>
    </div>
  )
}
