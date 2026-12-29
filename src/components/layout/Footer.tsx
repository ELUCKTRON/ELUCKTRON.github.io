import { profile } from '@/data/profileData'
import ContactLinks from './ContactLinks'

const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="mt-10 px-5 pt-8 pb-10">
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 border-t border-border pt-8 text-center text-sm text-muted-foreground">
        <ContactLinks className="justify-center" />
        <p className="text-pretty">
          © {YEAR} {profile.fullName}, {profile.location}
        </p>
        {profile.privacy && (
          <p className="text-xs leading-relaxed text-balance">{profile.privacy}</p>
        )}
      </div>
    </footer>
  )
}
