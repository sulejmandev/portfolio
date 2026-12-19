import { build } from 'esbuild'
import { metadata } from '../src/content/metadata.ts'
import { routeTime } from '../src/tour/timeline.ts'

export const options = {
  entryPoints: ['src/offline.tsx'],
  outdir: 'build',
  write: false,
  bundle: true,
  format: 'iife',
  minify: true,
  loader: { '.deflate': 'dataurl', '.pdf': 'dataurl', '.woff2': 'dataurl' },
  jsx: 'automatic',
  target: 'es2023',
  legalComments: 'eof',
  define: { 'process.env.NODE_ENV': '"production"' },
}

export async function compile() {
  const { outputFiles } = await build(options)
  const css = outputFiles.find((file) => file.path.endsWith('.css')).text
  const js = outputFiles.find((file) => file.path.endsWith('.js')).text
  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#07090b">
<title>${metadata.title}</title>
<meta name="description" content="${metadata.description}">
<link rel="icon" href="${metadata.icon}">
<style>/*STYLES*/</style>
</head><body><div id="portfolio"></div>
<script>${js.replaceAll('</script', '<\\/script')}</script>
</body></html>`
  return { html, css }
}

export function standalone({ css, html }) {
  return html.replace('/*STYLES*/', () => css)
}

// Embedded demos share all scenes and controls with the full page.
export function embed({ css, html }, start, sample) {
  const styles =
    css
      .replaceAll('14.2vh', '116px')
      .replaceAll('11vh', '86px')
      .replaceAll('14svh', '66px')
      .replaceAll('10vh', '57px')
      .replaceAll('6vh', '36px') +
    '\n#frame{height:auto}#lens{position:relative;height:clamp(570px,62vw,880px);border-radius:var(--radius,12px)}'
  const legacy = { brain: 'skills', skills: 'stop-5', south: 'stop-1', experience: 'about' }
  const route = Object.hasOwn(legacy, start) ? legacy[start] : start
  const at = routeTime(route ?? 'home')
  const attrs =
    sample !== undefined
      ? `data-sample="${Number(sample)}"`
      : `data-start="${at}"${start === 'delivery' ? ' data-delivery="3.23"' : ''}`
  return html
    .replace('/*STYLES*/', () => styles)
    .replace('<div id="portfolio">', `<div id="portfolio" data-inline ${attrs}>`)
}
