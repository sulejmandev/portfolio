import fs from 'node:fs'
import path from 'node:path'
import { compile, embed, standalone } from './bundle.mjs'

export async function buildSite() {
  const bundle = await compile()
  const page = standalone(bundle)
  fs.mkdirSync('build', { recursive: true })
  fs.writeFileSync('build/index.html', page)
  for (const directory of ['build', 'build/client']) {
    if (!fs.existsSync(directory)) continue
    for (const file of [
      'Sulejman-CV.pdf',
      'LICENSE-spacegrotesk.txt',
      'ibm-plex-mono-LICENSE.txt',
    ]) {
      fs.copyFileSync(path.join('assets', file), path.join(directory, file))
    }
  }
  fs.mkdirSync('amman', { recursive: true })
  fs.writeFileSync('amman/Amman.html', page)
  console.log('Built offline copies at build/index.html and amman/Amman.html')
  return bundle
}

if (import.meta.main) {
  const bundle = await buildSite()
  const [directory, at = '0', start] = process.argv.slice(2)
  if (directory) {
    if (!Number.isFinite(Number(at))) throw Error('Sample position must be numeric')
    fs.mkdirSync(directory, { recursive: true })
    fs.writeFileSync(path.join(directory, 'inline.html'), embed(bundle, start))
    fs.writeFileSync(path.join(directory, 'sample.html'), embed(bundle, start, at))
  }
}
