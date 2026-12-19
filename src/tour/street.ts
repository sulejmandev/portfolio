import { moments } from '../content/projects.ts'
import { streetStops, streetX } from './timeline.ts'

export const nearestMoment = (p: number) =>
  moments.reduce((m, k) => (Math.abs(k.at - p) < Math.abs(m.at - p) ? k : m), moments[0])
export const crossingDuration = (a: number, b: number) => walkTime(streetX(a), streetX(b))
export function travelLabel(t: number) {
  const n = streetStops.findLastIndex((at) => t >= at - 0.023)
  return moments[Math.max(0, n)].next
}

// Leave most of the walking interval at a constant pace.
export function travelEase(s: number): number {
  const ramp = 0.155
  if (s < ramp) return (s * s) / (2 * ramp * (1 - ramp))
  if (s > 1 - ramp) return 1 - travelEase(1 - s)
  return (s - ramp / 2) / (1 - ramp)
}

// Allow the camera time to turn through the full street width, also
// when a visitor advances a single stop with the arrow controls.
const crossings = [
  [4, 4.93, 6.22],
  [6.4, 7.12, 4.5],
  [7.12, 7.66, 3.3],
  [8.54, 9.45, 5.46],
  [9.95, 10.76, 4.97],
  [11.43, 12.25, 5.28],
  [12.84, 13.88, 5.57],
  [14.78, 15.6, 5.3],
  [15.6, 16.05, 3.33],
]
export function walkTime(from: number, to: number) {
  const a = Math.min(from, to),
    b = Math.max(from, to)
  let duration = (b - a) * 4.625
  for (const [start, end, seconds] of crossings) {
    const overlap = Math.max(0, Math.min(end, b) - Math.max(start, a))
    duration += overlap * (seconds / (end - start) - 4.625)
  }
  return duration
}

export function travelSequence() {
  const sequence: [at: number, duration: number, ease: string | typeof travelEase, hold: number][] =
    [
      [1.53, 6.7, 'sine.inOut', 0.75],
      [2, 2, 'sine.inOut', 0],
      [2.105, 0.45, 'sine.inOut', 1.04],
      [3.14, 5.78, travelEase, 0.6],
      [4, 4.67, travelEase, 0.92],
      [4.93, walkTime(4, 4.93), travelEase, 0.92],
      [5.99, 5.8, 'sine.inOut', 0.62],
      [6.4, 1.6, 'sine.inOut', 0.7],
    ]
  let prev = 6.4
  for (const { at } of moments) {
    if (at <= prev) continue
    sequence.push([at, Math.max(1.36, walkTime(prev, at)), travelEase, 1.15])
    prev = at
  }
  return sequence
}
