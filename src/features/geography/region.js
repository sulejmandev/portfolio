import * as T from 'three'
import { streetMap } from '../../shared/irbid.js'

function raster([x0, z0, step, w, h, data]) {
  const values = new Int16Array(Uint8Array.from(atob(data), (c) => c.charCodeAt(0)).buffer)
  return (x, z) => {
    const u = Math.max(0, Math.min(w - 1.001, (x - x0) / step))
    const v = Math.max(0, Math.min(h - 1.001, (z - z0) / step))
    const i = Math.floor(u),
      j = Math.floor(v),
      a = u - i,
      b = v - j,
      k = i + j * w
    return (
      (1 - b) * ((1 - a) * values[k] + a * values[k + 1]) +
      b * ((1 - a) * values[k + w] + a * values[k + w + 1])
    )
  }
}
export function expand(map, local, north) {
  const [regional, amman, irbid] = north.heights.map(raster)
  function height(x, z) {
    if (z < -60000 && z > -67200 && x > -7000 && x < -1100) return irbid(x, z)
    const r = Math.hypot(x, z)
    if (r <= 2050) return local(x, z)
    if (x > -6800 && x < 4500 && z > -6150 && z < 4000) {
      if (r >= 3000) return amman(x, z)
      return T.MathUtils.lerp(local(x, z), amman(x, z), (r - 2050) / 950)
    }
    return regional(x, z)
  }
  const present = new Set(map.buildings.map((b) => b[1].join(',')))
  for (const b of north.buildings) if (!present.has(b[1].join(','))) map.buildings.push(b)
  map.roads.push(...north.roads)
  return { ...map, height, network: north.network, lights: north.lights, street: streetMap(north) }
}

// The narrow cells around the two cities preserve the shape of individual
// blocks. In the countryside, larger cells follow the coarser elevation tiles.
function ground(height, uniforms) {
  const axis = (steps) => {
    const a = []
    for (const [from, to, step] of steps) for (let i = from; i < to; i += step) a.push(i)
    return a
  }
  const xs = axis([
    [-60400, -6900, 340],
    [-6900, 3600, 40],
    [3600, 58300, 340],
  ])
  const zs = axis([
    [-104000, -66200, 340],
    [-66200, -60300, 40],
    [-60300, -5450, 340],
    [-5450, 3500, 40],
    [3500, 37000, 340],
  ])
  const geo = new T.PlaneGeometry(1, 1, xs.length - 1, zs.length - 1)
  const attr = geo.attributes.position
  for (let j = 0; j < zs.length; j++)
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i],
        z = zs[j]
      attr.setXYZ(i + j * xs.length, x, height(x, z) - 0.55, z)
    }
  const mat = new T.ShaderMaterial({
    uniforms,
    vertexShader: `uniform float region; varying vec3 loc;
    void main(){
      loc=position;
      loc.y*=1.+2.2*region;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(loc,1.);
    }`,
    fragmentShader: `uniform float region,focus,contours,intro,overview;
    varying vec3 loc;
    void main(){
      vec3 n=normalize(cross(dFdx(loc),dFdy(loc)));
      float shade=clamp(dot(n,normalize(vec3(-.58,.35,.76))),0.,1.);
      float h=loc.y/(1.+2.2*region);
      float elev=clamp(.62+h*.00085,0.,1.);
      vec3 base=mix(vec3(.015,.023,.037),vec3(.08,.118,.16),elev*(.14+.85*region));
      base+=vec3(.1,.15,.20)*shade*shade*region;
      float fine=h/7.,coarse=h/51.;
      float a=1.-smoothstep(0.,max(.019,fwidth(fine)*.78),abs(fract(fine+.5)-.5));
      float b=1.-smoothstep(0.,max(.012,fwidth(coarse)*.92),abs(fract(coarse+.5)-.5));
      a*=1.-smoothstep(.22,1.,fwidth(fine));
      float lines=mix(a*mix(.81,.21,intro),b*.46,region)*(1.-.28*overview);
      vec3 c=base+vec3(.42,.535,.62)*lines;
      c=mix(vec3(.027,.039,.059),c,contours);
      gl_FragColor=vec4(c*(1.-.55*focus),1.);
    }`,
  })
  // Shared coordinates keep the tile borders coincident. Small bounds let
  // Three skip all out-of-view terrain when the lens is close to a street.
  const terrain = new T.Group(),
    stride = xs.length
  for (let z = 0; z < zs.length - 1; z += 96)
    for (let x = 0; x < xs.length - 1; x += 96) {
      const indices = []
      for (let j = z; j < Math.min(z + 96, zs.length - 1); j++)
        for (let i = x; i < Math.min(x + 96, xs.length - 1); i++) {
          const a = j * stride + i
          indices.push(a, a + stride, a + 1, a + stride, a + stride + 1, a + 1)
        }
      const tile = new T.BufferGeometry()
      tile.setAttribute('position', attr)
      tile.setIndex(indices)
      tile.boundingSphere = new T.Box3(
        new T.Vector3(xs[x], -4600, zs[z]),
        new T.Vector3(
          xs[Math.min(xs.length - 1, x + 96)],
          1900,
          zs[Math.min(zs.length - 1, z + 96)],
        ),
      ).getBoundingSphere(new T.Sphere())
      terrain.add(new T.Mesh(tile, mat))
    }
  return terrain
}

export function region(map, tour, clock, assembly) {
  const group = new T.Group()
  const uniforms = {
    ...tour,
    time: clock,
    intro: assembly,
    region: { value: 0 },
    zoom: { value: 0 },
    overview: { value: 0 },
  }
  const terrain = ground(map.height, uniforms)
  group.add(terrain)
  function points(arr) {
    const geo = new T.BufferGeometry()
    const view = new T.InterleavedBuffer(new Float32Array(arr), 4)
    geo.setAttribute('position', new T.InterleavedBufferAttribute(view, 3, 0))
    geo.setAttribute('rank', new T.InterleavedBufferAttribute(view, 1, 3))
    return geo
  }
  const roads = []
  for (const [rank, p] of map.network) {
    for (let i = 2; i < p.length; i += 2) {
      const x = p[i - 2],
        z = p[i - 1],
        dx = p[i] - x,
        dz = p[i + 1] - z
      const steps = Math.ceil(Math.hypot(dx, dz) / 145)
      if (steps > 120) continue
      for (let j = 0; j < steps; j++) {
        for (let k = 0; k < 2; k++) {
          const u = (j + k) / steps,
            a = x + dx * u,
            b = z + dz * u
          roads.push(a, map.height(a, b), b, rank)
        }
      }
    }
  }
  const lanes = new T.LineSegments(
    points(roads),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `attribute float rank;
    uniform float region,zoom,overview;varying vec4 ink;
    void main(){
      vec3 p=position;
      p.y=p.y*(1.+region*2.2)+mix(3.,53.,region);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      float mainRoad=smoothstep(2.,5.,rank);
      vec3 color=mix(vec3(.34,.416,.503),vec3(.86,.872,.87),mainRoad);
      color=mix(color,vec3(1.,.56,.283),mainRoad*.64*region);
      ink=vec4(color,zoom*(1.-.53*overview)*mix(.51+.41*mainRoad,.14+.68*mainRoad,region));
    }`,
      fragmentShader: `varying vec4 ink;void main(){gl_FragColor=ink;}`,
    }),
  )
  group.add(lanes)
  const stars = []
  for (let i = 0; i < map.lights.length; i += 3) {
    const x = map.lights[i],
      z = map.lights[i + 1]
    stars.push(x, map.height(x, z), z, map.lights[i + 2])
  }
  const lamps = new T.Points(
    points(stars),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `attribute float rank;uniform float time,region,zoom,overview;
    varying vec3 tint;
    void main(){
      vec3 p=position;
      float k=fract(sin(dot(p.xz,vec2(.0445,.0654)))*324.772);
      p.y=p.y*(1.+region*2.2)+mix(6.,70.,region);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      vec3 ink=mix(vec3(.66,.82,1.),vec3(1.,.421,.11),step(.53-.23*region,k));
      tint=ink*zoom*(.44+.17*rank)*(.95+.20*sin(.85*time+61.*k))*mix(.86,.63,region);
      tint*=1.-.71*overview;
      gl_PointSize=(2.9+step(.94,k)*4.+.15*rank)*(1.-.34*overview);
    }`,
      fragmentShader: `varying vec3 tint;
    void main(){
      float r=length(gl_PointCoord-.5);
      gl_FragColor=vec4(tint*(exp(-r*r*46.)+.085*exp(-r*r*11.)),1.);
    }`,
    }),
  )
  group.add(lamps)
  group.visible = false
  const ease = (a, b, v) => T.MathUtils.smoothstep(v, a, b)
  function update(on, size = 0, air = 0) {
    group.visible = on
    const zoom = ease(330, 1580, size) * tour.streets.value
    const scale = ease(5900, 12600, size) * air
    uniforms.region.value = scale
    uniforms.overview.value = ease(28500, 63500, size)
    uniforms.zoom.value = zoom
    lamps.visible = lanes.visible = zoom > 0.001
    tour.wide.value = ease(780, 4400, size)
    tour.air.value = scale
    return scale
  }
  return { group, update }
}
