import { globSync } from 'node:fs'
import { posix } from 'node:path'
import { build } from 'esbuild'
import { options } from './bundle.mjs'

// Use the bundler's actual graph, including re-exports and dynamic imports.
const { metafile } = await build({
  ...options,
  entryPoints: ['src/router.tsx', 'src/offline.tsx'],
  metafile: true,
  packages: 'external',
  minify: false,
})
const inputs = metafile.inputs
const visited = new Set()
const visiting = new Set()
const errors = []
function allowed(from, to) {
  const [, layer, feature] = from.split('/')
  if (!to.startsWith('src/')) return to.startsWith('assets/') && /\.(deflate|pdf|woff2)$/.test(to)
  if (
    [
      'main.js',
      'router.tsx',
      'offline.tsx',
      'routeTree.gen.ts',
      'routes',
      'styles',
      'app',
    ].includes(layer)
  )
    return true
  if (to.startsWith('src/shared/')) return true
  if (layer === 'shared') return false
  if (to.startsWith('src/content/')) return true
  if (layer === 'content') return false
  if (to.startsWith('src/tour/')) return true
  return layer === 'features' && to.startsWith(`src/features/${feature}/`)
}
function visit(file) {
  if (visiting.has(file)) {
    errors.push(`Circular import through ${file}`)
    return
  }
  if (visited.has(file)) return
  visiting.add(file)
  for (const dependency of inputs[file].imports) {
    if (dependency.external) continue
    if (!allowed(file, dependency.path)) errors.push(`${file} imports ${dependency.path}`)
    visit(dependency.path)
  }
  visiting.delete(file)
  visited.add(file)
}
visit('src/router.tsx')
visit('src/offline.tsx')
for (const filename of globSync('src/**/*.{ts,tsx,js}')) {
  const file = posix.normalize(filename.replaceAll('\\', '/'))
  if (!visited.has(file)) errors.push(`Unreachable module ${file}`)
}
if (errors.length) throw Error(errors.join('\n'))
console.log('All source modules reachable. No cycles or cross-feature imports.')
