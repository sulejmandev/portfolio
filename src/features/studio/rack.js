import {
  blue,
  DARK,
  DIM,
  drafting,
  FIRE,
  HOT,
  halo,
  ICE,
  ink,
  line,
  MIST,
  NIGHT,
  node,
  pulse,
  rotor,
  smooth,
  steel,
  tag,
} from '../../shared/hardware.js'

// Cabinet front in the existing room, on the back wall behind the chair.
export function rackHardware(room) {
  const root = node(room, 3.5, 0, -9.61),
    g = drafting(root)
  const fans = [],
    lights = []
  g.box(0, -0.61, -0.276, 1.48, 3.19, 0.55, 0x0e1824, MIST)
  for (const s of [-1, 1]) {
    g.box(s * 0.718, -0.61, 0.062, 0.063, 3.16, 0.149, DARK, MIST)
    g.box(s * 0.651, -0.61, 0.052, 0.045, 3.14, 0.074, steel, ink)
    for (let n = 0; n < 49; n++)
      g.box(s * 0.651, -2.101 + n * 0.062, 0.092, 0.018, 0.024, 0.012, ink, null)
    g.box(0, -0.61 + 1.564 * s, 0.05, 1.46, 0.058, 0.138, steel, MIST)
    g.wire(
      [
        [s * 0.723, -2.15, 0.139],
        [s * 0.723, 0.92, 0.139],
      ],
      s < 0 ? HOT : ICE,
    )
  }
  const tray = (y, h, c = steel) => {
    g.box(0, y, 0.053, 1.257, h, 0.109, NIGHT, c)
    for (const s of [-1, 1]) {
      g.box(0.59 * s, y, 0.127, 0.033, h * 0.68, 0.038, DARK, c)
      g.dot(0.59 * s, y, 0.149, c, 0.023)
    }
  }
  for (const [y, h] of [
    [0.786, 0.25],
    [0.53, 0.202],
    [0.287, 0.22],
    [0.039, 0.2],
    [-0.173, 0.152],
    [-0.816, 0.205],
    [-1.064, 0.197],
    [-1.584, 0.29],
    [-1.95, 0.33],
  ]) {
    tray(y, h)
    for (let j = 0; j < 12; j++) {
      const x = -0.49 + j * 0.089
      if (y < -0.28 || y > 0.64) {
        g.box(x, y, 0.12, 0.073, h * 0.74, 0.036, DARK, steel)
        for (let k = 0; k < 4; k++)
          g.box(x, y + (k - 1.5) * h * 0.127, 0.14, 0.054, h * 0.053, 0.012, ink, null)
        g.box(x, y - h * 0.29, 0.147, 0.035, 0.009, 0.008, j % 4 === 1 ? HOT : DIM, null)
      } else {
        g.box(x, y, 0.122, 0.071, 0.061, 0.026, ink, DIM)
        g.box(x, y + 0.042, 0.138, 0.026, 0.009, 0.012, j % 3 === 2 ? FIRE : blue, null)
        if (j % 4 === 2) lights.push(halo(root, x, y + 0.042, 0.151, 0.112, j % 3 ? blue : FIRE))
      }
    }
  }
  tray(-1.309, 0.185)
  for (let k = 0; k < 6; k++) fans.push(rotor(root, -0.469 + 0.188 * k, -1.31, 0.116, 0.078))
  for (let i = 0; i < 8; i++) {
    const x = -0.49 + i * 0.089
    line(
      root,
      [
        [x, 0.53, 0.135],
        [x, 0.537, 0.204 + i * 0.01],
        [x + 0.038, 0.43, 0.257 + i * 0.01],
        [x + 0.089, 0.291, 0.25],
        [x + 0.089, 0.287, 0.139],
      ],
      0.0095,
      i % 4 === 0 ? 0x627690 : 0x38526b,
    )
  }
  tray(-0.49, 0.398, HOT)
  g.box(0, -0.49, 0.116, 1.106, 0.324, 0.027, ink, DIM)
  for (const x of [-0.389, -0.096]) {
    fans.push(rotor(root, x, -0.49, 0.134, 0.132))
    for (let j = -3; j <= 3; j++)
      g.wire(
        [
          [x - 0.117, -0.49 + j * 0.031, 0.15],
          [x + 0.117, -0.49 + j * 0.031, 0.15],
        ],
        0x384959,
      )
  }
  tag(root, 'SERVER  01', 0.312, -0.394, 0.156, 0.385, 0.062, '#f6ede1')
  tag(root, 'SWITCH', 0.39, 0.388, 0.151, 0.276, 0.047, '#92d6ff')
  for (let i = 0; i < 12; i++)
    g.box(0.11 + i * 0.036, -0.59, 0.14, 0.024, 0.025, 0.021, i === 0 ? HOT : steel, null)
  g.box(0.309, -0.498, 0.138, 0.33, 0.088, 0.035, 0x020609, MIST)
  for (let j = 0; j < 10; j++)
    g.box(0.178 + j * 0.029, -0.511, 0.162, 0.016, 0.025, 0.012, 0x99672d, null)
  g.finish()
  const signal = drafting(root)
  for (const s of [-1, 1]) signal.box(0, -0.49 + s * 0.19, 0.155, 1.246, 0.014, 0.014, HOT, FIRE)
  signal.box(0.309, -0.498, 0.166, 0.296, 0.058, 0.009, HOT, null)
  const lit = signal.finish()
  const serverLight = halo(root, 0.31, -0.497, 0.196, 0.49, FIRE)
  const route = [
    [-0.49, 0.287, 0.15],
    [-0.49, 0.287, 0.263],
    [-0.59, 0.214, 0.307],
    [-0.64, 0.052, 0.27],
    [-0.64, -1.71, 0.236],
    [-0.72, -2.055, 0.421],
    [-1.23, -2.18, 0.72],
    [-2.21, -2.186, 1.143],
    [-3.974, -2.184, 1.7],
    [-4.57, -2.18, 2.34],
    [-4.62, -1.51, 2.582],
    [-4.55, -1.295, 2.72],
    [-4.48, -1.11, 2.745],
    [-4.48, -0.57, 2.745],
  ].reverse()
  const patch = [
    [0.399, 0.287, 0.152],
    [0.399, 0.286, 0.217],
    [0.582, 0.19, 0.264],
    [0.624, -0.287, 0.238],
    [0.576, -0.473, 0.284],
    [0.464, -0.498, 0.235],
    [0.426, -0.498, 0.164],
  ]
  line(root, route, 0.017, 0x853922, 128)
  line(root, patch, 0.012, 0xb6592b)
  const feed = pulse(root, route, 0.021, 0.27),
    relay = pulse(root, patch, 0.018, 0.41)
  const reply = pulse(root, route.slice().reverse(), 0.023, 0.34)
  const ack = pulse(root, patch.slice().reverse(), 0.019, 0.42)
  const socket = halo(root, -0.49, 0.287, 0.194, 0.244, 0xff782e)
  const update = (t) => {
    const active = t > -0.01
    root.visible = true
    const power = smooth(3.62, 3.94, t) * (1 - smooth(10.86, 11.65, t))
    lit.visible = power > 0.32
    serverLight.material.opacity = power * 0.93
    socket.material.opacity = active ? 0.23 + smooth(2.53, 2.84, t) * 0.77 : 0
    fans.forEach((v, i) => {
      v.rotation.z = t * (i % 2 ? -4 : 6) + i
    })
    lights.forEach((v, i) => {
      v.material.opacity = 0.17 + 0.69 * Math.max(0, Math.sin(19 * t + i * 17))
    })
    reply((t - 10.84) / 0.95)
    ack((t - 10.42) / 0.43)
    feed((t - 0.67) / 2.15)
    relay((t - 3.05) / 0.8)
  }
  update(-1)
  return { root, update }
}
