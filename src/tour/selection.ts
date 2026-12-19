import { skills } from '../content/skills.ts'
import { smooth } from '../shared/math.ts'
import { AI, crossingAt, GAP, type Shortcut, SKILLS } from './timeline.ts'

// Each leg leaves one area, reveals the whole brain and enters the next.
// A shortcut substitutes its two endpoints for the normal adjacent pair.
export function selection(t: number, shortcut?: Shortcut | null) {
  const at = Math.max(0, Math.min(skills.length, (t - SKILLS) / GAP))
  let a = Math.floor(at) - 1,
    b = Math.min(skills.length - 1, a + 1),
    f = at - Math.floor(at)
  if (shortcut?.brain && t > shortcut.start && t < shortcut.end) {
    a = shortcut.a
    b = shortcut.b
    f = (t - shortcut.start) / (shortcut.end - shortcut.start)
  }
  const outgoing = t >= AI
  const index = outgoing ? skills.length - 1 : a < 0 || f >= 0.5 ? b : a
  const leg = outgoing ? 1 - (t - AI) / 0.38 : a < 0 ? f : Math.abs(f - 0.5) * 2
  const heat = smooth(0.025, 0.36, leg)
  const zoom = smooth(0.224, 0.91, leg)
  const inside = smooth(0.425, 0.87, zoom)
  const presence = smooth(0.861, 0.976, crossingAt(t)) * (1 - smooth(AI + 0.21, AI + 0.388, t))
  const overview = presence * (1 - smooth(0.03, 0.245, a < 0 ? f : at))
  const copy = presence * smooth(0.49, 0.821, leg)
  return { index, zoom, heat, inside, presence, copy, overview }
}
