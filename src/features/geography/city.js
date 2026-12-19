import * as T from 'three'
import district from '../../../assets/district.deflate'
import corridor from '../../../assets/north.deflate'
import { decompress } from '../../shared/compressed.ts'
import { clamp } from '../../shared/math.ts'
import { expand, region } from './region.js'

let seed = 19476
function dice() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 4294967296
}

export async function geography(signal) {
  const load = async (url) => (await decompress(url, signal)).json()
  const [map, north] = await Promise.all([load(district), load(corridor)])
  const heights = Uint8Array.from(atob(map.heights), (s) => s.charCodeAt(0))
  const [lat, lon] = map.origin
  const u0 = (((lon + 180) / 360) * 4096 - 2456) * 256 - 0.5
  const v0 =
    ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) * 2048 - 1663) * 256 - 80.5
  const res = (40075017 * Math.cos((lat * Math.PI) / 180)) / (256 * 4096)
  function height(x, z) {
    const u = clamp(u0 + x / res, 0, 254.999),
      v = clamp(v0 + z / res, 0, 286.999)
    const i = Math.floor(u),
      j = Math.floor(v),
      dx = u - i,
      dz = v - j,
      k = j * 256 + i
    return (
      2 *
        ((heights[k] * (1 - dx) + heights[k + 1] * dx) * (1 - dz) +
          (heights[k + 256] * (1 - dx) + heights[k + 257] * dx) * dz) -
      425
    )
  }
  return expand(map, height, north)
}
// The studio is a fictional interior on the west face of an Irbid footprint.
// All city data uses the original Jordan map origin, including the flight.
export const STUDIO = {
  anchor: [-4233, -63090],
  edge: 2,
  x: -4247,
  z: -63067.5,
  yaw: Math.atan2(-27, 12),
  window: 28.9,
  roof: 42.4,
}
const vertex = `
attribute vec3 tint;
attribute vec2 rise;
attribute float site;
uniform float activeSite;
uniform float focus;
varying float storey;
varying float choice;
uniform float build;
uniform float scan;
varying float ring;
varying vec3 ink;
varying float dist;
varying float reveal;
void main(){
  vec3 p=position;
  storey=rise.x;
  choice=focus*(1.-step(.25,abs(site-activeSite)));
  float r=smoothstep(0.,.55,build-rise.y*.45);
  p.y-=rise.x*(1.-r);
  ring=length(p.xz-vec2(${STUDIO.x.toFixed(1)},${STUDIO.z.toFixed(1)}));
  vec4 v=modelViewMatrix*vec4(p,1.);
  dist=-v.z;
  reveal=r;
  ink=tint;
  gl_Position=projectionMatrix*v;
}`
const frag = `
varying vec3 ink;
varying float dist;
varying float reveal;
uniform float darkness;
uniform float focus,streets,structures,returning,wide,air;
uniform float kind,seconds;
varying float storey;
varying float choice;
uniform float scan;
varying float ring;
void main(){
  if(air>0.&&kind<.5&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))<air)discard;
  if(kind<2.5&&structures<.001)discard;
  if(kind>2.5&&streets<.001)discard;
  float fog=1.-exp(-.00000048*dist*dist);
  fog*=1.-returning*.92;
  vec3 c=mix(ink,vec3(.027,.037,.052),fog);
  float beam=abs(scan-ring);
  float line=(1.-smoothstep(0.,7.,beam))+.21*(1.-smoothstep(0.,67.,beam));
  c+=vec3(1.,.378,.085)*line*min(.65,.04+ink.r*1.1);
  c*=1.-focus*(kind>2.5?.46:.56);
  c*=mix(1.,kind<.5?1.14:kind>2.5?1.34:.9,returning);
  vec3 copper=kind<.5?vec3(.285,.078,.025)*(.55+ink.r*6.):
      kind<1.5?vec3(1.,.49,.182)*(.56+ink.g*.78):vec3(1.,.78,.48);
  float pulse=abs(fract(.008*storey-.158*seconds)-.5);
  copper+=vec3(.23,.103,.042)*(1.-smoothstep(.005,.085,pulse));
  c=mix(c,copper,choice);
  c*=1.-wide*(kind<.5?.15:kind>2.5?.53:.48);
  if(kind<.5)c=mix(vec3(.028,.037,.054),c,structures);
  float fade=kind>2.5?streets*(1.-air):kind<.5?1.:structures*(1.-air);
  gl_FragColor=vec4(c,mix(.15,1.,reveal)*darkness*fade);
}`
function shapeBuffer(arr, zones) {
  const geo = new T.BufferGeometry()
  const inter = new T.InterleavedBuffer(new Float32Array(arr), 8)
  for (const [name, size, offset] of [
    ['position', 3, 0],
    ['tint', 3, 3],
    ['rise', 2, 6],
  ]) {
    geo.setAttribute(name, new T.InterleavedBufferAttribute(inter, size, offset))
  }
  const ids = new Float32Array(arr.length / 8)
  for (const [start, end, id] of zones) ids.fill(id, start, end)
  geo.setAttribute('site', new T.BufferAttribute(ids, 1))
  return geo
}
export function city(map, compact, sites = []) {
  seed = 19476
  const group = new T.Group()
  const { height } = map
  const clock = { value: 0 },
    assembly = { value: 0 },
    scan = { value: -100 }
  const lines = [],
    faces = [],
    lit = [],
    roads = [],
    paths = [],
    lamps = []
  const tour = {
    wide: { value: 0 },
    air: { value: 0 },
    focus: { value: 0 },
    activeSite: { value: 1 },
    returning: { value: 0 },
    streets: { value: 1 },
    structures: { value: 1 },
    contours: { value: 1 },
  }
  const bands = [faces, lines, lit, roads],
    zones = bands.map(() => [])
  // Match the footprint in the bundled district rather than its position in the file.
  const anchors = new Map(sites.map((site, i) => [site.anchor.join('/'), i]))
  const proximity = (x, z) =>
    Math.min(
      Math.hypot(x + 120, z + 20),
      ...sites.map(({ anchor: [u, v] }) => Math.hypot(x - u, z - v)),
    )
  const solid = (a, x, y, z, r, g, b, dy = 0, delay = 0) => a.push(x, y, z, r, g, b, dy, delay)
  function line(arr, a, b, col, level = 0, end = level, d = 0) {
    solid(arr, ...a, ...col, level, d)
    solid(arr, ...b, ...col, end, d)
  }
  const center = (b) => {
    let x = 0,
      z = 0
    for (let i = 0; i < b.length; i += 2) {
      x += b[i]
      z += b[i + 1]
    }
    return [(x * 2) / b.length, (z * 2) / b.length]
  }
  const baseHeight = height(STUDIO.x, STUDIO.z)
  const focus = new T.Vector3(STUDIO.x, baseHeight + STUDIO.window, STUDIO.z)
  const local = new T.Group()
  local.position.copy(focus)
  local.rotation.y = STUDIO.yaw
  group.add(local)
  const near = compact ? 1160 : 1500
  for (const [known, poly] of map.buildings) {
    const [cx, cz] = center(poly)
    const radius = proximity(cx, cz)
    const count = poly.length / 2
    if (radius > (compact ? 1800 : 2240) || count < 3) continue
    const selected = anchors.get(`${poly[0]}/${poly[1]}`)
    let footprint = 0,
      ground = 0
    for (let j = 0; j < poly.length; j += 2) {
      const k = (j + 2) % poly.length
      footprint += poly[j] * poly[k + 1] - poly[k] * poly[j + 1]
      ground += height(poly[j], poly[j + 1])
    }
    const area = Math.abs(footprint * 0.5)
    if (area < (radius < near ? 32 : 100) || area > 49000) continue
    ground /= count
    const isOffice = poly[0] === STUDIO.anchor[0] && poly[1] === STUDIO.anchor[1]
    if (isOffice) ground = baseHeight
    const base = isOffice
      ? STUDIO.roof
      : known > 2
        ? Math.min(200, known)
        : Math.round((area > 1000 ? 5 : 2) + dice() * (area > 400 ? 6 : 4)) * 3.2
    const H = sites[selected]?.illustratedHeight ?? base
    const roof = ground + H
    const start = selected == null ? null : bands.map((a) => a.length / 8)
    if (start) Object.assign(sites[selected], { x: cx, z: cz, ground, roof, height: H, poly })
    const tower = H > 42 || isOffice
    const delay = clamp(radius * 0.00036 + 0.22 * dice())
    const contrast = tower ? 1.43 : 0.83 + dice() * 0.24
    const edge = [0.52 * contrast, 0.582 * contrast, 0.616 * contrast]
    const color = [0.093 + 0.028 * dice(), 0.106 + 0.022 * dice(), 0.122 + 0.025 * dice()]
    let vertices = []
    if (count > 4 || (count === 4 && area > 500))
      vertices = T.ShapeUtils.triangulateShape(
        Array.from({ length: count }, (_, i) => new T.Vector2(poly[i * 2], poly[i * 2 + 1])),
        [],
      )
    else
      vertices =
        count === 4
          ? [
              [0, 1, 2],
              [0, 2, 3],
            ]
          : [[0, 1, 2]]
    for (const triangle of vertices)
      for (const j of triangle) solid(faces, poly[j * 2], roof, poly[j * 2 + 1], ...color, H, delay)
    for (let j = 0; j < poly.length; j += 2) {
      const k = (j + 2) % poly.length
      const x = poly[j],
        z = poly[j + 1],
        X = poly[k],
        Z = poly[k + 1]
      const dx = X - x,
        dz = Z - z
      const len = Math.hypot(dx, dz)
      if (!len) continue
      const cc = (0.78 + (0.3 * (dx + dz)) / len) * (0.86 + dice() * 0.14)
      const shade = [0.043 * cc, 0.056 * cc, 0.075 * cc]
      const a = [x, roof, z],
        b = [X, roof, Z]
      const A = [x, ground - 8, z],
        B = [X, ground - 8, Z]
      // This facade has a real opening. Its framing is rendered in local
      // coordinates, shared with the office and the camera's final approach.
      if (isOffice && j === STUDIO.edge) continue
      for (const pt of [a, b, A, A, b, B])
        solid(faces, ...pt, ...shade, pt[1] === roof ? H : 0, delay)
      line(lines, a, b, edge, H, H, delay)
      if (radius < near || tower)
        line(
          lines,
          a,
          [x, ground - 3, z],
          edge.map((c) => c * 0.71),
          H,
          0,
          delay,
        )
      if (radius < 815 || tower || selected != null) {
        const nx = (dz / len) * Math.sign(footprint) * 0.13,
          nz = (-dx / len) * Math.sign(footprint) * 0.13
        const floors = Math.max(1, Math.round(H / 3.65))
        const spacing = H / floors
        if (tower || selected != null) {
          for (let i = 1; i <= floors; i++) {
            const level = i * spacing - 0.18
            line(
              lines,
              [x + nx, ground + level, z + nz],
              [X + nx, ground + level, Z + nz],
              i % 6 ? [0.27, 0.32, 0.35] : [0.43, 0.46, 0.47],
              level,
              level,
              delay,
            )
          }
          for (let i = 1; i < len / 4; i++) {
            const u = i / Math.ceil(len / 4),
              px = x + dx * u + nx,
              pz = z + dz * u + nz
            line(lines, [px, ground, pz], [px, roof, pz], [0.34, 0.406, 0.454], 0, H, delay)
          }
        }
        if (len < 4 || len > 150) continue
        const n = Math.ceil(len / 3.9)
        for (let i = 1; i <= floors; i++) {
          if (!tower && dice() < 0.52) continue
          for (let m = 0; m < n; m++) {
            if (dice() > (tower ? 0.27 : 0.12)) continue
            const u = (m + 0.5) / n,
              v = u + 0.29 / n,
              y = (i - 0.38) * spacing
            const warm = dice() < 0.48,
              op = dice() * 0.6 + 0.38
            const tint = warm ? [1, 0.7, 0.44] : [0.74, 0.85, 1]
            line(
              lit,
              [x + dx * u + nx, ground + y, z + dz * u + nz],
              [x + dx * v + nx, ground + y + 0.01, z + dz * v + nz],
              tint.map((c) => c * op),
              y,
              y,
              delay,
            )
          }
        }
      }
    }
    if (start)
      bands.forEach((a, i) => {
        zones[i].push([start[i], a.length / 8, selected + 1])
      })
    if (tower) {
      lamps.push(cx, roof + 1.8, cz, 1, 0.25, 0.04, 4.5, dice(), H, delay)
    }
  }
  function draw(arr, obj, opacity) {
    const layer = bands.indexOf(arr)
    const mesh = new obj(
      shapeBuffer(arr, zones[layer]),
      new T.ShaderMaterial({
        uniforms: {
          scan,
          build: assembly,
          darkness: { value: opacity },
          kind: { value: layer },
          seconds: clock,
          ...tour,
        },
        vertexShader: vertex,
        fragmentShader: frag,
        side: T.DoubleSide,
        polygonOffset: obj === T.Mesh,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
        transparent: obj !== T.Mesh,
        depthWrite: obj === T.Mesh,
      }),
    )
    group.add(mesh)
  }
  draw(faces, T.Mesh, 1)
  draw(lines, T.LineSegments, 0.94)
  draw(lit, T.LineSegments, 0.94)
  // Contours are evaluated on the same height field as the road geometry.
  const relief = new T.PlaneGeometry(6700, 6700, 200, 200)
  relief.rotateX(-Math.PI / 2)
  relief.translate(STUDIO.x, 0, STUDIO.z)
  const pos = relief.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setY(i, height(pos.getX(i), pos.getZ(i)) - 0.55)
  const terrain = new T.Mesh(
    relief,
    new T.ShaderMaterial({
      vertexShader: `varying vec3 p; varying float depth;void main(){p=position;vec4 v=modelViewMatrix*vec4(position,1.);depth=-v.z;gl_Position=projectionMatrix*v;}`,
      fragmentShader: `varying vec3 p; varying float depth;uniform float intro,contours,focus,returning;
    void main(){
      float h=p.y/7.;
      float line=1.-smoothstep(0.,max(.014,fwidth(h)*.92),abs(fract(h+.5)-.5));
      vec3 c=vec3(.018,.024,.035)+line*vec3(.43,.53,.58)*mix(.81,.21,intro);
      c=mix(c,vec3(.027,.037,.052),(1.-exp(-.00000027*depth*depth))*(1.-.84*returning));
      c=mix(vec3(.027,.039,.059),c,contours);
      c*=1.-.52*focus;
      gl_FragColor=vec4(c,1.);
    }`,
      uniforms: { intro: assembly, ...tour },
    }),
  )
  group.add(terrain)
  for (const [rank, pts] of map.roads) {
    for (let i = 2; i < pts.length; i += 2) {
      const x = pts[i - 2],
        z = pts[i - 1],
        X = pts[i],
        Z = pts[i + 1]
      const dist = Math.hypot(X - x, Z - z)
      if (!dist || dist > 700 || proximity(x, z) > 3050) continue
      const dx = (X - x) / dist,
        dz = (Z - z) / dist
      const major = rank >= 3,
        nearby = proximity(x, z) < 850
      const n = Math.max(1, Math.ceil(dist / 24))
      const color = major
        ? [0.58, 0.574, 0.56]
        : rank === 2
          ? [0.254, 0.31, 0.354]
          : [0.14, 0.185, 0.214]
      for (let j = 0; j < n; j++) {
        const u = j / n,
          v = (j + 1) / n
        const a = x + (X - x) * u,
          b = z + (Z - z) * u,
          c = x + (X - x) * v,
          e = z + (Z - z) * v
        const h1 = height(a, b) + 0.19,
          h2 = height(c, e) + 0.19
        const offsets = major ? [-rank * 1.15, 0, rank * 1.15] : [0]
        for (const o of offsets)
          line(roads, [a + o * dz, h1, b - o * dx], [c + o * dz, h2, e - o * dx], color)
      }
      if (nearby || major) {
        const pitch = major ? 3.4 : rank === 2 ? 9 : 22
        for (let q = dice() * pitch; q < dist; q += pitch) {
          const o = rank * (dice() > 0.5 ? 1.25 : -1.25)
          const a = x + q * dx + dz * o,
            b = z + q * dz - dx * o
          const glow = dice() * (major ? 0.85 : 0.6) + 0.24
          const tint = dice() < (major ? 0.47 : 0.2) ? [1, 0.53, 0.23] : [0.85, 0.917, 1]
          lamps.push(
            a,
            height(a, b) + 0.74,
            b,
            ...tint.map((c) => c * glow),
            major ? 6.6 : 4.6,
            dice(),
            0,
            0,
          )
        }
      }
      if (rank >= 2 && dist > 8) {
        const qty = Math.ceil(dist / (major ? 26 : 85))
        for (let j = 0; j < qty; j++) {
          const dir = dice() < 0.5 ? 1 : -1
          const o = dir * rank * 0.59
          const a = [x + dz * o, height(x, z) + 1, z - dx * o],
            b = [X + dz * o, height(X, Z) + 1, Z - dx * o]
          paths.push(
            ...(dir === 1 ? [...a, ...b] : [...b, ...a]),
            dice(),
            (major ? 22 : 11) / dist,
            dir > 0 ? 1 : 0,
          )
        }
      }
    }
  }
  draw(roads, T.LineSegments, 0.91)
  const sparkle = new T.BufferGeometry()
  const lights = new T.InterleavedBuffer(new Float32Array(lamps), 10)
  for (const [key, n, i] of [
    ['position', 3, 0],
    ['tint', 3, 3],
    ['light', 2, 6],
    ['rise', 2, 8],
  ])
    sparkle.setAttribute(key, new T.InterleavedBufferAttribute(lights, n, i))
  function particles(geom, attributes, setup) {
    const mat = new T.ShaderMaterial({
      uniforms: { time: clock, build: assembly, ...tour },
      vertexShader: `uniform float time,build,streets,returning,focus,wide,air; varying vec3 color; ${attributes}
      void main(){
        ${setup}
        vec4 v=modelViewMatrix*vec4(p,1.);
        color*=.28+.72*build;
        color*=mix(exp(-.00000043*v.z*v.z),1.23,returning);
        gl_Position=projectionMatrix*v;
        color*=streets*(1.-.55*focus)*(1.-wide*.88)*(1.-air);
        gl_PointSize=clamp(size*820./max(1.,-v.z),1.55+returning*1.42,15.-returning*8.5);
      }`,
      fragmentShader: `varying vec3 color;void main(){
        float r=length(gl_PointCoord-.5);
        float amp=exp(-r*r*47.)+max(.0,.5-r)*.44;
        gl_FragColor=vec4(color*amp,1.);
      }`,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
    group.add(new T.Points(geom, mat))
  }
  particles(
    sparkle,
    'attribute vec3 tint;attribute vec2 light;attribute vec2 rise;',
    `
    vec3 p=position;
    p.y-=rise.x*(1.-smoothstep(0.,.55,build-rise.y*.45));
    color=tint*(.86+.14*sin(time*1.7+light.y*55.));
    float size=light.x;
  `,
  )
  const traffic = new T.BufferGeometry()
  const cars = new T.InterleavedBuffer(new Float32Array(paths), 9)
  for (const [key, n, i] of [
    ['position', 3, 0],
    ['end', 3, 3],
    ['data', 3, 6],
  ])
    traffic.setAttribute(key, new T.InterleavedBufferAttribute(cars, n, i))
  particles(
    traffic,
    'attribute vec3 end;attribute vec3 data;',
    `
    float k=fract(data.x+time*data.y);
    vec3 p=mix(position,end,k);
    color=mix(vec3(1.,.36,.12),vec3(.9,.97,1.),data.z)*smoothstep(0.,.18,min(k,1.-k))*1.42;
    float size=7.4;
  `,
  )
  const north = region(map, tour, clock, assembly)
  return { group, local, focus, clock, assembly, scan, tour, relief, lamps: lights, terrain, north }
}
