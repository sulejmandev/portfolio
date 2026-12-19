import { jobs } from '../content/experience.ts'
import { moments } from '../content/projects.ts'
import { skills } from '../content/skills.ts'
import { clamp } from '../shared/math.ts'

// Positions are in tour units. Street keyframes use a separate, local scale.
export const GLASS = 1.3,
  MAP = 1.76
export const places = jobs.map((job) => job.at)
export const DEPART = places[0],
  ARRIVE = places[1],
  LAST = places[places.length - 1],
  SKILLS = 5.96
export const crossingAt = (t: number) => clamp((t - LAST) / (SKILLS - LAST))
export const GAP = 0.56
export const levels = skills.map((_, i) => +(SKILLS + (i + 1) * GAP).toFixed(2))
export const AI = levels[levels.length - 1],
  DISSOLVE = +(AI + 0.94).toFixed(2)
export const streetTime = (x: number) => +(DISSOLVE + x * 0.5).toFixed(4)
export const streetStops = moments.map(({ at }) => streetTime(at))
export const streetEnd = moments[moments.length - 1].at
export const streetX = (t: number) => clamp(2 * (t - DISSOLVE), 0, streetEnd)
export const PROJECTS = streetStops[1]
export const CITY_END = streetStops[streetStops.length - 1],
  LANDING = 21.48,
  END = LANDING + 1

// The brain dissolve belongs to Skills. Start Projects above the avenue.
export const destinations = [
  { id: 'home', at: 0 },
  { id: 'about', at: 1 },
  { id: 'experience', at: MAP },
  ...jobs.map(({ at }, i) => ({ at, id: `stop-${i + 1}` })),
  { id: 'skills', at: SKILLS },
  ...skills.map(({ id }, i) => ({ id, at: levels[i] })),
  ...moments.slice(1).map(({ id, at }) => ({ id, at: streetTime(at) })),
  { id: 'contact', at: END },
]
export const stops = destinations.map((item) => item.at)
const byId = new Map(destinations.map(({ id, at }) => [id, at]))
const byStop = new Map(destinations.map(({ id, at }) => [at, `#${id}`]))
byId.set('delivery', END)
byId.set('layers', SKILLS)
byId.set('the-city', PROJECTS)
export const routeTime = (hash: string) => byId.get(hash.replace(/^#/, '')) ?? 0
export const hashAt = (t: number) => byStop.get(t)
export const nearest = (t: number) =>
  stops.reduce((best, x) => (Math.abs(x - t) < Math.abs(best - t) ? x : best), 0)

export type Shortcut = {
  brain?: boolean
  a: number
  b: number
  start: number
  end: number
  limit: number
}
export function nextStop(t: number, d: number, shortcut?: Shortcut | null) {
  if (shortcut && t > shortcut.start && t < shortcut.end)
    return d === 1 ? shortcut.end : shortcut.start
  return d === 1
    ? (stops.find((x) => x > t + 0.023) ?? END)
    : (stops.findLast((x) => x < t - 0.023) ?? 0)
}
