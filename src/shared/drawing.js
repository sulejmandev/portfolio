import * as T from 'three'
export const HOT = 0xff733b,
  FIRE = 0xffae70,
  ICE = 0xd9eeff,
  MIST = 0x8caabf,
  DIM = 0x42617b
export const NIGHT = 0x07101b,
  DARK = 0x101e2e,
  RUST = 0x572413
export const TAU = Math.PI * 2
export function seeded(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
const colors = new Map()
function tone(c) {
  if (!colors.has(c)) colors.set(c, new T.Color(c))
  return colors.get(c)
}

// One mesh, one line buffer and one point buffer per independently moving
// assembly. Most details are too small to justify individual scene objects.
export function drafting(parent) {
  const root = new T.Group()
  parent.add(root)
  const lines = [],
    inks = [],
    faces = [],
    surfaces = [],
    spots = [],
    lights = []
  const vertex = (a, b, p, c, k = 1) => {
    const color = tone(c)
    a.push(...p)
    b.push(color.r * k, color.g * k, color.b * k)
  }
  function wire(pts, c = MIST) {
    for (let j = 1; j < pts.length; j++) {
      vertex(lines, inks, pts[j - 1], c)
      vertex(lines, inks, pts[j], c)
    }
  }
  function quad(a, b, c, d, t, k = 1) {
    for (const v of [a, b, c, a, c, d]) vertex(faces, surfaces, v, t, k)
  }
  function box(x, y, z, w, h, d, t = DARK, c = MIST) {
    const X = w / 2,
      Y = h / 2,
      Z = d / 2
    const a = [
      [x - X, y - Y, z + Z],
      [x + X, y - Y, z + Z],
      [x + X, y - Y, z - Z],
      [x - X, y - Y, z - Z],
    ]
    const b = a.map((p) => [p[0], y + Y, p[2]])
    if (t) {
      quad(...a, t, 0.36)
      quad(...b, t, 1.38)
    }
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      if (t) quad(a[i], b[i], b[j], a[j], t, [1, 0.54, 0.67, 0.77][i])
      if (c) wire([a[i], a[j], b[j], b[i]], c)
    }
  }
  function ring(x, y, z, r, c = MIST, from = 0, to = TAU, plane = 'xz') {
    const n = Math.max(5, Math.ceil(Math.abs(to - from) * 14)),
      a = []
    for (let i = 0; i <= n; i++) {
      const t = from + ((to - from) * i) / n,
        u = Math.cos(t) * r,
        v = Math.sin(t) * r
      a.push(plane === 'xz' ? [x + u, y, z + v] : [x + u, y + v, z])
    }
    wire(a, c)
  }
  function drum(x, y, z, r, h, t = DARK, c = MIST) {
    const n = 56
    const pt = (i, Y) => [x + r * Math.cos((i * TAU) / n), Y, z + r * Math.sin((i * TAU) / n)]
    for (let i = 0; i < n; i++) {
      const a = pt(i, y),
        b = pt(i + 1, y),
        d = pt(i, y + h),
        e = pt(i + 1, y + h)
      quad(a, b, e, d, t, 0.44 + 0.62 * Math.max(0, Math.sin((i * TAU) / n + 0.7)))
      quad([x, y + h, z], d, e, [x, y + h, z], t, 1.38)
      if (c && i % 14 === 0) wire([a, d], c)
    }
    if (c) {
      ring(x, y, z, r, c)
      ring(x, y + h, z, r, c)
    }
  }
  function dot(x, y, z, c = FIRE, size = 1) {
    const v = tone(c)
    spots.push(x, y, z)
    lights.push(v.r, v.g, v.b, size)
  }
  function finish() {
    function geometry(pts, cols, n = 3) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
      g.setAttribute(n === 3 ? 'color' : 'light', new T.Float32BufferAttribute(cols, n))
      return g
    }
    if (faces.length)
      root.add(
        new T.Mesh(
          geometry(faces, surfaces),
          new T.MeshBasicMaterial({
            vertexColors: true,
            side: T.DoubleSide,
            polygonOffset: true,
            polygonOffsetFactor: 1,
            polygonOffsetUnits: 1,
          }),
        ),
      )
    if (lines.length)
      root.add(
        new T.LineSegments(geometry(lines, inks), new T.LineBasicMaterial({ vertexColors: true })),
      )
    if (spots.length)
      root.add(
        new T.Points(
          geometry(spots, lights, 4),
          new T.ShaderMaterial({
            uniforms: { alpha: { value: 1 } },
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
            vertexShader: `attribute vec4 light; varying vec3 ink;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(light.a*610.*length(modelMatrix[0].xyz)/max(5.,-v.z),1.55,34.);
        ink=light.rgb;
      }`,
            fragmentShader: `varying vec3 ink;uniform float alpha;
      void main(){
        float r=length(gl_PointCoord-.5);
        float power=exp(-r*r*47.)+.27*exp(-r*r*11.);
        gl_FragColor=vec4(ink*power*1.6*alpha,1.);
      }`,
          }),
        ),
      )
    return root
  }
  return { root, box, wire, quad, ring, drum, dot, finish }
}

// Opaque housings stay occluded correctly at full brightness. Insets use
// emissive traces, with text and selectors kept outside WebGL.
export function intensity(group, alpha) {
  group.visible = alpha > 0.002
  if (!group.visible || group.userData.alpha === alpha) return
  group.userData.alpha = alpha
  group.traverse((item) => {
    const m = item.material
    if (!m) return
    if (m.uniforms?.alpha) {
      m.uniforms.alpha.value = alpha
      return
    }
    const solid = alpha > 0.996
    if (m.transparent === solid) {
      m.transparent = !solid
      m.depthWrite = solid
      m.needsUpdate = true
    }
    m.opacity = alpha
  })
}
