import * as T from 'three'
import packed from '../../../assets/brain.deflate'
import { decompress } from '../../shared/compressed.ts'
import { seeded } from '../../shared/drawing.js'

// Each selectable location is an artistic reference to a skill, not a
// statement about the function of a particular part of the cerebral cortex.
const sites = [
  [-17, 9],
  [-6.7, 16.6],
  [6.5, 15.1],
  [17.5, 8.2],
  [-19, -1.2],
  [-7.4, -4],
  [5, 2],
  [15, -10.5],
]
export async function anatomy(signal) {
  const data = await (await decompress(packed, signal)).arrayBuffer()
  const [n, count] = new Uint32Array(data, 0, 2)
  const pos = Float32Array.from(new Int16Array(data, 8, n * 3), (v) => v / 128)
  const exposure = new Uint8Array(data, 8 + n * 6, n)
  const parts = new Uint8Array(data, 8 + n * 7, n)
  const triangles = new Uint32Array(data, 8 + n * 8, count)
  for (let i = 1; i < count; i++) triangles[i] += triangles[i - 1]
  const geo = new T.BufferGeometry()
  geo.setIndex(new T.BufferAttribute(triangles, 1))
  geo.setAttribute('position', new T.BufferAttribute(pos, 3))
  geo.setAttribute('ao', new T.BufferAttribute(exposure, 1, true))
  geo.setAttribute('part', new T.BufferAttribute(parts, 1))
  geo.computeVertexNormals()
  const foci = sites.map(([x, y]) => {
    let best = -Infinity,
      idx = 0
    for (let i = 0; i < n; i++) {
      const d =
        pos[i * 3 + 2] -
        0.65 * ((x - pos[3 * i]) ** 2 + (y - pos[3 * i + 1]) ** 2) +
        exposure[i] / 147
      if (d > best) {
        best = d
        idx = i
      }
    }
    return new T.Vector3().fromArray(pos, idx * 3)
  })
  return { geo, foci }
}

// Sample surface triangles in proportion to their area so the glowing
// points remain evenly spaced across the changing mesh density.
function sample(geo) {
  const rng = seeded(730)
  const idx = geo.index.array,
    { position, normal, ao, part } = geo.attributes
  const points = [],
    normals = [],
    light = [],
    a = new T.Vector3(),
    b = a.clone(),
    c = a.clone()
  for (let i = 0; i < idx.length; i += 3) {
    const j = idx[i],
      k = idx[i + 1],
      l = idx[i + 2]
    if (ao.getX(j) + ao.getX(k) + ao.getX(l) < 0.065) continue
    a.fromBufferAttribute(position, j)
    b.fromBufferAttribute(position, k)
    c.fromBufferAttribute(position, l)
    const area = b.sub(a).cross(c.sub(a)).length() * 0.5
    const count = Math.floor(area * 12.5 + rng())
    for (let t = 0; t < count; t++) {
      const r = Math.sqrt(rng()),
        u = 1 - r,
        v = r * rng(),
        w = r - v
      for (let m = 0; m < 3; m++) {
        const mix = (attr) =>
          attr.array[j * 3 + m] * u + attr.array[k * 3 + m] * v + attr.array[l * 3 + m] * w
        points.push(mix(position))
        normals.push(mix(normal))
      }
      light.push(ao.getX(j) * u + ao.getX(k) * v + ao.getX(l) * w, part.getX(j), rng())
    }
  }
  const result = new T.BufferGeometry()
  result.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  result.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  result.setAttribute('detail', new T.Float32BufferAttribute(light, 3))
  return result
}

const lighting = `
uniform float opacity,heat,time,discharge,px;
uniform vec3 focus;
varying vec3 ink;
vec3 illuminate(vec3 pos,float ao,float seed,float dots){
  vec3 v=(modelViewMatrix*vec4(pos,1.)).xyz;
  vec3 n=normalize(normalMatrix*normal);
  float facing=max(0.,dot(n,normalize(-v)));
  float rim=pow(1.-facing,2.1);
  float k=clamp(dot(n,normalize(vec3(-.52,.82,.55)))*.65+.47,.13,1.);
  float dist=length(pos-focus);
  float hot=(1.-smoothstep(3.,11.,dist))*heat;
  float sweep=exp(-abs(dist-10.*fract(time*.55))*.94)*heat;
  float energy=exp(-abs(pos.x+30.-60.*fract(discharge))*1.08)*step(.001,discharge);
  vec3 tint=mix(vec3(.395,.593,.78),vec3(.9,.95,.99),k);
  vec3 orange=vec3(1.,.302,.061);
  vec3 base=tint*(.14+.65*k+.42*rim)*pow(ao,1.08);
  if(dots<.5)return mix(base*.102,orange*(.14+.21*ao),hot)+vec3(.012,.023,.04);
  base*=.43+.59*seed;
  base+=vec3(.12,.2,.3)*rim*ao;
  base=mix(base,orange*(.5+ao),max(hot,.86*step(.978,seed)));
  return base+vec3(1.,.39,.14)*(sweep*.82+energy*1.42);
}`

export function digitalBrain(parent, { geo, foci }) {
  const root = new T.Group()
  parent.add(root)
  const uniforms = {
    opacity: { value: 0 },
    heat: { value: 0 },
    time: { value: 0 },
    discharge: { value: 0 },
    px: { value: 1 },
    focus: { value: foci[0] },
  }
  const body = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: true,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
      vertexShader:
        lighting +
        `
      attribute float ao,part;
      void main(){
        ink=illuminate(position,ao,0.,0.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `varying vec3 ink;uniform float opacity;
    void main(){gl_FragColor=vec4(ink,opacity);}`,
    }),
  )
  const shell = sample(geo)
  const field = new T.Points(
    shell,
    new T.ShaderMaterial({
      uniforms,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      vertexShader:
        lighting +
        `attribute vec3 detail;
      void main(){
        ink=illuminate(position,detail.x,detail.z,1.)*opacity*(detail.y==1.?.81:1.);
        vec4 v=modelViewMatrix*vec4(position,1.);
        v.z+=.042;
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(px*(.092+detail.z*.085)*projectionMatrix[1][1]/max(1.,-v.z),1.13,4.95);
      }`,
      fragmentShader: `varying vec3 ink;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(ink*(1.-smoothstep(.095,.524,r)),1.);
      }`,
    }),
  )
  body.renderOrder = 1
  field.renderOrder = 2
  root.add(body, field)
  const fibers = [],
    routes = [],
    rng = seeded(10798)
  const pairs = [
    [0, 1],
    [1, 2],
    [2, 3],
    [0, 4],
    [4, 5],
    [0, 5],
    [1, 5],
    [5, 6],
    [1, 6],
    [2, 6],
    [6, 3],
    [6, 7],
    [7, 3],
    [2, 7],
    [1, 3],
  ]
  for (const [j, k] of pairs) {
    const a = foci[j],
      b = foci[k]
    for (let branch = 0; branch < 3; branch++) {
      const mid = a.clone().lerp(b, 0.5)
      mid.z = Math.max(a.z, b.z, 21.6) + rng() * 5
      mid.x += rng() * 4 - 2
      mid.y += rng() * 10 - 5
      const curve = new T.QuadraticBezierCurve3(a, mid, b)
      const shift = rng()
      for (let i = 0; i < 32; i++)
        for (const t of [i / 32, (i + 1) / 32]) {
          fibers.push(...curve.getPoint(t).toArray())
          routes.push(t, shift, branch)
        }
    }
  }
  const strands = new T.BufferGeometry()
  strands.setAttribute('position', new T.Float32BufferAttribute(fibers, 3))
  strands.setAttribute('route', new T.Float32BufferAttribute(routes, 3))
  const synapses = new T.LineSegments(
    strands,
    new T.ShaderMaterial({
      uniforms,
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      vertexShader: `attribute vec3 route; varying vec3 tint;
      uniform float opacity,time,discharge,heat; uniform vec3 focus;
      void main(){
        float t=fract(route.y+time*.23+discharge);
        float signal=exp(-abs(t-route.x)*22.);
        float strong=1.-smoothstep(1.,17.,length(position-focus));
        vec3 col=vec3(.18,.22,.29)+vec3(.98,.365,.044)*(signal+discharge*.65+heat*strong);
        tint=col*opacity*(route.z<.5?1.07:.59);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}`,
    }),
  )
  synapses.renderOrder = 3
  const pulses = new T.Points(
    strands,
    new T.ShaderMaterial({
      uniforms,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      vertexShader: `attribute vec3 route;uniform float time,discharge,opacity,px;
      varying float power;
      void main(){
        float t=fract(route.y+time*.23+discharge);
        power=(1.-smoothstep(.0,.046,abs(t-route.x)))*opacity;
        power*=route.z<.5?.83:.085;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=clamp(px*.021,8.,26.);
      }`,
      fragmentShader: `varying float power;void main(){
      float r=length(gl_PointCoord-.5);
      gl_FragColor=vec4((vec3(1.,.32,.045)*exp(-r*r*22.)+
        vec3(1.,.72,.53)*exp(-r*r*177.))*power,1.);
    }`,
    }),
  )
  pulses.renderOrder = 4
  root.add(synapses, pulses)
  function update(alpha, i, hot, time, discharge, height) {
    root.visible = alpha > 0.001
    uniforms.opacity.value = alpha
    uniforms.heat.value = hot
    uniforms.focus.value = foci[Math.max(0, i)]
    uniforms.time.value = time
    uniforms.discharge.value = discharge
    uniforms.px.value = height
  }
  return { update, points: shell.attributes.position, foci }
}
