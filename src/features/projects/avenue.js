import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { sites } from '../../content/projects.ts'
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
} from '../../shared/drawing.js'
import { faceZ, siteAt, storefront } from './fronts.js'

const asphalt = 0x09101b,
  jet = 0x070d14,
  cool = 0x6a8497,
  steel = 0x35495c
const tau = 2 * Math.PI
export function node(parent, x = 0, y = 0, z = 0) {
  const n = new T.Group()
  parent.add(n)
  n.position.set(x, y, z)
  return n
}
export function picture(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function panel(parent, map, x, y, z, w, h, rot = 0) {
  const face = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: T.FrontSide }),
  )
  face.position.set(x, y, z)
  face.rotation.y = rot
  parent.add(face)
  return face
}
export function type(text, color = '#f4f4ed', background = '', weight = 700) {
  return picture(1024, 192, (c, w, h) => {
    if (background) {
      c.fillStyle = background
      c.fillRect(0, 0, w, h)
    }
    c.fillStyle = color
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.font = `${weight} 163px Space, Arial, sans-serif`
    c.fillText(text, w / 2, h / 2 + 4, w * 0.967)
  })
}
function poster(which) {
  return picture(448, 832, (c, w, h) => {
    c.fillStyle = '#09121f'
    c.fillRect(0, 0, w, h)
    c.save()
    c.translate(w / 2, 324)
    c.strokeStyle = which ? '#ff743b' : '#deeafa'
    c.lineWidth = 2.4
    for (let i = 0; i < 38; i++) {
      c.beginPath()
      c.ellipse(0, 0, 62 + Math.sin(i * 0.1) * 25, 245 - i * 2, 0.16 + i * 0.068, 0, tau)
      c.stroke()
    }
    c.restore()
    c.fillStyle = which ? '#ff8853' : '#bcdcfb'
    c.font = 'bold 26px monospace'
    c.fillText('IRBID     /     LIVE', 31, 53)
    c.fillStyle = '#f6f1e7'
    c.font = 'bold 80px Space, Arial'
    c.fillText(which ? 'NIGHT' : 'SOUND', 28, 639, w - 56)
    c.fillText(which ? 'SESSIONS' : 'IN MOTION', 28, 722, w - 56)
    c.fillStyle = '#ff8246'
    c.fillRect(32, 758, 390, 4)
    c.font = 'bold 22px monospace'
    c.fillText('DOORS  19.30    /    20.00', 31, 802, w - 54)
  })
}
function theater(parent) {
  const g = drafting(parent),
    rand = seeded(52),
    wings = []
  // A recessed, open hall behind a stepped facade. Performers and beams
  // are physically behind the sliding entry and visible from the street.
  g.box(0, 11.54, -14.5, 24, 11, 15, jet, cool)
  g.box(0, 3, -23, 24, 6, 0.5, NIGHT, cool)
  g.box(0, -0.25, -15, 24, 0.5, 16, 0x111725, DIM)
  for (const s of [-1, 1]) {
    g.box(8.81 * s, 3, -14.6, 6.3, 6, 15.2, NIGHT, cool)
    g.box(s * 5.66, 3, -14.68, 0.2, 6, 15, 0x121b2b, MIST)
    for (let j = 0; j < 12; j++) {
      const z = -7.2 - j * 1.16
      g.box(s * 5.42, 3, z, 0.14, 5.8, 0.11, j % 3 ? 0xa04a2f : FIRE, null)
      if (s === 1) g.box(0, 5.89, z, 10.9, 0.06, 0.085, j % 3 ? 0x99412a : HOT, null)
    }
    for (let i = 0; i < 3; i++) {
      const x = s * (11.41 - i * 0.45)
      g.box(x, 9.26, -6.86, 0.35, 18.51 - i * 1.02, 0.71, DARK, MIST)
      g.box(x, 10.3, -6.47, 0.066, 14.25 - i, 0.04, i === 1 ? FIRE : HOT, null)
    }
    for (let j = 0; j < 10; j++) {
      const x = s * (5.21 + j * 0.5)
      g.box(x, 11.53, -6.77, 0.21, 10.98, 0.47, 0x1c2b3e, DIM)
      if (j % 2 === 0)
        g.wire(
          [
            [x, 7.25, -6.51],
            [x, 16.9, -6.51],
          ],
          MIST,
        )
    }
    for (let j = 0; j < 2; j++) {
      const x = s * (6.96 + j * 2.37)
      g.box(x, 2.23, -6.83, 2.15, 3.73, 0.39, DARK, FIRE)
      panel(parent, poster((j + (s > 0 ? 1 : 0)) % 2), x, 2.23, -6.611, 1.97, 3.53)
    }
    for (let i = 0; i < 4; i++) {
      const x = s * (5.62 - i * 0.18)
      g.box(x, 2.25, -6.69, 0.079, 4.5, 0.25, i === 0 ? FIRE : RUST, null)
      for (let n = 0; n < 24; n++) g.dot(x, 0.16 + n * 0.18, -6.54, FIRE, 0.066)
    }
    for (const x of [2.23, 4.84]) {
      g.box(x * s, 2.2, -6.92, 0.16, 4.4, 0.33, 0x362315, FIRE)
    }
    for (let k = 0; k < 2; k++) {
      const x = s * (3.54 + k * 1.2 - 0.6)
      g.box(x, 1.98, -6.94, 1.16, 3.94, 0.09, 0x102237, cool)
      g.box(x, 1.37, -6.85, 1.08, 0.07, 0.09, MIST, null)
      g.box(x, 2.75, -6.85, 1.08, 0.05, 0.09, MIST, null)
    }
    const door = node(parent),
      a = drafting(door)
    a.box(0, 2, -6.97, 2.17, 4, 0.09, 0x162535, FIRE)
    for (const u of [-0.91, 0.91]) a.box(u, 1.48, -6.86, 0.037, 0.8, 0.035, FIRE, null)
    a.box(0, 1.16, -6.85, 2.17, 0.05, 0.06, cool, null)
    a.finish()
    wings.push({ door, s })
  }
  for (let j = 0; j < 5; j++) {
    const y = 16.9 + j * 0.5
    g.box(0, y, -9.89, 20.91 - j * 3.33, 0.49, 6.08, NIGHT, MIST)
    g.box(0, y + 0.155, -6.81, 20.7 - j * 3.31, 0.06, 0.09, j === 4 ? HOT : cool, null)
  }
  for (let j = -7; j <= 7; j++) g.box(j * 0.57, 12.4, -6.74, 0.132, 8.9, 0.46, 0x4c6579, null)
  const crest = picture(544, 544, (c, w, h) => {
    c.fillStyle = '#0a0d13'
    c.fillRect(0, 0, w, h)
    c.translate(272, 272)
    c.strokeStyle = '#ff9049'
    c.lineWidth = 3.2
    for (let i = 0; i < 38; i++) {
      c.rotate(tau / 38)
      c.beginPath()
      c.moveTo(0, 45)
      c.lineTo(24, 176)
      c.lineTo(-5, 239)
      c.stroke()
    }
    c.fillStyle = '#ff7940'
    c.beginPath()
    c.arc(0, 0, 36, 0, tau)
    c.fill()
  })
  g.box(0, 12.64, -6.36, 5.67, 5.67, 0.4, NIGHT, MIST)
  panel(parent, crest, 0, 12.64, -6.15, 5.57, 5.57)
  // Projecting marquee and individual tungsten lamps.
  g.box(0, 5.34, -5.66, 20.48, 1.68, 3.8, 0x321813, 0xff9959)
  g.box(0, 5.34, -3.712, 20.33, 1.42, 0.08, 0x100f17, FIRE)
  for (const s of [-1, 1]) {
    g.box(0, 5.34 + s * 0.91, -5.51, 20.85, 0.115, 4.21, HOT, FIRE)
    for (let j = 0; j < 87; j++) g.dot(-10.2 + j * 0.237, 5.34 + s * 0.624, -3.613, FIRE, 0.145)
  }
  for (let i = 0; i < 45; i++)
    for (let j = 0; j < 6; j++) g.dot(-10 + i * 0.455, 4.393, -3.7 - j * 0.56, FIRE, 0.16)
  for (let j = 0; j < 4; j++) g.box(0, 4.41, -3.9 - j * 0.77, 19.95, 0.029, 0.082, FIRE, null)
  const marquee = type(
    'N I G H T    S E S S I O N S    •    L I V E    I N    I R B I D    •    2 0 : 0 0',
    '#ffe0b1',
  )
  panel(parent, marquee, 0, 5.34, -3.643, 17.9, 0.58)
  g.box(0, 7.64, -6.36, 14.8, 2.97, 1.16, 0x111723, cool)
  for (let j = 0; j < 6; j++)
    g.wire(
      [
        [-7.27, 6.48 + j * 0.48, -5.74],
        [7.27, 6.48 + j * 0.48, -5.74],
      ],
      0x603323,
    )
  const sign = picture(1644, 330, (c, w) => {
    c.textAlign = 'center'
    c.fillStyle = '#ffa165'
    c.font = '700 270px Space,Arial'
    c.shadowBlur = 36
    c.shadowColor = '#ff5c0e'
    c.fillText('e-shobak', w * 0.5, 244, w * 0.94)
    c.fillStyle = '#ffd4a7'
    c.fillText('e-shobak', w * 0.5, 244, w * 0.94)
  })
  panel(parent, sign, 0, 7.69, -5.7, 14.6, 2.93).userData.lettering = true
  g.box(0, 0.43, -19.93, 10, 1.02, 4.65, DARK, HOT)
  g.box(0, 1.42, -19.41, 3.14, 1.18, 1.6, NIGHT, ICE)
  for (let i = 0; i < 26; i++) {
    const y = 1.4 + i * 0.145,
      w = 2 * Math.sqrt(Math.max(0, 3.75 - (y - 3.19) ** 2))
    g.box(0, y, -21.3, w, 0.088, 0.11, i < 12 ? HOT : FIRE, null)
  }
  for (let i = 0; i < 139; i++) {
    const x = (rand() - 0.5) * 9.97,
      y = 1.35 + rand() * 0.64,
      z = -17.4 + rand() * 6.91
    if (Math.abs(x) < 1.36 && z > -15) continue
    g.dot(x, y, z, rand() > 0.19 ? MIST : HOT, 0.104)
    g.dot(x, y + 0.26, z, HOT, 0.053)
    if (i % 3 === 0) {
      const dx = rand() - 0.5
      g.wire(
        [
          [x, y - 0.29, z],
          [x + dx, y + 0.47, z],
        ],
        DIM,
      )
      g.dot(x + dx, y + 0.47, z, FIRE, 0.103)
    }
  }
  const lights = []
  for (let i = 0; i < 7; i++) {
    const n = node(parent, (i - 3) * 1.48, 5.61, -19.3)
    const beam = new T.Mesh(
      new T.ConeGeometry(1.14, 9.4, 19, 1, true),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: { color: { value: new T.Color(i % 2 ? 0xff8024 : 0x8cc6ff) } },
        vertexShader:
          'varying float p;void main(){p=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying float p;uniform vec3 color;void main(){gl_FragColor=vec4(color*(.036+.178*p)*smoothstep(0.,.24,p),1.);}',
      }),
    )
    beam.position.y = -4.7
    n.add(beam)
    lights.push(n)
    g.dot(n.position.x, 5.58, -19.22, i % 2 ? FIRE : ICE, 0.39)
  }
  g.finish()
  return (t, opening) => {
    lights.forEach((n, i) => {
      n.rotation.set(
        -0.98 + 0.22 * Math.sin(t * 1.2 + i),
        0.43 * Math.sin(i + t),
        0.46 * Math.cos(i * 1.3 + t * 0.85),
      )
    })
    for (const { door, s } of wings) door.position.x = (1.095 + 2.25 * opening) * s
  }
}

// Nearby façades are illustrative. The wider road pattern and building
// silhouettes use the Irbid portion of the same map as the studio.
export function district(parent, data) {
  const rand = seeded(4511),
    g = drafting(parent),
    anchors = []
  const hill = (x, z) =>
    Math.max(0, Math.hypot(x, z) - 145) * (0.013 + 0.009 * Math.sin(0.005 * x + 0.008 * z))
  function center(p) {
    let x = 0,
      z = 0
    for (let i = 0; i < p.length; i += 2) {
      x += p[i]
      z += p[i + 1]
    }
    return [(2 * x) / p.length, (2 * z) / p.length]
  }
  for (const [H, p] of data.buildings) {
    const [x, z] = center(p),
      distance = Math.hypot(x, z)
    if ((Math.abs(x) < 178 && Math.abs(z) < 86) || distance > 1020) continue
    const base = hill(x, z),
      top = base + (H || 5 + rand() * 22)
    let minX = 1e4,
      maxX = -1e4,
      minZ = 1e4,
      maxZ = -1e4
    for (let i = 0; i < p.length; i += 2) {
      minX = Math.min(minX, p[i])
      maxX = Math.max(maxX, p[i])
      minZ = Math.min(minZ, p[i + 1])
      maxZ = Math.max(maxZ, p[i + 1])
    }
    const w = Math.min(42, (maxX - minX) * 0.76),
      d = Math.min(43, (maxZ - minZ) * 0.76)
    if (w < 4 || d < 4) continue
    g.box(x, top / 2 - 1, z, w, top + 2, d, 0x0b131e, 0x405364)
    for (let i = 0; i < Math.min(20, top / 3); i++) {
      const y = top - 1 - i * 3.13
      if (H > 40)
        g.wire(
          [
            [x - w / 2, y, z - d / 2],
            [x - w / 2, y, z + d / 2],
            [x + w / 2, y, z + d / 2],
            [x + w / 2, y, z - d / 2],
          ],
          0x263948,
        )
      const side = z < 0 ? 1 : -1
      if (rand() > 0.4)
        g.dot(
          x + (rand() - 0.5) * w,
          y,
          z + side * (d / 2 + 0.07),
          rand() > 0.51 ? FIRE : ICE,
          0.78,
        )
    }
    if (H > 40) g.dot(x, top + 1, z, HOT, 2.2)
  }
  for (const [rank, p] of data.roads) {
    const [cx, cz] = center(p)
    if (Math.hypot(cx, cz) > 1250) continue
    for (let i = 0; i < p.length - 2; i += 2) {
      const x = p[i],
        z = p[i + 1],
        u = p[i + 2],
        v = p[i + 3]
      if (Math.abs(x) < 164 && Math.abs(z) < 70) continue
      g.wire(
        [
          [x, hill(x, z) + 0.12, z],
          [u, hill(u, v) + 0.12, v],
        ],
        rank >= 3 ? 0xa4b3b9 : 0x2f4255,
      )
      const count = Math.min(65, Math.ceil(Math.hypot(x - u, z - v) / (rank >= 3 ? 4 : 12)))
      for (let j = 0; j < count; j++) {
        const X = x + ((u - x) * j) / count,
          Z = z + ((v - z) * j) / count,
          Y = hill(X, Z) + 0.38
        g.dot(X, Y, Z, rand() > 0.53 ? FIRE : ICE, rank >= 3 ? 0.88 : 0.58)
        if (Math.hypot(X, Z) < 490) anchors.push(X, Y, Z)
      }
    }
  }
  // The avenue replaces the innermost map segments. Let some of the
  // particles land directly on the two rows of lights beside its traffic.
  for (let i = -50; i <= 50; i++) {
    for (const z of [-0.64, 10.05]) anchors.push(3 * i, 0.36, z)
  }
  const group = g.finish()
  return { anchors, group }
}

function shops(parent) {
  const g = drafting(parent),
    rand = seeded(2565)
  const shopNames = [
    'STUDIO',
    'BUNN',
    'IRBID',
    'AL BALAD',
    'COFFEE',
    'KIOSK',
    'BAKERY',
    'MARKET',
    'RECORDS',
    'LATE NIGHT',
    'DINER',
    'CAFE 24',
  ]
  const signage = shopNames.map((s, i) => type(s, i % 2 ? '#acbcc9' : '#e2efff'))
  for (const [side, z] of [
    [1, -7],
    [-1, 16],
  ]) {
    for (let k = -9; k <= 9; k++) {
      const x = k * 16 + Math.sign(k) * 4
      const site = siteAt(x)
      // Occupy the opposing plot with a regular apartment block. The
      // water depot reuses the street-level facade of its building.
      if (site && faceZ(site) === z && site.id !== 'badna-mi') continue
      const w = k === 0 ? 23.74 : 15.7,
        h = k % 4 === 0 ? 52 : 11 + Math.floor(rand() * 12) * 3.55
      const c = z - side * 8
      g.box(x, h / 2, c, w, h, 16, rand() > 0.5 ? 0x121c26 : 0x0c1522, 0x445564)
      const outside = z + side * 0.19
      g.box(x, h + 0.35, c, 14, 0.61, 15, NIGHT, DIM)
      g.box(x + 1, h + 1.6, c - 2, 5, 2.5, 3, DARK, DIM)
      for (let u = 0; u < 3; u++)
        g.box(x + 3 * u - 4, h + 1, c + 4.4, 2.33, 0.89, 2.24, asphalt, DIM)
      if (k % 3 === 1) {
        g.wire(
          [
            [x, h, c],
            [x, h + 7, c],
          ],
          MIST,
        )
        g.dot(x, h + 7, c, HOT, 1.25)
      }
      for (let j = 0; j < (h - 6.6) / 3.36; j++) {
        const y = 6.3 + j * 3.36
        const rail = k % 3 === 0
        g.box(x, y - 1.38, outside, w, 0.13, 0.68, 0x1b293a, steel)
        for (let i = 0; i < 6; i++) {
          const X = x - 6.31 + 2.51 * i
          const color = rand() > 0.75 ? (rand() > 0.45 ? 0x4d392f : 0x334a62) : 0x080e17
          g.box(X, y, outside, 1.79, 1.87, 0.12, color, 0x455a71)
          g.wire(
            [
              [X, y - 0.93, z + 0.275 * side],
              [X, y + 0.93, z + 0.275 * side],
            ],
            steel,
          )
          if (rand() > 0.62)
            g.box(
              X,
              y + 0.68,
              z + 0.28 * side,
              1.49,
              0.041,
              0.02,
              rand() < 0.6 ? 0xbc845b : 0x90a5b4,
              null,
            )
        }
        if (rail) {
          g.box(x, y - 1.31, outside, 13.7, 0.16, 1.81, 0x0e1a27, steel)
          g.box(x, y - 0.47, z + side * 1.18, 13.6, 0.035, 0.04, DIM, null)
          for (let j = -12; j <= 12; j++)
            g.wire(
              [
                [x + j * 0.56, y - 1.27, z + side * 1.18],
                [x + j * 0.56, y - 0.47, z + side * 1.18],
              ],
              steel,
            )
        }
      }
      for (let n = 0; n < 2; n++) {
        const X = x - 3.91 + 7.82 * n,
          d = (k * 2 + n + 24 + (side === 1 ? 0 : 3)) % 12
        const tint = d % 4 === 0 ? 0x473020 : 0x16242f
        g.box(X, 2, outside, 7.42, 3.96, 0.45, tint, DIM)
        for (let b = -2; b <= 2; b++)
          g.box(X + b * 1.44, 1.72, z + side * 0.48, 0.06, 3.44, 0.08, NIGHT, MIST)
        for (let j = 0; j < 3; j++)
          g.box(X, 0.42 + 0.49 * j, z + side * 0.44, 6.85, 0.073, 0.08, DIM, null)
        g.box(X, 3.83, z + side * 0.45, 7.36, 0.85, 0.48, jet, d % 2 ? steel : MIST)
        g.box(X, 3.27, z + side * 0.78, 7.5, 0.14, 1.16, DARK, DIM)
        g.box(X, 3.19, z + side * 1.28, 7.2, 0.038, 0.08, d % 3 ? ICE : HOT, null)
        if (!(site?.id === 'badna-mi' && side === 1))
          panel(parent, signage[d], X, 3.83, z + side * 0.73, 4.83, 0.64, side === 1 ? 0 : Math.PI)
        for (let j = 0; j < 41; j++) {
          const col = rand() > 0.7 ? 0x816344 : 0x394a5a
          g.box(
            X + rand() * 6.8 - 3.4,
            0.61 + Math.floor(rand() * 3) * 0.48,
            z + side * 0.44,
            0.12 + rand() * 0.15,
            0.28,
            0.02,
            col,
            null,
          )
        }
      }
    }
  }
  for (const z of [-38, -65, 48, 73])
    for (let i = -7; i <= 7; i++) {
      const h = 9 + rand() ** 2 * 65,
        x = i * 21 + rand() * 4
      g.box(x, h / 2, z, 18, h, 20, asphalt, DIM)
      for (let j = 1; j < h / 3.5; j++) {
        const y = j * 3.45
        g.wire(
          [
            [x - 9, y, z - 10],
            [x - 9, y, z + 10],
            [x + 9, y, z + 10],
            [x + 9, y, z - 10],
            [x - 9, y, z - 10],
          ],
          steel,
        )
        for (let n = 0; n < 5; n++) {
          const X = x - 7.8 + n * 3.54
          if (rand() > 0.75)
            g.box(
              X,
              y - 0.72,
              z - Math.sign(z) * 10.03,
              1.8,
              0.49,
              0.054,
              rand() > 0.5 ? 0xb89666 : 0x7692a5,
              null,
            )
          if (rand() > 0.61)
            g.box(
              x - 9.05,
              y - 1,
              z + n * 3 - 6,
              0.11,
              0.53,
              1.74,
              rand() > 0.4 ? 0x556b82 : 0xc18659,
              null,
            )
        }
      }
    }
  for (const s of [-1, 1]) {
    const z = s === 1 ? -2.07 : 11.77
    for (let i = -8; i < 10; i++) {
      const x = i * 16 + (s === 1 ? 10 : 1)
      if ((x >= 25 && x < 144) || Math.abs(x) < 20 || x === -22) continue
      g.box(x, 3.04, z, 0.099, 6.08, 0.099, NIGHT, cool)
      g.box(x, 0.35, z, 0.29, 0.71, 0.29, NIGHT, DIM)
      g.box(x, 5.97, z + s * 0.86, 0.11, 0.12, 1.9, steel, MIST)
      g.box(x, 5.86, z + s * 1.69, 0.43, 0.11, 1.12, ICE, null)
      g.dot(x, 5.77, z + s * 1.69, 0xa4dfff, 0.81)
      if (i % 2 === 0) g.box(x, 3.71, z, 0.89, 1.55, 0.094, 0x0a131e, HOT)
      if (i % 3 !== 0 && x !== 26) {
        const X = x + 4.8
        g.box(X, 0.22, z, 0.9, 0.44, 2, DARK, DIM)
        g.box(X, 1.18, z, 0.16, 2.39, 0.17, DARK, steel)
        for (let j = 0; j < 420; j++) {
          const a = rand() * tau,
            k = rand(),
            r = Math.sqrt(rand()) * 1.42 * Math.sin(k * Math.PI)
          g.dot(
            X + Math.sin(a) * r,
            1.95 + k * 3.12,
            z + Math.cos(a) * r,
            rand() > 0.3 ? 0x637e79 : 0x445a4d,
            0.052,
          )
        }
      }
    }
  }
  for (let x = -8; x <= 9; x += 1.68) {
    if (Math.abs(x) < 1.4) continue
    g.box(x, 0.38, -1.89, 0.11, 0.76, 0.11, NIGHT, DIM)
    g.box(x, 0.67, 10.89, 0.125, 0.08, 0.125, HOT, null)
  }
  g.finish()
}

// Projecting signs can be read while looking along the avenue, before
// the camera rounds a corner to see the full canopy.
function pavementSigns(scene) {
  for (const [index, site] of sites.entries()) {
    const x = site.x - (index === 0 ? 11.55 : 7.05),
      side = site.right ? -1 : 1
    const y = index === 0 ? 9.48 : 4.9,
      z = faceZ(site)
    const root = node(scene, x, y, z)
    root.userData.shop = site
    const sign = drafting(root)
    const span = index === 0 ? 1.22 : 3.5
    const center = side * (span / 2 + 0.49)
    sign.box(0, 0.781, center, 0.064, 0.073, span + 1.1, steel, MIST)
    for (const u of [-1, 1])
      sign.box(0, 0.603, center + u * span * 0.36, 0.039, 0.47, 0.05, DIM, MIST)
    sign.box(0, 0, center, 0.144, 1.058, span, jet, MIST)
    sign.box(0, -0.546, center, 0.154, 0.046, span, HOT, null)
    sign.box(0, 0, center + side * (span / 2), 0.155, 1.121, 0.051, FIRE, null)
    const face = picture(index === 0 ? 263 : 832, 236, (c, w, h) => {
      c.fillStyle = '#09101c'
      c.fillRect(0, 0, w, h)
      if (!index) {
        c.fillStyle = '#ff914c'
        c.font = '700 144px monospace'
        c.fillText('01', 42, 170)
        return
      }
      c.fillStyle = '#ff8b4a'
      c.font = '700 112px monospace'
      c.fillText(String(index + 1).padStart(2, '0'), 26, 155)
      c.fillRect(177, 50, 4, 137)
      c.fillStyle = '#f4f5eb'
      c.font = 'bold 143px Space,Arial'
      c.textBaseline = 'middle'
      c.fillText(site.title, 210, 124, 595)
    })
    for (const d of [-1, 1]) {
      panel(
        root,
        face,
        d * 0.078,
        0,
        center,
        span - 0.06,
        1,
        (d * Math.PI) / 2,
      ).userData.lettering = true
    }
    sign.finish()
  }
}

// Continue both sidewalks past the café. At the bend, layered windows
// and receding lamps keep the last crossing inside Irbid.
function farEnd(parent) {
  const g = drafting(parent),
    rand = seeded(814)
  for (const side of [-1, 1]) {
    const z = side === 1 ? -7 : 16
    for (let i = 0; i < 7; i++) {
      const x = 164 + 16 * i,
        h = 10 + rand() * 25
      g.box(x, h * 0.5, z - side * 8, 15.84, h, 16, 0x101a27, steel)
      g.box(x, 2.1, z + 0.16 * side, 15.74, 4.2, 0.36, jet, DIM)
      g.box(x, 4.04, z + 0.6 * side, 15.92, 0.11, 1.42, steel, rand() > 0.67 ? 0xaf6846 : MIST)
      for (let j = 0; j < 5; j++)
        for (let k = 0; k < (h - 6) / 3.57; k++) {
          const tone = rand()
          g.box(
            x + 3 * j - 6,
            k * 3.57 + 5.94,
            z + side * 0.11,
            1.65,
            1.64,
            0.25,
            tone > 0.92 ? 0x90643a : tone > 0.75 ? 0x314c63 : 0x080d15,
            DIM,
          )
        }
      const edge = side === 1 ? -2.03 : 11.39
      g.box(x, 2.7, edge, 0.094, 5.4, 0.094, DARK, DIM)
      g.box(x, 5.41, edge + side * 0.81, 0.19, 0.09, 1.79, MIST, steel)
      g.dot(x, 5.26, edge + side * 1.61, 0xa4dfff, 0.75)
      g.dot(x, 0.55, edge, FIRE, 0.14)
    }
    g.box(208, -0.105, side === 1 ? -4.35 : 13.7, 96, 0.21, 5.75, 0x101c29, steel)
    for (let j = 0; j < 7; j++)
      g.wire(
        [
          [166, 0, z + side * j * 0.87],
          [256, 0, z + side * j * 0.87],
        ],
        steel,
      )
    g.box(208, -0.123, side === 1 ? -1.28 : 10.6, 96, 0.012, 0.056, 0x84939c, null)
    g.box(208, -0.123, 4.69 + side * 0.13, 96, 0.012, 0.056, 0xcc7c45, null)
    for (let i = 0; i < 16; i++)
      g.box(161 + i * 6, -0.124, side === 1 ? 1.64 : 7.75, 3.16, 0.015, 0.081, MIST, null)
  }
  for (let j = -5; j <= 5; j++) {
    const h = 14 + rand() * 58,
      z = j * 14.2
    g.box(273, h * 0.5, z, 25, h, 14, 0x101824, steel)
    for (let i = 0; i < 58; i++)
      g.dot(260, rand() * h, z + rand() * 12 - 6, rand() > 0.64 ? FIRE : MIST, 0.38)
  }
  g.finish()
}

function road(parent) {
  const g = drafting(parent)
  g.box(0, -0.55, 5, 1400, 0.6, 1400, 0x070c13, null)
  for (const z of [-4.35, 13.7]) {
    g.box(0, -0.105, z, 335, 0.21, 5.75, 0x101c29, steel)
    for (let j = 0; j < 5; j++)
      g.wire(
        [
          [-162, 0.008, z + j * 1.1 - 2.2],
          [162, 0.008, z + j * 1.1 - 2.2],
        ],
        0x263646,
      )
    for (let x = -155; x <= 155; x += 1.63)
      g.wire(
        [
          [x, 0.007, z - 2.82],
          [x, 0.007, z + 2.82],
        ],
        0x22344a,
      )
  }
  for (const z of [-1.28, 10.6, 4.56, 4.82])
    g.box(0, -0.123, z, 320, 0.012, 0.056, z > 4 && z < 5 ? 0xcc7c45 : 0x84939c, null)
  for (let j = -25; j <= 25; j++) {
    for (const z of [1.64, 7.75]) g.box(j * 6, -0.124, z, 3.16, 0.015, 0.08, 0x6e7f93, null)
    g.dot(j * 6, -0.095, 4.7, FIRE, 0.108)
  }
  for (const x of [-42, -12.6, 19.45, 41.55, 60, 76, 92, 108, 124])
    for (let j = 0; j < 16; j++) {
      g.box(x, -0.119, -0.86 + j * 0.733, 3.55, 0.014, 0.36, 0x788491, null)
    }
  g.finish()
  // Low-resolution planar reflections. Screen-space ripples pick up the
  // actual moving lights and people without a second set of fake vehicles.
  const shader = {
    ...Reflector.ReflectorShader,
    fragmentShader: `
    varying vec4 vUv;
    uniform sampler2D tDiffuse;
    float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
    void main(){
      vec2 uv=vUv.xy/vUv.w;
      float k=noise(floor(gl_FragCoord.xy*vec2(.18,1.)));
      uv.y+=.037*(k-.5);
      vec3 c=texture2D(tDiffuse,uv).rgb;
      vec3 rgb=vec3(.003,.006,.010)+c*.19*(.19+.81*k)+noise(gl_FragCoord.xy)*.0023;
      gl_FragColor=vec4(rgb,1.);
      #include <colorspace_fragment>
    }`,
  }
  const mirror = new Reflector(new T.PlaneGeometry(320, 12.86), {
    textureWidth: 524,
    textureHeight: 320,
    clipBias: 0.001,
    multisample: 0,
    shader,
  })
  mirror.position.set(0, -0.142, 4.73)
  mirror.rotation.x = -Math.PI / 2
  parent.add(mirror)
  return mirror
}
export function avenue(parent) {
  const mirror = road(parent)
  shops(parent)
  farEnd(parent)
  pavementSigns(parent)
  const live = theater(storefront(parent, 0, -7))
  return { mirror, live }
}
