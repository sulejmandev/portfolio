import {
  blue,
  counter,
  DARK,
  DIM,
  drafting,
  ease,
  edge,
  FIRE,
  HOT,
  ICE,
  ink,
  lamp,
  lerp,
  MIST,
  monitor,
  NIGHT,
  node,
  picture,
  room,
  screen,
  seeded,
  sign,
  T,
} from './block.js'
import { cast } from './people.js'

// The two catalogs use the awning colors of their respective stalls.
function catalog(textile) {
  const color = textile ? '#adddff' : '#ffa063'
  const items = textile
    ? [
        ['Woven tote', 16],
        ['Cotton scarf', 10],
      ]
    : [
        ['Handmade bowl', 12],
        ['Ceramic mug', 8],
      ]
  return picture(864, 576, (c, w, h) => {
    c.fillStyle = '#081320'
    c.fillRect(0, 0, w, h)
    c.fillStyle = color
    c.font = 'bold 27px monospace'
    c.fillText(`MARKETPLACE   /   ${textile ? 'TEXTILES' : 'POTTERY'}`, 36, 49)
    c.fillStyle = '#fff'
    c.font = 'bold 48px Space, Arial'
    c.fillText(textile ? 'Loom shop' : 'Clay studio', 34, 112)
    items.forEach(([description, price], i) => {
      c.save()
      c.translate(35 + i * 407, 139)
      c.fillStyle = textile ? '#14283c' : '#2c2021'
      c.fillRect(0, 0, 386, 284)
      c.lineWidth = 6
      c.lineJoin = 'round'
      c.strokeStyle = color
      c.fillStyle = textile ? '#2e5878' : '#844527'
      c.save()
      c.translate(193, 91)
      if (!textile && i === 0) {
        c.beginPath()
        c.ellipse(0, -17, 89, 64, 0, 0, Math.PI)
        c.closePath()
        c.fill()
        c.stroke()
        c.beginPath()
        c.ellipse(0, -17, 89, 18, 0, 0, Math.PI * 2)
        c.fillStyle = '#582e20'
        c.fill()
        c.stroke()
        c.fillStyle = color
        c.fillRect(-34, 44, 68, 10)
      } else if (!textile) {
        c.beginPath()
        c.arc(53, -5, 31, -Math.PI / 2, Math.PI / 2)
        c.stroke()
        c.beginPath()
        c.roundRect(-64, -41, 115, 98, 17)
        c.fill()
        c.stroke()
        c.beginPath()
        c.ellipse(-7, -42, 56, 12, 0, 0, Math.PI * 2)
        c.fillStyle = '#582e20'
        c.fill()
        c.stroke()
        c.fillStyle = color
        c.fillRect(-61, 18, 107, 6)
      } else if (!i) {
        c.beginPath()
        c.arc(0, -19, 40, Math.PI, Math.PI * 2)
        c.stroke()
        c.fillRect(-70, -22, 140, 84)
        c.strokeRect(-70, -22, 140, 84)
        for (let j = -50; j <= 50; j += 25) {
          c.beginPath()
          c.moveTo(j, -19)
          c.lineTo(j - 9, 58)
          c.stroke()
        }
      } else {
        c.rotate(0.36)
        for (const x of [-58, 2]) {
          const y = x < 0 ? -55 : -80
          c.fillRect(x, y, 55, 121)
          c.strokeRect(x, y, 55, 121)
          c.fillStyle = color
          c.fillRect(x, y + 89, 55, 10)
          for (let j = 0; j < 5; j++) c.fillRect(x + j * 12, y + 123, 6, 16)
          c.fillStyle = '#416f92'
        }
      }
      c.restore()
      c.textAlign = 'center'
      c.fillStyle = '#fff'
      c.font = 'bold 36px Space, Arial'
      c.fillText(description, 193, 206, 347)
      c.fillStyle = color
      c.font = 'bold 39px monospace'
      c.fillText(`${price} JD`, 193, 257)
      c.restore()
    })
    c.fillStyle = color
    c.fillRect(35, 454, 794, 84)
    c.fillStyle = '#08121c'
    c.textAlign = 'center'
    c.font = 'bold 36px Space,Arial'
    c.fillText(textile ? '←   Switch to pottery' : 'Switch to textiles   →', 432, 507)
  })
}

function bazaar(scene) {
  const root = room(scene, 84, 'MARKETPLACE', 'I N D E P E N D E N T    S E L L E R S', HOT, 4)
  const g = drafting(root),
    rand = seeded(244)
  // Strings of bulbs cross the street between the two stalls.
  for (let n = 0; n < 4; n++) {
    const pts = []
    for (let i = 0; i <= 30; i++) {
      const x = -7.5 + i * 0.5,
        z = 2.72 - 1.87 * n
      const y = 4.58 - 0.85 * Math.sin((i * Math.PI) / 30) + n * 0.04
      pts.push([x, y, z])
      g.wire(
        [
          [x, y, z],
          [x, y - 0.12, z],
        ],
        edge,
      )
      g.dot(x, y - 0.12, z, i % 4 === 0 ? ICE : FIRE, 0.163)
    }
    g.wire(pts, MIST)
  }
  const merchants = []
  for (const side of [-1, 1]) {
    const u = 3.93 * side,
      c = side < 0 ? HOT : blue
    counter(g, u, -0.53, 5.81, 0.84, 1.25)
    for (let j = -2; j <= 2; j++) {
      const X = u + j * 0.97
      for (let k = 0; k < 5; k++) {
        if (side < 0) {
          const size = 0.11 + rand() * 0.23,
            y = 0.923
          g.drum(X, y, -0.85 + rand() * 0.63, 0.222, size + 0.14, 0x553020, FIRE)
          g.ring(X, 1.02 + size, -0.66, 0.144, HOT)
        } else {
          g.box(
            X,
            0.97 + k * 0.104,
            -0.47,
            0.64,
            0.094,
            0.72,
            k % 2 ? 0x2a4b65 : DARK,
            k % 2 ? MIST : ICE,
          )
        }
        g.box(X, 1.09 + k * 0.392, -4.39, 0.77, 0.277, 0.34, side < 0 ? 0x69351c : 0x193849, c)
      }
    }
    for (const s of [-1, 1]) g.box(u + s * 3.08, 1.62, 0.03, 0.074, 3.21, 0.071, DARK, MIST)
    for (let j = 0; j < 12; j++) {
      const x = u - 2.97 + j * 0.54
      g.box(x, 3.11, -0.67, 0.54, 0.13, 2.96, j % 2 ? ink : side < 0 ? 0x9b3719 : 0x285371, DIM)
      g.box(x, 2.928, 0.831, 0.54, 0.29, 0.065, j % 2 ? NIGHT : c, null)
    }
    const title = side < 0 ? 'P O T T E R Y' : 'T E X T I L E S'
    g.box(u, 2.52, 0.27, 3.41, 0.514, 0.13, ink, c)
    sign(root, title, u, 2.52, 0.35, 3.28, 0.45, side < 0 ? '#ffac67' : '#c1edff')
    for (const j of [-2, -1, 1, 2]) lamp(g, u + j, 2.11, -2.33)
    merchants.push(cast(root, u - side * 0.24, -1.68, -Math.PI / 2, 0.965))
  }
  const buyer = cast(root, 0.52, 1.76, 1.98, 0.985)
  const bag = drafting(root)
  bag.box(0, -0.165, 0, 0.35, 0.39, 0.24, 0x3d2114, FIRE)
  bag.ring(0, 0.071, 0.07, 0.083, FIRE, 0, Math.PI, 'xy')
  const tote = bag.finish()
  // A single shopping terminal shows listings from different catalogs.
  counter(g, 0, 0.05, 1.58, 0.935, 0.79)
  const ui = monitor(root, 0, 1.4, 0.24, 1.14, 0.76, [catalog(false), catalog(true)], 0, 'catalog')
  const windows = []
  for (let i = 0; i < 2; i++) {
    const accent = drafting(root)
    for (let n = 0; n < 30; n++)
      accent.dot((2 * i - 1) * 3.93 - 2.81 + n * 0.19, 0.81, 0.12, i === 0 ? HOT : blue, 0.122)
    windows.push(accent.finish())
  }
  g.finish()
  return (p, t) => {
    const index = p < 11.29 ? 0 : 1
    merchants.forEach((person, i) => {
      person.pose(t + i, false, 0.19, 0.14 * Math.sin(t + i))
      windows[i].visible = index === i
    })
    buyer.body.position.x = lerp(0.72, 1.32, ease(11.46, 11.77, p))
    buyer.pose(t, false, 0.24, 0.13 * Math.sin(t))
    tote.position.copy(buyer.limbs[0].hand.localToWorld(new T.Vector3(0, -6, 0)))
    root.worldToLocal(tote.position)
    ui(index)
  }
}

function rotor(parent, x, y, z, r) {
  const hub = node(parent, x, y, z)
  const g = drafting(hub),
    blades = drafting(hub)
  g.box(0, 0, 0, r * 2.08, r * 2.08, 0.024, NIGHT, DIM)
  for (const [k, c] of [
    [1, ICE],
    [0.92, HOT],
    [0.83, FIRE],
    [0.27, ICE],
  ])
    g.ring(0, 0, 0.017, r * k, c, 0, Math.PI * 2, 'xy')
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 3; j++) {
      const path = []
      for (let n = 0; n < 9; n++) {
        const a = (i * Math.PI * 2) / 9 + n * 0.059 + j * 0.098
        path.push([r * Math.cos(a) * (0.27 + n * 0.07), r * Math.sin(a) * (0.27 + n * 0.07), 0.019])
      }
      blades.wire(path, j === 0 ? ICE : DIM)
    }
  }
  g.finish()
  return blades.finish()
}
function pc(parent, x, y, z, scale) {
  const root = node(parent, x, y, z)
  root.scale.setScalar(scale)
  const g = drafting(root),
    fans = []
  g.box(0, 0.534, 0, 0.773, 1.042, 0.527, ink, ICE)
  g.box(0, 0.82, 0.28, 0.654, 0.364, 0.038, DARK, MIST)
  g.box(0, 0.092, 0.287, 0.756, 0.14, 0.073, NIGHT, MIST)
  for (let i = 0; i < 3; i++) fans.push(rotor(root, 0.222, 0.34 + i * 0.262, 0.312, 0.114))
  fans.push(rotor(root, -0.146, 0.762, 0.33, 0.158))
  for (let j = 0; j < 13; j++)
    g.box(-0.31 + j * 0.027, 0.317, 0.302, 0.008, 0.205, 0.033, DARK, DIM)
  g.box(0, 0.099, 0.336, 0.621, 0.016, 0.012, HOT, null)
  g.finish()
  return fans
}
function workshop(scene) {
  const root = room(scene, 100, 'PC PALEH', 'C O M P O N E N T    E X C H A N G E', blue, 7)
  const g = drafting(root),
    fans = []
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const x = s * (3.39 + j * 0.981)
      g.box(x, 1.08, -3.2, 0.98, 2.16, 0.99, NIGHT, DIM)
      fans.push(...pc(root, x, 2.16, -3.21, 0.94))
      for (let k = 0; k < 3; k++)
        g.box(x, 0.43 + k * 0.62, -2.69, 0.81, 0.49, 0.06, DARK, k === 2 ? HOT : DIM)
    }
    lamp(g, s * 2.25, 2.89, -1.41)
  }
  counter(g, 0, -2.16, 4.62, 0.985, 1.22)
  g.box(0, 1.03, -1.87, 3.66, 0.024, 0.6, ink, DIM)
  for (let j = 0; j < 12; j++)
    g.wire(
      [
        [-1.77, 1.046, -2.14 + j * 0.047],
        [1.77, 1.046, -2.14 + j * 0.047],
      ],
      edge,
    )
  fans.push(...pc(root, -1.69, 1.04, -2.26, 1.15))
  const board = node(root, 0, 0, 0)
  const gpu = drafting(board)
  gpu.box(0, 0, 0, 0.773, 0.276, 0.108, DARK, ICE)
  gpu.box(0, 0.134, 0.066, 0.75, 0.013, 0.009, HOT, null)
  gpu.box(-0.4, 0, 0, 0.018, 0.357, 0.173, DARK, MIST)
  for (let j = 0; j < 26; j++)
    gpu.box(-0.309 + j * 0.016, -0.155, 0, 0.011, 0.037, 0.014, FIRE, null)
  for (let i = -1; i <= 1; i++) fans.push(rotor(board, i * 0.243, 0, 0.072, 0.109))
  gpu.finish()
  const tech = cast(root, -0.52, -2.949, -Math.PI / 2)
  const shopper = cast(root, 1.92, -0.86, 2.52)
  const show = monitor(
    root,
    0.909,
    1.49,
    -2.17,
    1.11,
    0.74,
    [
      screen(
        'PC PALEH    /    PARTS',
        'Graphics card',
        [
          ['Model', 'GX 12 · 12 GB'],
          ['Condition', 'Used'],
          ['Asking price', '175 JD'],
        ],
        'Individual listing',
      ),
    ],
    -0.164,
    'part',
  )
  sign(root, 'P C   P A L E H', 0, 2.59, -9.68, 7, 1.56, '#afdcff')
  g.finish()
  return (p, t) => {
    const lift = ease(12.14, 12.72, p) * (1 - ease(12.85, 13.09, p))
    tech.pose(t, false, 0.34, 0.13 * lift, -0.134)
    shopper.pose(t, false, 0.227, 0, -0.165)
    board.position.set(-0.604 + 0.218 * lift, 1.137 + 0.156 * lift, -2.327 - 0.046 * lift)
    board.rotation.set(-1.571 + 1.341 * lift, 0.15 + 0.14 * lift, 0)
    fans.forEach((fan, i) => {
      fan.rotation.z = (i % 2 ? -1 : 1) * t * 1.35
    })
    show(0)
  }
}
export function market(scene) {
  const market = bazaar(scene),
    store = workshop(scene)
  return (p, t) => {
    market(p, t)
    store(p, t)
  }
}
