// node scripts/assets/brain.mjs path/to/anatomical-brain-16-cm-willitblender.glb
// Derive a compact, untextured surface from WillItBlender's CC0 model.
import fs from 'node:fs'
import { deflateSync } from 'node:zlib'
import * as T from 'three'

const glb = fs.readFileSync(process.argv[2])
const jsonSize = glb.readUInt32LE(12)
const meta = JSON.parse(glb.toString('utf8', 20, 20 + jsonSize))
function read(index, n) {
  const a = meta.accessors[index],
    view = meta.bufferViews[a.bufferView]
  const offset = glb.byteOffset + 28 + jsonSize + (view.byteOffset || 0) + (a.byteOffset || 0)
  const Type = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType]
  return new Type(glb.buffer, offset, a.count * n)
}
const xyz = [],
  indices = [],
  parts = []
for (const name of ['brain_left', 'brain_right', 'cerebellum', 'brainstem']) {
  const node = meta.nodes.find((n) => n.name === name)
  const item = meta.meshes[node.mesh].primitives[0]
  const pos = read(item.attributes.POSITION, 3)
  const src = read(item.indices, 1)
  const unique = new Map(),
    remap = []
  // Rotate into a lateral view with the frontal pole at the viewer's left.
  for (let i = 0; i < pos.length; i += 3) {
    const p = [-pos[i + 2], pos[i + 1], pos[i]].map((v) => Math.round(v * 330 * 128))
    const key = p.join('_')
    if (!unique.has(key)) {
      unique.set(key, xyz.length / 3)
      xyz.push(...p)
      parts.push(name === 'cerebellum' ? 1 : name === 'brainstem' ? 2 : 0)
    }
    remap.push(unique.get(key))
  }
  for (let i = 0; i < src.length; i += 3) {
    const a = remap[src[i]],
      b = remap[src[i + 1]],
      c = remap[src[i + 2]]
    if (a !== b && a !== c && b !== c) indices.push(a, b, c)
  }
}
const n = xyz.length / 3
const geo = new T.BufferGeometry()
geo.setAttribute(
  'position',
  new T.Float32BufferAttribute(
    xyz.map((v) => v / 128),
    3,
  ),
)
geo.setIndex(indices)
geo.computeVertexNormals()
const normal = geo.attributes.normal.array
// Orthographic z-buffers in a Fibonacci distribution give the point shader
// a view-independent estimate of how much light reaches each fold.
const dim = 320,
  depth = new Float32Array(dim * dim)
const xs = new Float32Array(n),
  ys = new Float32Array(n),
  zs = new Float32Array(n)
const ao = new Float32Array(n),
  total = new Float32Array(n)
for (let sample = 0; sample < 56; sample++) {
  const y = 1 - (2 * (sample + 0.5)) / 56,
    theta = sample * 2.39996323,
    k = Math.sqrt(1 - y * y)
  const w = new T.Vector3(k * Math.cos(theta), y, k * Math.sin(theta))
  const u = new T.Vector3(-Math.sin(theta), 0, Math.cos(theta)),
    v = w.clone().cross(u)
  const p = new T.Vector3()
  depth.fill(-1000)
  for (let i = 0; i < n; i++) {
    p.fromArray(xyz, i * 3).multiplyScalar(1 / 128)
    xs[i] = u.dot(p) * 4.75 + dim / 2
    ys[i] = v.dot(p) * 4.75 + dim / 2
    zs[i] = w.dot(p)
  }
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i],
      b = indices[i + 1],
      c = indices[i + 2]
    const x = xs[a],
      y = ys[a],
      ux = xs[b] - x,
      uy = ys[b] - y,
      vx = xs[c] - x,
      vy = ys[c] - y
    const area = ux * vy - uy * vx
    if (Math.abs(area) < 0.01) continue
    const x0 = Math.ceil(Math.min(x, xs[b], xs[c])),
      x1 = Math.max(x, xs[b], xs[c])
    const y0 = Math.ceil(Math.min(y, ys[b], ys[c])),
      y1 = Math.max(y, ys[b], ys[c])
    for (let j = y0; j <= y1; j++)
      for (let k = x0; k <= x1; k++) {
        const s = ((k - x) * vy - (j - y) * vx) / area,
          t = (ux * (j - y) - uy * (k - x)) / area
        if (s < 0 || t < 0 || s + t > 1) continue
        const value = zs[a] + s * (zs[b] - zs[a]) + t * (zs[c] - zs[a])
        const o = j * dim + k
        if (value > depth[o]) depth[o] = value
      }
  }
  for (let i = 0; i < n; i++) {
    const q = p.fromArray(normal, i * 3).dot(w)
    if (q <= 0) continue
    total[i] += q
    const z = depth[Math.round(ys[i]) * dim + Math.round(xs[i])] - zs[i]
    if (z < 0.29) ao[i] += q
  }
}
const out = Buffer.alloc(8 + n * 8 + indices.length * 4)
out.writeUInt32LE(n)
out.writeUInt32LE(indices.length, 4)
new Int16Array(out.buffer, 8, xyz.length).set(xyz)
for (let i = 0; i < n; i++) {
  out[8 + 6 * n + i] = Math.round((255 * ao[i]) / (total[i] || 1))
  out[8 + 7 * n + i] = parts[i]
}
const idx = new Int32Array(out.buffer, 8 + n * 8, indices.length)
for (let i = 0; i < indices.length; i++) idx[i] = indices[i] - (indices[i - 1] || 0)
const bytes = deflateSync(out, { level: 9 })
fs.writeFileSync('assets/brain.deflate', bytes)
console.log({ n, triangles: indices.length / 3, bytes: bytes.length })
