import { profile } from '@/data/profileData'

export default function App() {
  return (
    <main className="grid min-h-dvh place-items-center">
      <div className="text-center">
        <h1 className="text-2xl font-semibold">{profile.name}</h1>
        <p className="font-mono text-sm text-muted-foreground">{profile.headline}</p>
      </div>
    </main>
  )
}
