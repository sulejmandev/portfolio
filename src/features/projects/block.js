import * as T from 'three'
import { DARK, DIM, drafting, FIRE, HOT, ICE, MIST, NIGHT, seeded } from '../../shared/drawing.js'
import { node, panel, picture } from './avenue.js'
import { storefront } from './fronts.js'

export { DARK, DIM, drafting, FIRE, HOT, ICE, MIST, NIGHT, node, panel, picture, seeded, T }
export const edge = 0x364b5b,
  ink = 0x090e16,
  amber = 0xff8c4a,
  blue = 0x98cefa
export const ease = (a, b, p) => T.MathUtils.smoothstep(p, a, b)
export const lerp = T.MathUtils.lerp
export function sign(root, label, x, y, z, w, h, color = '#ff975e', bg = '#07111c') {
  const texture = picture(1024, Math.max(96, Math.round((1024 * h) / w)), (c, W, H) => {
    c.fillStyle = bg
    c.fillRect(0, 0, W, H)
    c.font = `bold ${H * 0.81}px Space, Arial`
    c.fillStyle = color
    c.shadowColor = color
    c.shadowBlur = H * 0.045
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.fillText(label, W * 0.5, H * 0.535, W * 0.93)
  })
  return panel(root, texture, x, y, z, w, h)
}
export function monitor(root, x, y, z, w, h, images, yaw = 0, action) {
  const mount = node(root, x, y, z)
  mount.rotation.y = yaw
  const g = drafting(mount)
  g.box(0, 0, -0.045, w + 0.069, h + 0.069, 0.074, ink, MIST)
  g.box(0, -h * 0.5 - 0.028, 0.002, w * 0.28, 0.012, 0.01, HOT, null)
  g.finish()
  const face = panel(mount, images[0], 0, 0, 0, w, h)
  if (action) face.userData.action = action
  return (n) => {
    if (face.material.map !== images[n]) face.material.map = images[n]
  }
}
// Each in-world screen has its own data states; nothing leaves the browser.
export function screen(brand, heading, rows, action, accent = '#ff8946') {
  return picture(864, 576, (c, w, h) => {
    c.fillStyle = '#091421'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#132332'
    c.fillRect(0, 0, w, 80)
    c.fillStyle = accent
    c.fillRect(35, 27, 20, 20)
    c.font = 'bold 28px monospace'
    c.fillText(brand, 78, 50, 644)
    for (let i = 0; i < 4; i++) c.fillRect(763 + i * 16, 49 - i * 7, 10, 8 + i * 7)
    c.fillStyle = '#f3f4f6'
    c.font = 'bold 53px Space, Arial'
    c.fillText(heading, 34, 161, 796)
    rows.forEach(([name, value], i) => {
      const y = 234 + i * 77
      c.fillStyle = '#2b4050'
      c.fillRect(35, y + 25, 794, 2)
      c.font = '34px Space,Arial'
      c.fillStyle = '#c8d7e4'
      c.textAlign = 'left'
      c.fillText(name, 36, y, 422)
      c.font = 'bold 32px monospace'
      c.textAlign = 'right'
      c.fillStyle = '#ffffff'
      c.fillText(value, 826, y, 360)
    })
    c.fillStyle = accent
    c.fillRect(35, 454, 794, 84)
    c.fillStyle = '#08121c'
    c.textAlign = 'center'
    c.font = 'bold 34px Space,Arial'
    c.fillText(action, w / 2, 507, 756)
  })
}

export function room(parent, x, name, tag, hue, stories = 4) {
  const root = storefront(parent, x)
  const g = drafting(root),
    rand = seeded(x * 113)
  // Street openings extend from the pavement to the canopy at 4.25 metres.
  const H = stories * 3.18
  g.box(0, 6.21 + H / 2, -7.98, 15.93, H, 15.92, 0x101923, edge)
  for (let i = 0; i < stories; i++) {
    const y = 7.82 + i * 3.18
    g.box(0, y - 1.46, 0.02, 15.88, 0.19, 0.36, ink, DIM)
    for (let j = -3; j <= 3; j++) {
      const u = j * 2.21
      g.box(u, y, 0.03, 1.79, 2.15, 0.08, rand() < 0.26 ? 0x3b3531 : ink, edge)
      g.wire(
        [
          [u, y - 1.08, 0.09],
          [u, y + 1.09, 0.09],
        ],
        edge,
      )
      if (rand() < 0.45)
        g.box(u, y + 0.69, 0.09, 1.47, 0.063, 0.068, rand() < 0.6 ? 0x8f6840 : 0x57778a, null)
    }
  }
  g.box(0, H + 6.46, -8, 15.7, 0.5, 15.9, DARK, DIM)
  g.box(-2, H + 7.5, -6, 4.2, 1.88, 4.2, ink, DIM)
  g.box(0, -0.053, -6.1, 15.92, 0.091, 12.35, 0x111c28, DIM)
  g.box(0, 2.51, -9.83, 15.9, 5.05, 0.16, ink, edge)
  g.box(0, 5.43, -7.74, 15.87, 1.61, 16, ink, edge)
  for (const side of [-1, 1]) {
    g.box(7.86 * side, 2.5, -7.61, 0.14, 5, 15.4, NIGHT, edge)
    g.box(7.41 * side, 2.36, 0.14, 0.88, 4.74, 0.73, DARK, MIST)
    for (const k of [-1, 1])
      g.box(7.41 * side + k * 0.228, 2.4, 0.523, 0.061, 4.52, 0.07, hue, null)
    for (let j = 0; j < 9; j++) g.box(7.69 * side, 2.22, -j - 1, 0.063, 4.44, 0.12, edge, DIM)
  }
  for (let j = -8; j <= 8; j++)
    g.wire(
      [
        [j * 0.95, 0.002, 0.06],
        [j * 0.95, 0.002, -9.77],
      ],
      0x253848,
    )
  for (let k = 0; k < 10; k++) {
    g.wire(
      [
        [-7.8, 0.003, -k],
        [7.8, 0.003, -k],
      ],
      0x283642,
    )
    g.box(0, 4.54, -k, 15.37, 0.15, 0.09, 0x172331, edge)
    if (k % 2 === 0) g.box(0, 4.41, -k, 12.71, 0.042, 0.076, k % 4 === 0 ? hue : MIST, null)
  }
  g.box(0, 5.24, 0.33, 15.6, 1.97, 0.38, ink, MIST)
  g.box(0, 4.26, 0.78, 15.83, 0.105, 1.79, hue, FIRE)
  g.box(0, 6.26, 0.28, 15.87, 0.086, 0.87, hue, null)
  const color = hue === HOT ? '#ff914d' : '#d4eeff'
  sign(root, name, 0, 5.32, 0.54, 9.15, 1.48, color).userData.lettering = true
  for (const s of [-1, 1]) {
    for (let k = -1; k <= 1; k++)
      g.box(s * 6.19, 5.3 + k * 0.35, 0.542, 2.29 - 0.29 * k, 0.031, 0.013, hue, null)
    for (let k = 0; k < 21; k++) g.dot((0.18 + k * 0.365) * s, 4.17, 1.48, hue, 0.115)
  }
  g.box(0, 3.96, 0.41, 7.09, 0.4, 0.21, ink, MIST)
  sign(root, tag, 0, 3.96, 0.524, 6.88, 0.384, '#efeeed')
  g.finish()
  return root
}

export function counter(g, x, z, w = 3, h = 0.96, d = 0.85) {
  g.box(x, h / 2, z, w, h, d, DARK, DIM)
  g.box(x, h, z, w + 0.12, 0.068, d + 0.1, ink, ICE)
  for (const s of [-1, 1])
    g.box(x, h - 0.081, z + s * (d * 0.5 + 0.02), w - 0.04, 0.028, 0.024, HOT, null)
}
export function chair(g, x, z, yaw) {
  const base = node(g, x, 0, z)
  base.rotation.y = yaw
  const frame = drafting(base)
  frame.box(0, 0.414, 0, 0.56, 0.115, 0.5, DARK, MIST)
  frame.box(-0.243, 0.792, 0, 0.092, 0.82, 0.56, ink, DIM)
  frame.box(-0.189, 1.104, 0, 0.026, 0.074, 0.46, HOT, null)
  for (const x of [-0.209, 0.21])
    for (const z of [-0.191, 0.191]) frame.box(x, 0.2, z, 0.042, 0.4, 0.042, ink, DIM)
  frame.finish()
}
export function lamp(g, x, y, z) {
  g.wire(
    [
      [x, y, z],
      [x, 4.63, z],
    ],
    MIST,
  )
  g.drum(x, y - 0.14, z, 0.214, 0.24, 0x58241a, HOT)
  g.drum(x, y - 0.166, z, 0.174, 0.03, FIRE, null)
  g.dot(x, y - 0.206, z, FIRE, 0.227)
}
export function palm(g, x, z, seed) {
  const rand = seeded(seed)
  g.box(x, 0.217, z, 1.09, 0.44, 1.08, DARK, DIM)
  g.box(x, 1.45, z, 0.141, 2.38, 0.155, 0x242f30, edge)
  for (let j = 0; j < 500; j++) {
    const a = rand() * 6.283,
      b = rand(),
      r = 1.265 * Math.sin(b * Math.PI) * Math.sqrt(rand())
    g.dot(
      x + r * Math.sin(a),
      1.82 + b * 2.95,
      z + r * Math.cos(a),
      j % 5 === 0 ? MIST : 0x2b5149,
      0.045,
    )
  }
}
