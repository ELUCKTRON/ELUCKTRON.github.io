import { profile } from '@/data/profileData'
import ContactLinks from './ContactLinks'

const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {YEAR} {profile.fullName}
          <span aria-hidden="true" className="mx-2 text-border">
            /
          </span>
          <span className="font-mono text-xs">{profile.location}</span>
        </p>
        <ContactLinks />
      </div>
    </footer>
  )
}
