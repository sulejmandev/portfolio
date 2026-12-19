// Usage: node scripts/assets/geography.mjs <folder containing jordan.osm.pbf, a.png, b.png>
import fs from 'node:fs'
import path from 'node:path'
import { deflateSync } from 'node:zlib'
import parseOSM from 'osm-pbf-parser'
import sharp from 'sharp'

const source = process.argv[2]
const origin = [31.962, 35.909]
const easting = 111320 * Math.cos((origin[0] * Math.PI) / 180)
const toLocal = (lat, lon) => [
  Math.round((lon - origin[1]) * easting),
  Math.round((origin[0] - lat) * 111100),
]
const hints = (t) => parseFloat(t.height) || parseInt(t['building:levels'], 10) * 3.35 || 0
const nodes = new Map(),
  buildings = [],
  roads = [],
  named = []
const names = /[Rr]otana|[Aa]bdali|[Bb]oulevard|[Tt]ower|روتانا|العبدلي|[Ww] [Aa]mman/
const width = {
  motorway: 5,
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
const osm = parseOSM()
const complete = new Promise((resolve, reject) => {
  osm.on('end', resolve)
  osm.on('error', reject)
})
osm.on('data', (batch) => {
  for (const item of batch) {
    if (item.type === 'node') {
      if (Math.abs(item.lat - origin[0]) < 0.053 && Math.abs(item.lon - origin[1]) < 0.059) {
        const pt = toLocal(item.lat, item.lon)
        nodes.set(item.id, pt)
        const label = item.tags?.['name:en'] || item.tags?.name || ''
        if (Math.abs(pt[0]) < 1800 && Math.abs(pt[1]) < 1500 && names.test(label))
          named.push([label, ...pt])
      }
    } else if (item.type === 'way') {
      const t = item.tags
      if (!t || !(t.building || t['building:part'] || width[t.highway])) continue
      const points = item.refs.map((n) => nodes.get(n)).filter(Boolean)
      if (points.length < 2) continue
      let x = 0,
        z = 0
      const shape = []
      for (const [a, b] of points) {
        if (a === shape.at(-2) && b === shape.at(-1)) continue
        shape.push(a, b)
        x += a
        z += b
      }
      if (shape.length < 4) continue
      if (t.highway && width[t.highway]) {
        if ((Math.hypot(x, z) * 2) / shape.length < (width[t.highway] > 2 ? 3350 : 2350))
          roads.push([width[t.highway], shape])
        continue
      }
      if (item.refs[0] !== item.refs.at(-1) || shape.length < 8) continue
      x = Math.round((x * 2) / shape.length)
      z = Math.round((z * 2) / shape.length)
      const d = Math.hypot(x, z)
      if (d > 2150 && hints(t) < 65) continue
      shape.splice(-2)
      const h = Math.round(parseFloat(t.height) || parseInt(t['building:levels'], 10) * 3.35 || 0)
      const name = t['name:en'] || t.name || ''
      if ((names.test(name) || h > 56) && d < 1900) named.push([name, x, z, h, shape.length / 2])
      buildings.push([h, shape])
    }
  }
})
fs.createReadStream(path.join(source, 'jordan.osm.pbf')).pipe(osm)
await complete
const terrain = await Promise.all(
  ['a', 'b'].map(async (name) =>
    sharp(path.join(source, `${name}.png`))
      .removeAlpha()
      .raw()
      .toBuffer(),
  ),
)
const heights = new Uint8Array(256 * 288)
for (let i = 0; i < heights.length; i++) {
  const j = i + 256 * 80
  const rgb = terrain[j >> 16],
    k = (j % 65536) * 3
  heights[i] = Math.min(
    255,
    Math.max(0, Math.round((rgb[k] * 256 + rgb[k + 1] + rgb[k + 2] / 256 - 32768 - 450) / 2)),
  )
}
const data = { origin, buildings, roads, heights: Buffer.from(heights).toString('base64') }
const compact = deflateSync(JSON.stringify(data), { level: 9 })
fs.writeFileSync('assets/district.deflate', compact)
fs.writeFileSync(path.join(source, 'district.json'), JSON.stringify(data))
console.log({
  nodes: nodes.size,
  buildings: buildings.length,
  roads: roads.length,
  bytes: compact.length,
})
console.log(named.slice(0, 90))
