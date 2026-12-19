import {
  blue,
  chair,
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
  MIST,
  monitor,
  NIGHT,
  node,
  panel,
  picture,
  room,
  screen,
  seeded,
  sign,
} from './block.js'
import { cast } from './people.js'

const tau = 2 * Math.PI

function broadcast(id, live) {
  return picture(800, 450, (c, w, h) => {
    c.fillStyle = '#030918'
    c.fillRect(0, 0, w, h)
    const col = id % 2 ? '#ff8644' : '#64d7ff'
    c.fillStyle = col
    c.textAlign = 'center'
    if (!live) {
      c.font = 'bold 44px monospace'
      c.fillText(`STATION  0${id}`, 400, 140)
      c.font = 'bold 114px Space,Arial'
      c.fillText('READY', 400, 287)
      c.fillRect(305, 339, 190, 5)
      return
    }
    const sky = c.createLinearGradient(0, 0, 0, 268)
    sky.addColorStop(0, '#04091c')
    sky.addColorStop(1, id % 2 ? '#6b2b40' : '#143f71')
    c.fillStyle = sky
    c.fillRect(0, 0, w, 266)
    for (let j = 0; j < 21; j++) {
      const dx = Math.sqrt(106 ** 2 - (j * 10 - 100) ** 2)
      c.fillStyle = j < 9 ? '#ffcb87' : col
      c.fillRect(w / 2 - dx, 60 + j * 10, dx * 2, 8)
    }
    const rand = seeded(id + 299)
    for (let j = 0; j < 28; j++) {
      const x = rand() * w,
        y = 276 - rand() * 119
      c.fillStyle = '#061021'
      c.fillRect(x, y, 34, h - y)
      c.strokeStyle = '#3b5979'
      c.strokeRect(x, y, 34, h - y)
    }
    c.fillStyle = '#071324'
    c.fillRect(0, 266, w, 184)
    c.strokeStyle = col
    c.lineWidth = 2
    for (let j = -6; j <= 6; j++) {
      c.beginPath()
      c.moveTo(400 + 18 * j, 266)
      c.lineTo(400 + 191 * j, 450)
      c.stroke()
    }
    for (let j = 0; j < 10; j++) c.fillRect(0, 266 + j * j * 1.96, 800, 1)
    c.fillStyle = '#fff'
    c.font = 'bold 26px monospace'
    c.fillText(`0${id}    /    SESSION ACTIVE`, 400, 42)
  })
}

function lounge(scene) {
  const root = room(scene, 116, 'CASH STATION', 'C O N S O L E    L O U N G E', blue, 5)
  const g = drafting(root),
    booths = [],
    gamers = []
  for (let j = 0; j < 4; j++) {
    const x = (j - 1.5) * 3.48
    g.box(x, 1.94, -5.01, 3.34, 3.82, 0.17, ink, DIM)
    for (const s of [-1, 1])
      g.box(x + s * 1.66, 1.88, -4.8, 0.043, 3.74, 0.076, j % 2 ? HOT : blue, null)
    const set = monitor(root, x, 2.26, -4.81, 2.95, 1.83, [
      broadcast(j + 1, false),
      broadcast(j + 1, true),
    ])
    booths.push(set)
    counter(g, x, -4.31, 3.08, 0.797, 0.94)
    g.box(x - 1.15, 1.115, -4.17, 0.25, 0.57, 0.48, ink, ICE)
    for (let k = 0; k < 6; k++)
      g.box(x - 1.15, 1.24 - 0.045 * k, -3.914, 0.18, 0.012, 0.018, DIM, null)
    g.dot(x - 1.16, 0.934, -3.91, blue, 0.046)
    // A seated player faces the screen, with a controller between both hands.
    chair(root, x, -2.57, Math.PI / 2)
    const player = cast(root, x, -2.57, Math.PI / 2)
    gamers.push(player)
    g.box(x, 0.807, -2.97, 0.26, 0.104, 0.152, NIGHT, MIST)
    for (const s of [-1, 1]) g.dot(x + 0.084 * s, 0.861, -2.951, j % 2 ? HOT : blue, 0.025)
    for (let n = 0; n < 4; n++)
      g.box(x, 4.19, -4.6 + n * 0.87, 3.21, 0.038, 0.048, j % 2 ? HOT : blue, null)
  }
  counter(g, -1.4, 0.03, 3.55, 0.89, 0.77)
  g.box(-0.91, 1.019, 0.012, 0.14, 0.246, 0.093, DIM, MIST)
  const pos = monitor(
    root,
    -0.91,
    1.452,
    0.153,
    1.161,
    0.774,
    [
      screen(
        'CASH STATION    /    POS',
        'Station 02',
        [
          ['Console', 'Ready'],
          ['Time', '00:00'],
          ['Register', 'Open'],
        ],
        'Start session',
        '#98d9ff',
      ),
      screen(
        'CASH STATION    /    POS',
        'Station 02',
        [
          ['Console', 'Running'],
          ['Time', '00:30'],
          ['Balance', '2 JD'],
        ],
        'End session & pay',
      ),
      screen(
        'CASH STATION    /    POS',
        'Receipt  02',
        [
          ['Console', 'Stopped'],
          ['Time', '00:30'],
          ['Paid', '2 JD'],
        ],
        'Payment recorded',
        '#98e9dc',
      ),
    ],
    0,
    'register',
  )
  const host = cast(root, -2.62, -0.01, -0.32)
  const register = drafting(root)
  register.box(-1.94, 1.001, 0.14, 0.62, 0.13, 0.378, DARK, MIST)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 8; j++)
      register.box(
        -2.182 + j * 0.066,
        1.085,
        0.01 + i * 0.078,
        0.054,
        0.026,
        0.059,
        i === 3 && j === 7 ? HOT : edge,
        DIM,
      )
  register.finish()
  sign(root, 'CASH  STATION', -1.4, 0.49, 0.427, 2.65, 0.43, '#a5dfff')
  g.finish()
  return (p, t) => {
    const status = p < 14.09 ? 0 : p < 14.62 ? 1 : 2
    pos(status)
    booths.forEach((set, i) => {
      set(i === 1 ? +(status === 1) : +(i !== 3))
      gamers[i].pose(t + i, true, 0.31, 0.044 * Math.sin(t * 2.22 + i), -0.101)
    })
    // biome-ignore lint/suspicious/noApproximativeNumericConstant: This is a tuned animation frequency.
    host.pose(t, false, 0.31, 0.166 * Math.sin(t * 1.414), -0.16)
  }
}

function playingCard(rank, suit, back = false) {
  return picture(222, 316, (c, w, h) => {
    const warm = suit === '♥' || suit === '♦'
    c.fillStyle = back ? '#183044' : '#f5efe0'
    c.fillRect(0, 0, w, h)
    c.lineWidth = 5
    c.strokeStyle = back ? '#7ad7f7' : '#394e61'
    c.strokeRect(5, 5, w - 10, h - 10)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    if (back) {
      c.strokeStyle = '#7da5ba'
      c.lineWidth = 2
      for (let n = 0; n < 9; n++)
        c.strokeRect(15 + n * 9, 20 + n * 9, w - 30 - n * 18, h - 40 - n * 18)
    } else {
      c.fillStyle = warm ? '#e24721' : '#09182b'
      c.font = '136px serif'
      c.fillText(suit, 111, 158)
      for (let i = 0; i < 2; i++) {
        c.font = 'bold 45px monospace'
        c.fillText(rank, 41, 41)
        c.font = '37px serif'
        c.fillText(suit, 41, 84)
        c.translate(w, h)
        c.rotate(Math.PI)
      }
    }
  })
}

function table(scene) {
  const root = room(scene, 132, 'BSS', 'B A L O O T    C L U B', HOT, 3)
  const g = drafting(root)
  for (const x of [-6, -3, 3, 6])
    for (let j = 0; j < 2; j++) {
      const z = -2.52 - j * 3.62
      g.drum(x, 0.02, z, 0.17, 0.74, DARK, MIST)
      g.drum(x, 0.76, z, 0.84, 0.066, ink, DIM)
      lamp(g, x, 2.49, z)
      for (let k = 0; k < 3; k++)
        g.drum(x + 0.4 * Math.sin(k * 2), 0.82, z + 0.4 * Math.cos(k * 2), 0.065, 0.146, DARK, FIRE)
    }
  for (let x = -3; x <= 3; x++)
    g.box(x * 0.41, 2.2, -9.533, 0.062, 3.49, 0.04, x % 2 === 0 ? HOT : ICE, null)
  sign(root, 'B A L O O T', 0, 2.31, -9.43, 6.36, 1.19, '#ff985c')
  const group = node(root, 0, 0, -2.22),
    surface = drafting(group)
  surface.drum(0, 0.025, 0, 0.55, 0.71, DARK, DIM)
  surface.drum(0, 0.71, 0, 1.021, 0.095, 0x0d1f2a, MIST)
  surface.drum(0, 0.808, 0, 0.94, 0.009, 0x0d3030, edge)
  for (const r of [0.461, 0.476, 0.907, 0.928])
    surface.ring(0, 0.824, 0, r, r < 0.5 ? 0x426168 : 0xb7976a)
  const people = [],
    cards = [],
    back = playingCard('', '', true)
  for (let i = 0; i < 4; i++) {
    const a = (tau * i) / 4,
      x = Math.sin(a) * 1.27,
      z = Math.cos(a) * 1.27,
      yaw = a + Math.PI / 2
    const person = cast(group, x, z, yaw, 0.986)
    people.push(person)
    chair(group, x, z, yaw)
    const side = i % 2 ? blue : HOT
    surface.ring(0, 0.827, 0, 0.97, side, Math.PI / 2 - a - 0.554, Math.PI / 2 - a + 0.554)
    const place = node(group, 0, 0, 0)
    place.rotation.y = a
    const marker = sign(
      place,
      i % 2 ? 'TEAM B' : 'TEAM A',
      0,
      0.843,
      0.553,
      0.421,
      0.096,
      i % 2 ? '#95d9ff' : '#ff824b',
      '#071c22',
    )
    marker.rotation.x = -Math.PI / 2
    for (let n = -2; n <= 2; n++) {
      const card = panel(place, back, n * 0.082, 0.839 + n * 0.0011, 0.759, 0.133, 0.191)
      card.rotation.set(-Math.PI / 2, -n * 0.141, 0, 'YXZ')
    }
    const face = panel(
      place,
      playingCard(['A', '10', 'J', 'K'][i], ['♠', '♦', '♠', '♥'][i]),
      0,
      0.857,
      0.316,
      0.181,
      0.257,
    )
    cards.push(face)
    for (let j = 0; j < 5; j++)
      surface.dot(
        Math.sin(a + j * 0.036 - 0.072),
        0.818,
        Math.cos(a + j * 0.036 - 0.072),
        side,
        0.021,
      )
  }
  const tabletop = node(group, 0, 0.828, 0)
  tabletop.userData.action = 'table'
  tabletop.rotation.x = -Math.PI / 2
  surface.finish()
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5
    lamp(g, Math.sin(a) * 2.69, 3.26, -2.22 + Math.cos(a) * 2.69)
  }
  g.finish()
  return (p, t) => {
    cards.forEach((card, i) => {
      const k = ease(16.083 + i * 0.109, 16.253 + i * 0.109, p)
      const wave = Math.sin(Math.PI * k)
      const player = people[i]
      player.pose(t * 0.61 + i, true, 0.307, 0.194 * wave, -0.142 - 0.14 * wave)
      card.position.set(
        0.064 + 0.041 * Math.sin(k * Math.PI),
        0.85 + 0.237 * wave + 0.0016 * i,
        0.774 - k * 0.52,
      )
      card.rotation.set(-Math.PI / 2 - 0.4 * wave, 0.13 * (i % 2 ? 1 : -1) * k, 0, 'YXZ')
      card.visible = k > 0.01
    })
  }
}

export function night(scene) {
  const pos = lounge(scene),
    cards = table(scene)
  return (p, t) => {
    pos(p, t)
    cards(p, t)
  }
}
