import * as T from 'three'
import { DARK, DIM, drafting, FIRE, HOT, ICE, MIST, NIGHT, seeded } from './drawing.js'
import { smooth } from './math.ts'

const V = (...a) => new T.Vector3(...a),
  tau = Math.PI * 2
const steel = 0x425971,
  ink = 0x050a11,
  blue = 0x76dafa,
  amber = 0xff8940

export {
  amber,
  blue,
  DARK,
  DIM,
  drafting,
  FIRE,
  HOT,
  ICE,
  ink,
  MIST,
  NIGHT,
  seeded,
  smooth,
  steel,
  T,
  tau,
  V,
}

export function node(parent, x = 0, y = 0, z = 0) {
  const group = new T.Group()
  parent.add(group)
  group.position.set(x, y, z)
  return group
}
export function print(parent, x, y, z, w, h, draw, size = 768) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = Math.max(64, Math.round((size * h) / w))
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  const face = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  face.position.set(x, y, z)
  parent.add(face)
  const repaint = (fn) => {
    const c = canvas.getContext('2d')
    c.clearRect(0, 0, canvas.width, canvas.height)
    c.save()
    fn(c, canvas.width, canvas.height)
    c.restore()
    texture.needsUpdate = true
  }
  repaint(draw)
  face.repaint = repaint
  return face
}
export function tag(parent, text, x, y, z, w, h, color = '#ff985b') {
  return print(
    parent,
    x,
    y,
    z,
    w,
    h,
    (c, W, H) => {
      c.font = `bold ${H * 0.82}px monospace`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = color
      c.fillText(text, W / 2, H * 0.54, W * 0.965)
    },
    512,
  )
}
let glow
export function halo(parent, x, y, z, size, color = HOT) {
  if (!glow) {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d'),
      grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [f, a] of [
      [0, 1],
      [0.075, 0.76],
      [0.2, 0.25],
      [0.46, 0.066],
      [1, 0],
    ])
      grad.addColorStop(f, `rgba(255,255,255,${a})`)
    g.fillStyle = grad
    g.fillRect(0, 0, 128, 128)
    glow = new T.CanvasTexture(c)
  }
  const light = new T.Sprite(
    new T.SpriteMaterial({
      map: glow,
      color,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      fog: false,
    }),
  )
  light.scale.set(size, size, 1)
  light.position.set(x, y, z)
  parent.add(light)
  return light
}
export function line(parent, coordinates, radius, color, steps = 64) {
  const spline = new T.CatmullRomCurve3(coordinates.map((v) => V(...v)))
  const tube = new T.Mesh(
    new T.TubeGeometry(spline, steps, radius, 8, false),
    new T.MeshBasicMaterial({ color }),
  )
  parent.add(tube)
  return spline
}
// A luminous pulse moves in units of arc length, independent of frame rate.
export function pulse(parent, coordinates, radius, tail = 0.19) {
  const spline = new T.CatmullRomCurve3(coordinates.map((v) => V(...v)))
  const phase = { value: -1 }
  const mesh = new T.Mesh(
    new T.TubeGeometry(spline, 128, radius, 8, false),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { phase, tail: { value: tail } },
      vertexShader: `varying float along;void main(){along=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float phase,tail;varying float along;
      void main(){float d=phase-along;
        float h=(1.-smoothstep(0.,tail,max(d,0.)))*smoothstep(-.008,0.,d);
        gl_FragColor=vec4(mix(vec3(1.,.14,.013),vec3(1.,.83,.39),pow(h,6.))*h,1.);}`,
    }),
  )
  parent.add(mesh)
  const spark = halo(parent, 0, 0, 0, radius * 16, FIRE)
  const bead = new T.Mesh(
    new T.SphereGeometry(radius * 1.52, 10, 8),
    new T.MeshBasicMaterial({ color: 0xffe3b3, fog: false }),
  )
  parent.add(bead)
  return (t) => {
    phase.value = t
    mesh.visible = t >= 0 && t <= 1 + tail
    spark.visible = bead.visible = t >= 0 && t <= 1
    if (bead.visible) {
      spline.getPointAt(t, bead.position)
      spark.position.copy(bead.position)
    }
  }
}
export function rotor(parent, x, y, z, r, plane = 'xy') {
  const base = node(parent, x, y, z)
  if (plane === 'xz') base.rotation.x = -Math.PI / 2
  const frame = drafting(base),
    blades = drafting(base)
  for (const m of [0.986, 0.94, 0.8, 0.32, 0.22])
    frame.ring(0, 0, 0.006, r * m, m === 0.94 ? MIST : steel, 0, tau, 'xy')
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9
    const at = (d, b) => [r * d * Math.cos(a + b), r * d * Math.sin(a + b), 0]
    blades.quad(at(0.23, 0), at(0.88, 0.31), at(0.9, 0.82), at(0.23, 0.42), 0x2d455b)
    blades.wire([at(0.23, 0), at(0.88, 0.31), at(0.9, 0.82)], MIST)
  }
  frame.finish()
  return blades.finish()
}
