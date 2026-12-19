export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export function smooth(a: number, b: number, v: number) {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
