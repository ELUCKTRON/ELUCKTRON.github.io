/// <reference lib="dom" />
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PointerControls, type PointerHandlers } from '../src/lib/globe/PointerControls.ts'

/** Just enough of an element: 400 pixels square, in the corner of the page. */
class Stage extends EventTarget {
  style = { touchAction: '' }
  getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 400 })
  setPointerCapture = () => {}
  contains = (node: unknown) => node === this
}

const outside = {}
let stage: Stage
let page: EventTarget
let controls: PointerControls
let handlers: { [Name in keyof PointerHandlers]: ReturnType<typeof vi.fn> }
let now = 0

function event(type: string, fields: object) {
  const made = new Event(type, { cancelable: true })
  const all = { timeStamp: now, target: stage, ...fields }
  for (const [name, value] of Object.entries(all)) Object.defineProperty(made, name, { value })
  return made
}

function pointer(type: string, x: number, y = 200, fields: object = {}) {
  const pressed = { button: 0, buttons: 1, pointerId: 1, pointerType: 'mouse' }
  stage.dispatchEvent(event(`pointer${type}`, { clientX: x, clientY: y, ...pressed, ...fields }))
}

/** The page hears a wheel event before the stage does, as in the browser. */
function wheel(fields: object, target: unknown = stage) {
  const base = { clientX: 200, clientY: 200, deltaX: 0, deltaY: 0, deltaMode: 0, target }
  const made = event('wheel', { ...base, ...fields })
  page.dispatchEvent(made)
  if (target === stage) stage.dispatchEvent(made)
  return made.defaultPrevented
}

beforeEach(() => {
  now = 1000
  page = new EventTarget()
  vi.stubGlobal('window', page)
  stage = new Stage()
  handlers = {
    onGrab: vi.fn(),
    onDrag: vi.fn(),
    onRelease: vi.fn(),
    onHover: vi.fn(),
    onLeave: vi.fn(),
    onTap: vi.fn(),
    onZoom: vi.fn(),
    takesWheel: vi.fn(() => true),
  }
  controls = new PointerControls(
    stage as unknown as HTMLElement,
    handlers as unknown as PointerHandlers,
  )
})
afterEach(() => {
  controls.dispose()
  vi.unstubAllGlobals()
})

describe('dragging the globe', () => {
  const dragTo = (x: number) => {
    pointer('down', 100)
    now += 16
    pointer('move', x)
  }

  it('grabs, turns and lets go with the time it rested, less one usual gap', () => {
    dragTo(140)
    now += 56
    pointer('up', 140)
    expect(handlers.onGrab).toHaveBeenCalledOnce()
    expect(handlers.onDrag).toHaveBeenCalledWith(40, 0, 0.016)
    expect(handlers.onRelease).toHaveBeenCalledWith(0.04)
    expect(handlers.onTap).not.toHaveBeenCalled()
  })

  it('takes a press that hardly moves as a tap', () => {
    dragTo(103)
    pointer('up', 103)
    expect(handlers.onTap).toHaveBeenCalledWith(103, 200, false)
    expect(handlers.onDrag).not.toHaveBeenCalled()
  })

  it('lets go when the button came up out of sight', () => {
    dragTo(140)
    pointer('move', 180, 200, { buttons: 0 })
    pointer('move', 220, 200, { buttons: 0 })
    expect(handlers.onDrag).toHaveBeenCalledOnce()
    expect(handlers.onRelease).toHaveBeenCalledWith(Infinity)
    expect(handlers.onHover).toHaveBeenCalledWith(220, 200)
  })

  it('ignores other buttons', () => {
    pointer('down', 100, 200, { button: 2, buttons: 2 })
    expect(handlers.onGrab).not.toHaveBeenCalled()
  })

  it('hears nothing more once disposed', () => {
    controls.dispose()
    dragTo(140)
    wheel({ deltaY: -100 })
    for (const handler of Object.values(handlers)) expect(handler).not.toHaveBeenCalled()
  })

  it('zooms with two fingers, and never throws the globe after that', () => {
    const [one, two] = [1, 2].map((pointerId) => ({ pointerId, pointerType: 'touch' }))
    pointer('down', 150, 200, one)
    pointer('down', 250, 200, two)
    pointer('move', 350, 200, two)
    expect(handlers.onZoom).toHaveBeenCalledWith(0.5)
    pointer('cancel', 350, 200, two)
    expect(handlers.onRelease).not.toHaveBeenCalled()
    pointer('up', 150, 200, one)
    expect(handlers.onRelease).toHaveBeenCalledWith(Infinity)
  })
})

describe('scrolling', () => {
  it('zooms when the scroll starts on the globe', () => {
    expect(wheel({ deltaY: -100 })).toBe(true)
    expect(handlers.onZoom.mock.calls[0][0]).toBeLessThan(1)
  })

  it('stays with the page when the scroll began elsewhere, until it ends', () => {
    wheel({ deltaY: 100 }, outside)
    now += 100
    expect(wheel({ deltaY: 100 })).toBe(false)
    now += 400
    expect(wheel({ deltaY: 100 })).toBe(true)
  })

  it('stays with the globe at the end of the zoom, and goes to the page next time', () => {
    wheel({ deltaY: 100 })
    handlers.takesWheel.mockReturnValue(false)
    now += 100
    expect(wheel({ deltaY: 100 })).toBe(true)
    now += 400
    expect(wheel({ deltaY: 100 })).toBe(false)
  })

  it('leaves sideways scrolls alone, and does not let them decide for the rest', () => {
    expect(wheel({ deltaX: 60 })).toBe(false)
    expect(handlers.takesWheel).not.toHaveBeenCalled()
    now += 30
    expect(wheel({ deltaX: 60, deltaY: -20 })).toBe(true)
  })

  it('always takes Ctrl, or the browser would zoom the whole page', () => {
    handlers.takesWheel.mockReturnValue(false)
    expect(wheel({ deltaY: 100, ctrlKey: true })).toBe(true)
  })
})
