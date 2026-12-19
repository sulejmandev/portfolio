import * as T from 'three'
import {
  DARK,
  DIM,
  drafting,
  FIRE,
  HOT,
  ICE,
  MIST,
  NIGHT,
  RUST,
  seeded,
  TAU,
} from '../../shared/drawing.js'
import { ridges } from '../../shared/ridges.js'

function dial(parent, x, z, r, color = HOT) {
  const d = drafting(parent)
  d.drum(0, 0, 0, r * 0.82, 0.27, NIGHT, DIM)
  d.ring(0, 0.31, 0, r * 0.74, color)
  d.ring(0, 0.32, 0, r * 0.58, DIM)
  for (const s of [0, Math.PI]) d.ring(0, 0.25, 0, r, color, s, s + 2.1)
  for (let i = 0; i < 48; i++) {
    const a = (i * TAU) / 48,
      b = i % 4 ? 0.89 : 0.84
    d.wire(
      [
        [r * 0.95 * Math.sin(a), 0.26, r * 0.95 * Math.cos(a)],
        [r * b * Math.sin(a), 0.26, r * b * Math.cos(a)],
      ],
      i % 4 ? DIM : ICE,
    )
  }
  const wheel = d.finish()
  wheel.position.set(x, 0.18, z)
  return wheel
}

function identity(parent, animate) {
  const g = drafting(parent)
  const wheel = dial(parent, 0, 0, 6.84)
  animate.push((t) => (wheel.rotation.y = t * 0.24))
  // Three glass layers echo the scanner on the studio monitor.
  for (let j = 0; j < 3; j++) {
    const z = -2.52 + j * 1.27
    g.box(0, 8, z, 11.2, 13.54, 0.105, j === 0 ? NIGHT : null, [DIM, MIST, ICE][j])
    for (let k = 0; k < 12; k++)
      g.wire(
        [
          [-5.1, 2.5 + 0.9 * k, z + 0.1],
          [-4.79, 2.5 + 0.9 * k, z + 0.1],
        ],
        MIST,
      )
  }
  for (const s of [-1, 1])
    for (const h of [-1, 1]) {
      g.wire(
        [
          [s * 4.21, 8 + h * 5.95, 0.25],
          [s * 4.96, 8 + h * 5.95, 0.25],
          [s * 4.96, 8 + h * 5.09, 0.25],
        ],
        HOT,
      )
      g.dot(s * 5.6, 8 + h * 6.76, 0.16, ICE, 0.73)
    }
  const line = ridges().attributes.position
  for (let i = 0; i < line.count; i++) {
    g.dot(
      14.25 * line.getX(i),
      8 + 14.25 * line.getY(i),
      0.25 + line.getZ(i) * 12,
      line.getY(i) < -0.032 ? HOT : ICE,
      0.329,
    )
  }
  const beam = drafting(parent)
  beam.box(0, 0, 1, 12.83, 0.083, 0.05, HOT, null)
  for (let j = -52; j <= 52; j++) beam.dot(j * 0.12, 0, 1, HOT, 0.69)
  for (const s of [-1, 1]) beam.dot(s * 6.38, 0, 1.02, FIRE, 2.2)
  const scan = beam.finish()
  animate.push((t) => (scan.position.y = 7.62 + 4.4 * Math.sin(t * 0.92)))
  g.finish()
}

function applications(parent, animate) {
  const random = seeded(829)
  for (let k = 0; k < 3; k++) {
    const g = drafting(parent)
    const w = [16.2, 11.28, 4.9][k],
      h = [10.3, 8.5, 8.45][k],
      a = -w / 2,
      b = h / 2
    g.box(0, 0, 0, w, h, 0.31, NIGHT, k === 2 ? HOT : ICE)
    g.box(0, 0, 0.17, w - 0.5, h - 0.5, 0.04, DARK, DIM)
    for (let i = 0; i < 3; i++)
      g.dot(a + 0.76 + i * 0.43, b - 0.75, 0.26, i === 0 ? HOT : MIST, 0.54)
    g.wire(
      [
        [a + 0.31, b - 1.39, 0.24],
        [-a - 0.31, b - 1.39, 0.24],
      ],
      MIST,
    )
    if (k === 0) {
      for (let i = 0; i < 7; i++)
        g.box(
          a + 2.36,
          2.81 - i * 0.89,
          0.23,
          2.2 + random(),
          0.28,
          0.03,
          i === 1 ? HOT : MIST,
          null,
        )
      g.box(2.32, -0.47, 0.23, 9.8, 6.9, 0.04, NIGHT, DIM)
      for (let i = 0; i < 3; i++)
        g.box(-0.74 + i * 3, 1.77, 0.28, 2.67, 1.26, 0.04, DARK, i === 0 ? HOT : MIST)
      const graph = Array.from({ length: 18 }, (_, i) => [
        -2 + i * 0.5,
        -2.25 + random() * 1.35 + i * 0.084,
        0.3,
      ])
      g.wire(graph, HOT)
      for (const v of graph) g.dot(...v, FIRE, 0.38)
    } else if (k === 1) {
      for (let i = 0; i < 9; i++) {
        const value = 1 + random() * 2.79
        g.box(
          a + 1.28 + i * 1.09,
          -1.65 + value * 0.5,
          0.24,
          0.61,
          value,
          0.13,
          i % 3 === 0 ? HOT : MIST,
          null,
        )
      }
      for (let i = 0; i < 2; i++) g.box(-1.17, -2.47 - 0.57 * i, 0.28, 7.34, 0.16, 0.03, MIST, null)
    } else {
      g.ring(0, 0.63, 0.3, 1.43, DIM, 0, TAU, 'xy')
      g.ring(0, 0.63, 0.35, 1.43, HOT, 0, 4.7, 'xy')
      g.wire(
        [
          [-0.64, 0.52, 0.4],
          [-0.16, 0.04, 0.4],
          [0.73, 1.12, 0.4],
        ],
        ICE,
      )
      g.box(0, -1.83, 0.25, 3.18, 0.65, 0.04, RUST, HOT)
      g.box(0, -3.51, 0.25, 1.12, 0.09, 0.025, ICE, null)
    }
    const node = g.finish()
    node.position.set([-4.92, 3.3, 11.4][k], [8.74, 6.15, 5.16][k], -3.1 + 3.32 * k)
    node.rotation.y = [0.18, -0.096, -0.26][k]
    const base = node.position.y
    animate.push((t, f) => {
      node.position.y = base + 0.23 * Math.sin(t * 0.96 + k * 1.61) - (1 - f) * (k + 1) * 0.8
    })
  }
}

function link(g, parent, animate, pts, phase = 0) {
  const curve = new T.CurvePath()
  for (let i = 1; i < pts.length; i++) {
    curve.add(new T.LineCurve3(new T.Vector3(...pts[i - 1]), new T.Vector3(...pts[i])))
  }
  g.wire(pts, MIST)
  g.wire(
    pts.map(([x, y, z]) => [x, y - 0.22, z]),
    DIM,
  )
  const p = drafting(parent)
  p.box(0, 0, 0, 0.45, 0.45, 0.45, HOT, FIRE)
  p.dot(0, 0.22, 0.08, HOT, 2.95)
  const node = p.finish()
  animate.push((t) => curve.getPoint((phase + t * 0.274) % 1, node.position))
}

function services(parent, animate) {
  const g = drafting(parent)
  const wheel = dial(parent, 0, 0, 6.13)
  const core = drafting(parent)
  core.box(0, 0, 0, 6.1, 6.1, 6.1, RUST, HOT)
  core.box(0, 0, 0, 6.46, 6.46, 6.46, null, FIRE)
  for (let i = 0; i < 3; i++) {
    core.wire(
      [
        [-2.48, 1.47 - i * 1.5, 3.14],
        [1.86, 1.47 - i * 1.5, 3.14],
      ],
      HOT,
    )
    core.dot(1.89, 1.47 - i * 1.5, 3.17, FIRE, 0.98)
    core.box(3.12, 0, -1.45 + 1.46 * i, 0.035, 3.84, 0.35, HOT, null)
  }
  const cube = core.finish()
  for (let i = 0; i < 6; i++) {
    const side = i % 2 === 0 ? 1 : -1,
      k = i >> 1
    const x = side * [9, 13.26, 10.45][k],
      z = [-4.46, 0, 4.46][k],
      y = [9.59, 5.31, 2.17][k]
    g.box(x, 0.42, z, 3.84, 0.37, 3.78, DARK, MIST)
    g.wire(
      [
        [x, 0.7, z],
        [x, y, z],
      ],
      DIM,
    )
    g.box(x, y, z, 3.1, 2.32, 2.92, DARK, ICE)
    g.box(x, y + 0.08, z, 3.17, 0.58, 2.98, NIGHT, HOT)
    for (let j = 0; j < 3; j++) g.dot(x - 0.79 + 0.73 * j, y + 0.1, z + 1.54, FIRE, 0.57)
    const path = [
      [0, 6.54, 0],
      [0, 6.54, z],
      [side * 5.72, 6.54, z],
      [side * 5.72, y, z],
      [x, y, z],
    ]
    link(g, parent, animate, i % 2 ? path.reverse() : path, i * 0.161)
  }
  animate.push((t) => {
    cube.position.y = 6.54 + 0.36 * Math.sin(t)
    cube.rotation.y = -0.45 + 0.14 * Math.sin(t * 0.66)
    wheel.rotation.y = t * 0.29
  })
  g.finish()
}

function data(parent, animate) {
  const g = drafting(parent)
  for (const i of [-1, 0, 1]) {
    const x = 10.3 * i,
      z = i === 0 ? -1.04 : 1.92,
      r = i === 0 ? 4.26 : 2.68
    const base = dial(parent, x, z, r * 1.36, i === 0 ? HOT : MIST)
    animate.push((t) => (base.rotation.y = t * 0.26))
    const count = i === 0 ? 4 : i < 0 ? 3 : 2
    for (let j = 0; j < count; j++) {
      const y = 0.86 + j * (i === 0 ? 2.94 : 2.43),
        h = i === 0 ? 2.32 : 1.93
      const key = j === (i === 0 ? 2 : 0)
      g.drum(x, y, z, r, h, key ? RUST : DARK, key ? FIRE : ICE)
      g.ring(x, y + h - 0.31, z, r + 0.016, key ? HOT : MIST)
      g.ring(x, y + 0.33, z, r + 0.016, key ? HOT : DIM)
      for (let a = 0; a < 24; a++) {
        const q = (a * TAU) / 24
        g.dot(
          x + Math.sin(q) * (r + 0.07),
          y + 0.78,
          z + Math.cos(q) * (r + 0.07),
          a % 4 === 0 ? FIRE : MIST,
          0.49,
        )
      }
      if (j === count - 1)
        for (let a = 0; a < 3; a++)
          g.ring(x, y + h + 0.018, z, r * (0.73 - a * 0.13), a === 0 ? HOT : DIM)
    }
    if (i !== 0) {
      const path = [
        [x, 4.02, z],
        [6.9 * i, 4.02, z],
        [6.9 * i, 8.1, z],
        [6.9 * i, 8.1, -1.04],
        [0, 8.1, -1.04],
      ]
      link(g, parent, animate, i < 0 ? path : path.reverse(), i < 0 ? 0.14 : 0.63)
    }
  }
  g.finish()
}

function infrastructure(parent, animate) {
  const g = drafting(parent),
    random = seeded(842),
    blink = drafting(parent)
  for (let j = 0; j < 3; j++) {
    const x = -10 + j * 5.56,
      y = 0.36,
      z = -1.15
    g.box(x, 7.23, z, 5.22, 13.74, 5.4, NIGHT, MIST)
    g.box(x, 7.26, z, 4.83, 13.24, 5.6, DARK, DIM)
    for (let i = 0; i < 11; i++) {
      const h = y + 0.99 + i * 1.12
      g.box(x, h, 1.84, 4.38, 0.94, 0.48, NIGHT, i % 4 === 0 ? MIST : DIM)
      for (let u = -1; u <= 1; u += 2) g.box(x + u * 1.98, h, 2.17, 0.092, 0.52, 0.14, ICE, null)
      for (let u = 0; u < 7; u++)
        g.box(x - 1.55 + 0.256 * u, h, 2.105, 0.122, 0.52, 0.06, 0x3c5163, null)
      for (let u = 0; u < 3; u++)
        (random() > 0.69 ? blink : g).dot(x + 1.54 - u * 0.39, h, 2.14, u === 0 ? HOT : ICE, 0.52)
    }
    for (const s of [-1, 1])
      g.wire(
        [
          [x + s * 2.47, 0.9, 1.79],
          [x + s * 2.47, 13.6, 1.79],
        ],
        j === 1 ? HOT : MIST,
      )
  }
  for (let j = 0; j < 3; j++) {
    const p = drafting(parent)
    p.box(0, 0, 0, 7.4, 2.93, 4.4, j === 2 ? RUST : DARK, j === 2 ? HOT : ICE)
    for (let k = 0; k < 14; k++)
      p.box(-3.25 + k * 0.5, 0, 2.21, 0.144, 2.37, 0.082, j === 2 ? HOT : MIST, null)
    p.box(3.72, 0, 0, 0.04, 2.54, 3.98, null, MIST)
    const node = p.finish()
    node.position.set(9.37, 2.07 + 3.24 * j, 1.36)
    if (j === 2) animate.push((t) => (node.position.y = 10.42 + 0.81 * Math.sin(t * 1.12)))
  }
  const leds = blink.finish()
  animate.push((t) => (leds.visible = Math.sin(7 * t) > 0.03))
  g.finish()
}

function monitor(parent, animate) {
  const g = drafting(parent)
  g.box(0, 7, -2, 25.7, 12, 0.32, NIGHT, MIST)
  for (let n = 0; n < 23; n++)
    g.wire(
      [
        [-11 + n, 2, -1.76],
        [-11 + n, 11.96, -1.76],
      ],
      0x243950,
    )
  for (let i = 0; i < 11; i++)
    g.wire(
      [
        [-11, 2 + i, -1.76],
        [11, 2 + i, -1.76],
      ],
      i === 5 ? MIST : 0x293d51,
    )
  const pulse = (x) =>
    7 +
    Math.sin(x * 2.27) * 0.14 +
    1.16 * Math.exp(-((x + 1) ** 2) * 6) -
    1.92 * Math.exp(-((x + 0.48) ** 2) * 20) +
    4.91 * Math.exp(-x * x * 15) -
    3.84 * Math.exp(-((x - 0.42) ** 2) * 16) +
    1.52 * Math.exp(-((x - 1.56) ** 2) * 3)
  const pts = Array.from({ length: 351 }, (_, i) => {
    const x = -11 + (i * 22) / 350
    return [x, pulse(x - 7 * Math.round(x / 7)), -1.42]
  })
  g.wire(pts, HOT)
  g.wire(
    pts.map(([x, y, z]) => [x, y + 0.091, z]),
    FIRE,
  )
  for (let j = 0; j < 351; j += 2) g.dot(...pts[j], HOT, 0.56)
  const sweep = drafting(parent)
  sweep.dot(0, 0, 0, FIRE, 2.54)
  const dot = sweep.finish()
  const bars = []
  for (let j = 0; j < 29; j++) {
    const b = drafting(parent)
    b.box(0, 0.5, 0, 0.55, 1, 1.38, j % 6 === 0 ? RUST : DARK, j % 6 === 0 ? HOT : MIST)
    const node = b.finish()
    node.position.set(-11.24 + 0.803 * j, 0.28, 3.15)
    bars.push(node)
  }
  animate.push((t) => {
    dot.position.set(...pts[Math.floor(((t * 0.194 + 0.5) % 1) * 350)])
    bars.forEach((node, i) => {
      node.scale.y =
        0.76 + 2.24 * Math.sin(i * 0.43 + t * 0.92) ** 2 + 0.9 * Math.sin(i * 7 + t) ** 2
    })
  })
  g.finish()
}

function neural(parent, animate) {
  const g = drafting(parent),
    wheel = dial(parent, 0, 0, 7.46)
  const random = seeded(782),
    sphere = drafting(parent),
    nodes = []
  for (let i = 0; i < 162; i++) {
    const a = 2.399963 * i,
      y = 1 - (2 * (i + 0.5)) / 162,
      r = Math.sqrt(1 - y * y)
    const v = new T.Vector3(r * Math.cos(a), y, r * Math.sin(a)).multiplyScalar(
      6.97 * (0.83 + 0.17 * random()),
    )
    nodes.push(v)
    sphere.dot(...v.toArray(), i % 5 === 0 ? FIRE : ICE, i % 5 === 0 ? 1.87 : 0.94)
  }
  for (const [i, a] of nodes.entries()) {
    const near = nodes
      .filter((b) => a !== b)
      .sort((x, y) => a.distanceToSquared(x) - a.distanceToSquared(y))
    for (const b of near.slice(0, 4))
      if (a.y < b.y) sphere.wire([a.toArray(), b.toArray()], i % 6 === 0 ? HOT : DIM)
    if (i % 7 === 0) sphere.wire([a.toArray(), [0, 0, 0]], i % 2 === 0 ? MIST : HOT)
  }
  for (let i = 0; i < 2600; i++) {
    const p = new T.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize()
    p.multiplyScalar(random() < 0.54 ? 6.94 : random() ** 2 * 4.51)
    sphere.dot(...p.toArray(), p.length() < 4.52 ? HOT : MIST, 0.21 + 0.21 * random())
  }
  sphere.dot(0, 0, 0, FIRE, 4)
  const net = sphere.finish()
  net.position.y = 8.56
  for (const s of [-1, 1]) {
    const n = drafting(parent)
    n.ring(0, 0, 0, 8.63, MIST, 0, TAU * 0.89)
    n.ring(0, 0, 0, 8.78, HOT, 2, 3.48)
    n.dot(8.63, 0, 0, FIRE, 1.18)
    const ring = n.finish()
    ring.position.y = 8.56
    ring.rotation.z = s * 0.54
    animate.push((t) => (ring.rotation.y = s * (0.21 * t + 0.35)))
  }
  animate.push((t) => {
    net.rotation.y = 0.18 * t
    net.rotation.x = 0.12 * t
    wheel.rotation.y = -0.26 * t
  })
  g.finish()
}

// Architecture is its own model, with a gateway, services and storage nodes.
function architecture(parent, animate) {
  const g = drafting(parent)
  function module(x, y, z, r, accent) {
    const tone = accent ? HOT : ICE
    g.box(x, y, z, r, r, r, accent ? RUST : DARK, tone)
    g.box(x, y, z, r + 0.35, r + 0.35, r + 0.35, null, accent ? FIRE : DIM)
    for (let j = -1; j <= 1; j++)
      g.wire(
        [
          [x - r * 0.33, y + j * r * 0.19, z + r * 0.51],
          [x + r * 0.33, y + j * r * 0.19, z + r * 0.51],
        ],
        tone,
      )
    g.dot(x + r * 0.31, y + r * 0.31, z + r * 0.56, tone, 0.81)
  }
  module(0, 12, 0, 4.75, true)
  for (const side of [-1, 1]) {
    module(8.58 * side, 8.1, -1.42, 3.68, false)
    link(
      g,
      parent,
      animate,
      [
        [0, 12, 0],
        [side * 8.58, 12, 0],
        [side * 8.58, 12, -1.42],
        [side * 8.58, 8.1, -1.42],
      ],
      side < 0 ? 0.05 : 0.37,
    )
    for (let i = 0; i < 2; i++) {
      const x = side * (4.8 + i * 7.22),
        z = i ? -1.8 : 2.42
      link(
        g,
        parent,
        animate,
        [
          [side * 8.58, 8.1, -1.42],
          [side * 8.58, 4.65, -1.42],
          [x, 4.65, -1.42],
          [x, 4.65, z],
          [x, 2.4, z],
        ],
        i * 0.46 + (side > 0 ? 0.23 : 0),
      )
      for (let j = 0; j < 3; j++)
        g.drum(x, 0.21 + j * 0.84, z, 1.94, 0.67, DARK, j === 1 ? HOT : MIST)
    }
  }
  g.finish()
}

export function model(parent, i) {
  const root = new T.Group(),
    animate = []
  parent.add(root)
  ;[architecture, identity, applications, services, data, infrastructure, monitor, neural][i](
    root,
    animate,
  )
  return { root, animate }
}
