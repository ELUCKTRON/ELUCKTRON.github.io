/**
 * Only one WebGL scene on a page animates at a time. A scene further down the page says when it is
 * in view; the hero listens and, once its own show is over, holds still for as long.
 */
type Listener = (busy: boolean) => void

let scenes = 0
const listeners = new Set<Listener>()

/** Claims the turn. Returns the function that gives it back. */
export function takeTurn() {
  let mine = true
  if (++scenes === 1) for (const listener of listeners) listener(true)
  return () => {
    if (!mine) return
    mine = false
    if (--scenes === 0) for (const listener of listeners) listener(false)
  }
}

/** Calls back now and on every change. Returns the clean-up. */
export function watchOtherScene(listener: Listener) {
  listeners.add(listener)
  if (scenes) listener(true)
  return () => {
    listeners.delete(listener)
  }
}
