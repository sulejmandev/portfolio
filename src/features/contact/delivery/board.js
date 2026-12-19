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
  MIST,
  NIGHT,
  node,
  pulse,
  rotor,
  seeded,
  smooth,
  steel,
  tag,
} from '../../../shared/hardware.js'

// A macro view of the selected server. Request stages are shown on the chip.
export function motherboard(parent) {
  const root = node(parent),
    g = drafting(root),
    rand = seeded(192)
  const fans = [],
    runs = []
  g.box(0, -0.31, 0, 40, 0.58, 43, 0x071722, 0x385777)
  function trace(coords, color) {
    g.wire(
      coords.map(([x, z]) => [x, 0.023, z]),
      color,
    )
  }
  for (let i = 0; i < 36; i++) {
    const x = (i - 17.5) * 0.123
    for (const side of [-1, 1]) {
      const off = side === 1 ? -0.8 : 1.29
      const bend = 4 + (2.2 * i) / 36
      const path = [
        [x, side * 2.7],
        [x, side * bend],
        [x + off, side * (bend + Math.abs(off))],
        [x + off, side * 14],
      ]
      trace(path, i % 4 === 0 ? 0xc76937 : steel)
      if (i % 3 === 1)
        runs.push({
          entry: side === 1,
          move: pulse(
            root,
            path.map(([x, z]) => [x, 0.056, z]),
            0.044,
            0.23,
          ),
        })
      const z = side * (3.41 + 0.51 * Math.sin(i * 1.137))
      g.dot(x, 0.053, z, i % 3 ? FIRE : blue, 0.108)
    }
  }
  for (const s of [-1, 1]) {
    for (let j = -16; j <= 16; j++) {
      const z = j * 0.145,
        x = s * (3 + 0.236 * Math.sin(j))
      trace(
        [
          [s * 2.71, z],
          [x, z],
          [x + s * 0.4, z + 0.4],
          [s * 4.78, z + 0.4],
        ],
        j % 3 === 1 ? HOT : steel,
      )
      g.dot(x + s * 0.4, 0.05, z + 0.4, ICE, 0.077)
    }
    for (let j = 0; j < 3; j++) {
      const x = s * (5.18 + j * 0.65)
      g.box(x, 0.28, 0.3, 0.39, 0.49, 9.7, ink, DIM)
      g.box(x, 1.28, 0.31, 0.125, 1.98, 9.23, 0x143141, steel)
      g.box(x, 2.305, 0.31, 0.171, 0.081, 9.2, j === 0 ? blue : steel, null)
      for (let k = -4; k <= 4; k++) {
        g.box(x - s * 0.068, 1.4, 0.31 + k, 0.12, 1.08, 0.81, ink, DIM)
        for (let n = 0; n < 9; n++)
          g.box(x - s * 0.14, 0.703, 0.31 + k + (n - 4) * 0.084, 0.021, 0.28, 0.037, 0xc39c67, null)
      }
      for (const end of [-1, 1]) g.box(x, 0.57, 0.3 + 4.84 * end, 0.32, 0.89, 0.25, MIST, ICE)
    }
    for (let j = 0; j < 13; j++) {
      const z = -6 + j
      g.drum(s * 4.03, 0.019, z, 0.313, 0.81, 0x193546, MIST)
      g.ring(s * 4.03, 0.84, z, 0.209, DIM)
      g.wire(
        [
          [s * 4.03 - 0.2, 0.85, z],
          [s * 4.03 + 0.2, 0.85, z],
        ],
        ICE,
      )
    }
    for (let j = 0; j < 6; j++) {
      const x = s * (3.9 + j * 1.21)
      for (const z of [-9.85, 9.85]) {
        g.box(x, 1.35, z, 1, 2.65, 4.9, DARK, steel)
        for (let k = -3; k <= 3; k++) g.box(x + k * 0.128, 2.79, z, 0.066, 0.36, 4.76, steel, MIST)
        g.box(x, 1.4, z + 2.46, 0.061, 2.07, 0.02, HOT, null)
      }
    }
    for (const x of [8.55, 13.64]) {
      g.box(s * x, 0.24, 0, 4.1, 0.46, 4.1, NIGHT, DIM)
      fans.push(rotor(root, s * x, 0.534, 0, 1.95, 'xz'))
    }
  }
  for (let i = 0; i < 350; i++) {
    const x = rand() * 35 - 17.5,
      z = rand() * 38 - 19
    if (Math.abs(x) < 7.6 || Math.abs(z) < 3.3) continue
    const h = 0.1 + rand() ** 3 * 2.07
    g.box(
      x,
      h * 0.5,
      z,
      0.32 + rand() * 0.65,
      h,
      0.34 + rand() * 0.81,
      rand() > 0.5 ? ink : DARK,
      steel,
    )
    g.dot(x, h + 0.028, z, rand() > 0.7 ? FIRE : ICE, 0.19)
  }
  // Controller at the end of the bus, aligned with the final traces.
  g.box(1.29, 0.37, -15.46, 6.38, 0.69, 3.7, ink, DIM)
  g.box(1.29, 0.761, -15.46, 6.16, 0.12, 3.46, steel, HOT)
  for (let j = 0; j < 36; j++) {
    const x = 1.29 + (j - 17.5) * 0.123
    g.box(x, 0.139, -13.61, 0.076, 0.252, 0.55, 0xc47643, null)
    g.dot(x, 0.37, -13.584, j % 4 ? FIRE : blue, 0.079)
  }
  tag(root, 'STORAGE', 1.29, 0.525, -13.595, 1.87, 0.269, '#d2f3ff')
  for (let i = 0; i < 4; i++) {
    const r = (i * Math.PI) / 2
    for (let j = 0; j < 28; j++) {
      const u = (j - 13.5) * 0.175
      g.box(
        2.71 * Math.cos(r) + u * Math.sin(r),
        0.18,
        2.71 * Math.sin(r) - u * Math.cos(r),
        i % 2 ? 0.087 : 0.41,
        0.2,
        i % 2 ? 0.41 : 0.087,
        0xce8849,
        null,
      )
    }
  }
  g.box(0, 0.27, 0, 5.36, 0.48, 5.36, NIGHT, MIST)
  g.box(0, 0.57, 0, 5.06, 0.19, 5.06, 0x823512, HOT)
  g.box(0, 0.866, 0, 4.85, 0.43, 4.85, 0x101d28, ICE)
  g.box(0, 1.09, 0, 4.5, 0.041, 4.5, ink, 0x51829f)
  for (let i = 0; i < 4; i++) {
    const r = 2.06 - i * 0.064
    g.wire(
      [
        [-r, 1.13, -r],
        [r, 1.13, -r],
        [r, 1.13, r],
        [-r, 1.13, r],
        [-r, 1.13, -r],
      ],
      i === 0 ? HOT : steel,
    )
  }
  const label = tag(root, 'API', 0, 1.16, 0, 2.62, 1.62, '#fff1db')
  label.rotation.x = -Math.PI / 2
  const cap = tag(root, 'POST  /messages', 0, 1.157, 1.21, 3.32, 0.409)
  cap.rotation.x = -Math.PI / 2
  const validated = tag(root, 'VALIDATED', 0, 1.16, 0, 3.52, 0.801, '#ffab70')
  validated.rotation.x = -Math.PI / 2
  const shine = halo(root, 0, 1.21, 0, 6.32, HOT)
  for (let j = 0; j < 80; j++)
    g.dot(
      rand() * 21 - 10,
      rand() * 6,
      rand() * 17 - 8,
      j % 4 === 0 ? HOT : DIM,
      0.021 + rand() * 0.068,
    )
  g.finish()
  return {
    root,
    update(t) {
      fans.forEach((f, i) => {
        f.rotation.z = t * (i % 2 ? 2 : -3)
      })
      runs.forEach(({ entry, move }, i) => {
        const n = entry ? (t - 4.35 - (i % 6) * 0.061) / 1.37 : (t - 6.53 - (i % 5) * 0.037) / 1.28
        move(n < 0 ? -1 : entry ? 1 - (n % 1) : n % 1)
      })
      const ok = t >= 6.63
      label.visible = !ok
      validated.visible = ok
      shine.material.opacity =
        0.11 + 0.06 * Math.cos(t * 11) + 0.57 * smooth(6.24, 6.58, t) * (1 - smooth(6.6, 6.86, t))
    },
  }
}
