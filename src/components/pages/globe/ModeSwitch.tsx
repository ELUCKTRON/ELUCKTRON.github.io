import { memo } from 'react'
import type { GlobeModeView } from '@/lib/globe/summary'

interface ModeSwitchProps {
  modes: readonly Pick<GlobeModeView, 'key' | 'label'>[]
  value: string
  onChange: (key: string) => void
}

/** Native radio buttons in a glass pill; a green marker, like the lit countries, slides to the chosen mode. */
function ModeSwitch({ modes, value, onChange }: ModeSwitchProps) {
  const active = modes.findIndex(({ key }) => key === value)
  return (
    <fieldset className="glass-panel max-w-full rounded-full p-1">
      <legend className="sr-only">What the globe shows</legend>
      <div
        className="relative grid"
        style={{ gridTemplateColumns: `repeat(${modes.length}, minmax(0, 1fr))` }}
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 rounded-full bg-linear-to-b from-emerald-300 to-emerald-400 shadow-[0_0_24px_-4px_var(--color-emerald-400),inset_0_1px_0_rgb(255_255_255/0.6)] transition-transform duration-500 ease-out motion-reduce:transition-none"
          style={{ width: `${100 / modes.length}%`, transform: `translateX(${active * 100}%)` }}
        />
        {modes.map(({ key, label }) => (
          <label
            key={key}
            className="relative cursor-pointer rounded-full px-5 py-2.5 text-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground has-checked:font-semibold has-checked:text-emerald-950 has-focus-visible:ring-3 has-focus-visible:ring-ring sm:px-7"
          >
            <input
              type="radio"
              name="globe-mode"
              value={key}
              checked={key === value}
              onChange={() => onChange(key)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default memo(ModeSwitch)
