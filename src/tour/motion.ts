import { crossingDuration } from './street.ts'
import {
  AI,
  ARRIVE,
  CITY_END,
  DEPART,
  LAST,
  levels,
  MAP,
  nearest,
  PROJECTS,
  places,
  type Shortcut,
  SKILLS,
} from './timeline.ts'

// Keep an interrupted arc until the visitor leaves it or picks a stop inside it.
export function planJump(p: number, n: number, shortcut?: Shortcut | null) {
  const from = nearest(p),
    a = Math.min(n, from),
    b = Math.max(n, from)
  // Map and brain selectors skip intermediate stops, preserving the
  // selected camera arc if the visitor interrupts and reverses it.
  if (a >= SKILLS && b <= AI && b - a > 0.57 && Math.abs(p - from) < 0.13) {
    shortcut = {
      brain: true,
      a: levels.indexOf(a),
      b: levels.indexOf(b),
      start: Math.min(p, n),
      end: Math.max(p, n),
      limit: Math.max(p, n),
    }
  } else if (
    b <= LAST &&
    a >= MAP &&
    places.indexOf(Math.min(b, LAST)) - places.indexOf(a) > 1 &&
    Math.abs(p - from) < 0.105
  ) {
    shortcut = {
      a: places.indexOf(a),
      b: places.indexOf(Math.min(b, LAST)),
      start: Math.min(p, n),
      end: Math.min(Math.max(p, n), LAST),
      limit: Math.max(p, n),
    }
  } else if (shortcut && n > shortcut.start && n < shortcut.end) {
    // A new choice within a skipped interval must resolve to its own building.
    shortcut = null
  }
  const span = Math.abs(n - p)

  const street = a >= PROJECTS && b <= CITY_END
  function seconds() {
    if (a >= CITY_END) return span * 5.35
    if (street) return crossingDuration(p, n)
    if (a >= PROJECTS) return span * 9.25
    if (shortcut?.brain) return a === SKILLS ? 3.35 : 4.15
    if (a >= LAST) return Math.min(8.3, span * 6.15)
    if (shortcut && a >= MAP) return a <= DEPART && b >= ARRIVE ? 9.4 : 3.5
    return Math.min(9.4, span * (a >= MAP ? 7.6 : 8.8))
  }
  return { shortcut, street, duration: Math.max(0.36, seconds()) }
}
