// Build a compact, offline Amman–Irbid corridor. Inputs are kept outside the site.
// Usage: node scripts/assets/north.mjs <directory with jordan.osm.pbf and the Terrarium tiles>
import fs from 'node:fs'
import path from 'node:path'
import { deflateSync } from 'node:zlib'
import parse from 'osm-pbf-parser'
import sharp from 'sharp'

const dir = process.argv[2]
const file = (f) => path.join(dir, f)
const rad = Math.PI / 180,
  metres = 111320 * Math.cos(31.962 * rad)
const project = (lat, lon) => [
  Math.round((lon - 35.909) * metres),
  Math.round((31.962 - lat) * 111100),
]
const width = {
  motorway: 6,
  motorway_link: 3,
  trunk: 5,
  trunk_link: 3,
  primary: 4,
  secondary: 3,
  tertiary: 3,
  primary_link: 2,
  secondary_link: 2,
  tertiary_link: 2,
  residential: 2,
  unclassified: 2,
  living_street: 2,
  service: 1,
  pedestrian: 1,
}
const targets = [672749488, 688236432, 547126568, 1220067384]
const centers = [
  [-4472, -1434],
  [-3673, -3186],
  [-1875, -257],
  [-4039, -63281],
]
const near = (x, z) => Math.min(...centers.map(([u, v]) => Math.hypot(x - u, z - v)))
const nodes = new Map(),
  buildings = [],
  roads = [],
  network = [],
  lights = []
const osm = parse()
const done = new Promise((resolve, reject) => {
  osm.on('end', resolve)
  osm.on('error', reject)
})
osm.on('data', (batch) => {
  for (const i of batch) {
    const t = i.tags || {}
    if (i.type === 'node') {
      if (i.lat >= 31.8 && i.lat <= 32.74 && i.lon >= 35.45 && i.lon <= 36.33)
        nodes.set(i.id, project(i.lat, i.lon))
      continue
    }
    const rank = width[t.highway]
    if (i.type !== 'way' || (!rank && !t.building && !t['building:part'])) continue
    const a = []
    for (const ref of i.refs) {
      const p = nodes.get(ref)
      if (p && (p[0] !== a.at(-2) || p[1] !== a.at(-1))) a.push(...p)
    }
    if (a.length < 4) continue
    const mid = 2 * Math.floor(a.length / 4),
      x = a[mid],
      z = a[mid + 1]
    const r = near(x, z),
      urban = Math.min(Math.hypot(x + 2400, z + 1250), Math.hypot(x + 4850, z + 65100))
    if (rank) {
      if (r < 930 && Math.hypot(x, z) > 2090) roads.push([Math.min(5, rank), a])
      // Sample the street network at city and country scales. Keep the curves
      // at close range and decimate secondary roads outside the two cities.
      const detailed = urban < 8500
      if (rank >= 3 || (detailed && rank >= 2)) {
        const line = []
        const spacing = detailed ? 24 : 100
        for (let j = 0; j < a.length; j += 2) {
          if (
            j !== 0 &&
            j < a.length - 2 &&
            Math.hypot(a[j] - line.at(-2), a[j + 1] - line.at(-1)) < spacing
          )
            continue
          line.push(a[j], a[j + 1])
        }
        if (line.length >= 4) network.push([rank, line])
      }
      if (rank >= 2 && Math.abs(x) < 33000 && z > -80000 && z < 12500) {
        const step = detailed ? 58 : rank > 3 ? 134 : 230
        for (let j = 0; j < a.length - 2; j += 2) {
          const dx = a[j + 2] - a[j],
            dz = a[j + 3] - a[j + 1],
            length = Math.hypot(dx, dz)
          const offset = ((i.id % 7919) * 0.33981 + j * 0.382) % 1
          for (let k = step * offset; k < length; k += step) {
            lights.push(
              Math.round(a[j] + (k * dx) / length),
              Math.round(a[j + 1] + (k * dz) / length),
              rank,
            )
          }
        }
      }
    } else if (a.length >= 8 && a[0] === a.at(-2) && a[1] === a.at(-1) && r < 880) {
      const selected = targets.includes(i.id)
      if (!selected && Math.hypot(x, z) < 2150) continue
      const h = Math.round(parseFloat(t.height) || parseInt(t['building:levels'], 10) * 3.35 || 0)
      buildings.push([h, a.slice(0, -2), selected ? i.id : 0])
    }
  }
})
fs.createReadStream(file('jordan.osm.pbf')).pipe(osm)
await done
for (const id of targets)
  if (!buildings.some((b) => b[2] === id)) throw Error(`Missing landmark ${id}`)
const tiles = new Map()
for (const [zoom, columns, rows] of [
  [9, [306, 307], [206, 207, 208]],
  [12, [2455, 2456], [1655, 1656]],
  [12, [2455, 2456, 2457], [1663, 1664]],
]) {
  for (const x of columns)
    for (const y of rows) {
      const key = [zoom, x, y].join('-'),
        dst = file(`${key}.png`)
      if (!fs.existsSync(dst)) {
        const r = await fetch(
          'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/' +
            zoom +
            '/' +
            x +
            '/' +
            y +
            '.png',
        )
        if (!r.ok) throw Error(`${r.status} ${dst}`)
        fs.writeFileSync(dst, Buffer.from(await r.arrayBuffer()))
      }
      tiles.set(key, await sharp(dst).removeAlpha().raw().toBuffer())
    }
}
function sample(x, z, zoom) {
  const y = 31.962 - z / 111100,
    lon = 35.909 + x / metres
  const u = ((lon + 180) / 360) * 2 ** zoom * 256 - 0.5
  const v = (1 - Math.asinh(Math.tan(y * rad)) / Math.PI) * 2 ** zoom * 128 - 0.5
  const height = (a, b) => {
    const tile = tiles.get([zoom, a >> 8, b >> 8].join('-'))
    if (!tile) throw Error(`Missing elevation tile ${[zoom, a >> 8, b >> 8].join('/')}`)
    const i = 3 * ((b % 256) * 256 + (a % 256))
    return tile[i] * 256 + tile[i + 1] + tile[i + 2] / 256 - 32768
  }
  const a = Math.floor(u),
    b = Math.floor(v),
    p = u - a,
    q = v - b
  return (
    Math.round(
      (1 - q) * ((1 - p) * height(a, b) + p * height(a + 1, b)) +
        q * ((1 - p) * height(a, b + 1) + p * height(a + 1, b + 1)),
    ) - 875
  )
}
function grid(zoom, x0, z0, step, w, h) {
  const data = new Int16Array(w * h)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) data[j * w + i] = sample(x0 + i * step, z0 + j * step, zoom)
  return [x0, z0, step, w, h, Buffer.from(data.buffer).toString('base64')]
}
const heights = [
  grid(9, -60800, -105600, 320, 375, 452),
  grid(12, -6940, -6490, 40, 298, 267),
  grid(12, -7120, -67400, 40, 156, 168),
]
const bytes = deflateSync(JSON.stringify({ buildings, roads, network, lights, heights }), {
  level: 9,
})
fs.writeFileSync('assets/north.deflate', bytes)
console.log({
  buildings: buildings.length,
  roads: roads.length,
  network: network.length,
  lights: lights.length / 3,
  bytes: bytes.length,
})
