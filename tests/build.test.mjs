import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { compile, embed, standalone } from '../scripts/bundle.mjs'
import { routeTime } from '../src/tour/timeline.ts'

test('The offline export embeds the CV, both fonts and all geometry', async () => {
  const bundle = await compile()
  const html = standalone(bundle)
  for (const name of [
    'Sulejman-CV.pdf',
    'space.woff2',
    'plex.woff2',
    'brain.deflate',
    'north.deflate',
    'district.deflate',
  ]) {
    const encoded = readFileSync(`assets/${name}`).toString('base64')
    assert.ok(html.includes(encoded), name)
  }
  assert.ok(!/\/\*(STYLES|BUNDLE)\*\/|<script[^>]+src=/.test(html))
  assert.ok(html.includes('<script>') && html.includes('id="portfolio"'))
  assert.ok(embed(bundle, 'projects').includes(`data-start="${routeTime('projects')}"`))
  assert.ok(embed(bundle, 'delivery').includes('data-delivery="3.23"'))
  assert.ok(embed(bundle, null, 1.5).includes('data-sample="1.5"'))
})
