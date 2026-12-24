import { BRASS } from './wood'

const SCREW = 'size-1 rounded-full bg-[oklch(0.45_0.07_70)] shadow-[inset_0_1px_1px_rgb(0_0_0/0.5)]'

/** Engraved brass plate on the top edge of a case. */
export default function Plate({ text }: { text: string }) {
  return (
    <p
      aria-hidden="true"
      className="absolute -top-3.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2.5 rounded-sm px-2.5 py-1 font-mono text-[11px] whitespace-nowrap text-[oklch(0.25_0.04_60)] shadow-[0_3px_8px_rgb(0_0_0/0.45),inset_0_1px_0_rgb(255_255_255/0.6)]"
      style={{ background: BRASS }}
    >
      <span className={SCREW} />
      {text}
      <span className={SCREW} />
    </p>
  )
}
