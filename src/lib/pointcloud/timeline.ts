/** Seconds each part of the show takes. */
export const TIMING = {
  arrive: 1,
  sweepStart: 0.45,
  sweep: 1.9,
  fitStart: 2.2,
  /** Per shape: guesses flicker by, then the best one locks on. */
  search: 0.62,
  lock: 0.4,
  /** A label's number climbs to its value from the moment its shape locks on. */
  count: 0.8,
  /** Guesses shown per shape. */
  guesses: 7,
  /** After the show, a faint sweep keeps passing this often. */
  pulse: 7,
}

export interface Moment {
  /** 0..1 progress of the points drifting in, and of the first sweep. */
  arrive: number
  sweep: number
  /** The search running now: which shape, and which of its shown guesses. */
  search: { shape: number; guess: number } | null
  /** 0..1 per shape: how far it has locked on. */
  locks: number[]
  /** 0..1 per shape: how far the number in its label has climbed. */
  counts: number[]
  done: boolean
  /** 0..1 position of the quiet sweep once the show is over, else null. */
  pulse: number | null
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const easeOut = (value: number) => 1 - (1 - value) ** 3

export function showLength(shapes: number) {
  return TIMING.fitStart + shapes * (TIMING.search + TIMING.lock)
}

/** When nothing moves any more: the last number has climbed too. The still picture is drawn here. */
export function settledAt(shapes: number) {
  return showLength(shapes) - TIMING.lock + Math.max(TIMING.lock, TIMING.count)
}

/** What the show looks like `time` seconds in. Pure, so any moment can be drawn directly. */
export function momentAt(time: number, shapes: number): Moment {
  const perShape = TIMING.search + TIMING.lock
  const fitting = time - TIMING.fitStart
  const shape = Math.floor(fitting / perShape)
  const within = fitting - shape * perShape
  const end = showLength(shapes)
  const since = (i: number) => fitting - i * perShape - TIMING.search
  return {
    arrive: easeOut(clamp01(time / TIMING.arrive)),
    sweep: clamp01((time - TIMING.sweepStart) / TIMING.sweep),
    search:
      fitting >= 0 && shape < shapes && within < TIMING.search
        ? { shape, guess: Math.floor((within / TIMING.search) * TIMING.guesses) }
        : null,
    locks: Array.from({ length: shapes }, (_, i) => easeOut(clamp01(since(i) / TIMING.lock))),
    counts: Array.from({ length: shapes }, (_, i) => easeOut(clamp01(since(i) / TIMING.count))),
    done: time >= end,
    pulse: time > end + 1 ? ((time - end - 1) % TIMING.pulse) / TIMING.pulse : null,
  }
}

/** Evenly spread picks from a list of guesses, always ending on the winning one. */
export function pickGuesses(total: number, best: number, shown = TIMING.guesses): number[] {
  return Array.from({ length: shown }, (_, i) =>
    i === shown - 1 ? best : Math.floor((i / shown) * total),
  )
}
