import * as T from 'three'
import { seeded } from './drawing.js'

// Hand-drawn ridge families in a fictional print. Every sample is generated
// locally from the curves, independent of photos, sensors and user input.
export function ridges() {
  const coords = [],
    noise = []
  const random = seeded(277)
  function stroke(knots, index) {
    const path = new T.CurvePath()
    const v = (i) => new T.Vector2(knots[i], knots[i + 1])
    for (let i = 0; i + 7 < knots.length; i += 6)
      path.add(new T.CubicBezierCurve(v(i), v(i + 2), v(i + 4), v(i + 6)))
    const n = Math.ceil(path.getLength() / 1.81)
    const cut = random() * 0.79 + 0.1
    const gap = random() < 0.61 ? 0.011 + random() * 0.013 : 0
    for (let k = 0; k < n; k++) {
      const t = k / n
      if (Math.abs(t - cut) < gap || random() < 0.016) continue
      const p = path.getPoint(t)
      let x =
        p.x +
        2.5 * Math.sin(p.y * 0.044 + p.x * 0.017) +
        Math.cos(p.x * 0.065 - p.y * 0.052) +
        0.55 * Math.sin(index + 6 * t)
      const y =
        p.y + 2.7 * Math.cos(p.x * 0.051 + p.y * 0.022) + 1.2 * Math.sin(p.y * 0.038 - p.x * 0.053)
      x += 0.025 * y + 6 * Math.cos(y * 0.021)
      const r = Math.hypot(x / (110 + 5 * Math.sin(0.024 * y)), y / 147)
      if (r > 1 + 0.018 * Math.sin(x * 0.14 + y * 0.032) + random() * 0.012) continue
      const a = 0.154
      // A shallow relief on the display glass.
      coords.push(
        (x * Math.cos(a) - y * Math.sin(a)) * 0.00251,
        -(x * Math.sin(a) + y * Math.cos(a)) * 0.00251,
        0.002 + 0.025 * Math.max(0, 1 - r * r),
      )
      noise.push(random(), random(), random(), r)
    }
  }
  function band(count, inner, outer) {
    for (let k = 0; k < count; k++)
      stroke(
        inner.map((v, i) => v + ((outer[i] - v) * k) / (count - 1)),
        k,
      )
  }
  // The central loop bends into a delta, with the lower ridges flowing
  // around the delta and the top arches following the pad of the finger.
  stroke([129, 149, 67, 89, -10, 66, -7, -4], 0)
  stroke([139, 148, 85, 88, -3, 65, 0, 0], 1)
  band(
    14,
    [
      121, 154, 71, 110, 49, 94, 24, 72, -3, 49, -16, 23, -15, 0, -12, -26, 9, -27, 7, 0, 4, 50, 76,
      77, 136, 137,
    ],
    [
      55, 194, 15, 165, -38, 117, -57, 100, -84, 76, -83, 48, -81, 1, -86, -127, 84, -129, 79, -1,
      77, 34, 108, 56, 148, 69,
    ],
  )
  band(
    9,
    [-146, 177, -100, 129, -82, 82, -88, 1, -91, -139, 92, -141, 87, -2, 86, 31, 118, 47, 149, 55],
    [
      -188, 170, -130, 98, -139, 72, -139, 3, -136, -226, 137, -223, 137, -5, 139, 22, 161, 28, 180,
      34,
    ],
  )
  band(
    8,
    [-135, 181, -90, 126, -87, 76, -69, 97, -37, 134, 13, 177, 56, 201],
    [-143, 243, -84, 181, -91, 142, -67, 157, -39, 185, 15, 219, 58, 262],
  )
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  geo.setAttribute('seed', new T.Float32BufferAttribute(noise, 4))
  return geo
}
