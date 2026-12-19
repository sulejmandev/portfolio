import { setupAmbience } from './app/ambience.js'
import { createHud } from './app/hud.js'
import { navigation } from './app/navigation.js'
import { start } from './app/scene.js'
import { jobs as locations } from './content/experience.ts'
import { $ } from './shared/dom.js'
import { LAST, MAP, nearest, places } from './tour/timeline.ts'

export function mountTour({ signal, replaceHash, playback }) {
  const frame = $('frame')
  const context = {
    signal,
    replaceHash,
    playback,
    on(target, type, handler, options) {
      target?.addEventListener(type, handler, { ...options, signal })
    },
    frame,
    lens: $('lens'),
    menu: $('directory'),
    inline: frame.hasAttribute('data-inline'),
    sample: frame.hasAttribute('data-sample'),
    reduce: matchMedia('(prefers-reduced-motion: reduce)'),
    dirty: true,
    invalidate: () => {
      context.dirty = true
    },
  }
  // The geography renderer annotates these copies with computed roof coordinates.
  const jobs = locations.map((job) => ({ ...job }))
  setupAmbience(signal)
  const hud = createHud(context, jobs)
  const nav = navigation(context)
  start(context, jobs, nav, hud).catch((error) => {
    if (signal.aborted) return
    console.error(error)
    frame.classList.add('flat')
    const read = () => {
      const t = nearest(nav.time)
      $('profile').inert = t !== 1
      frame.style.setProperty('--home', t === 0 ? '1' : '0')
      frame.style.setProperty('--bio', t === 1 ? '1' : '0')
      hud.updateNavigation(t, {
        id: places.indexOf(t),
        mapFade: t === MAP ? 1 : 0,
        detail: t > MAP && t <= LAST ? 1 : 0,
      })
      nav.syncAddress(t)
    }
    nav.connect(read, { flat: true })
    read()
    $('notice').hidden = false
    $('notice').textContent = 'Enable WebGL 2 for the 3D tour.'
  })
}
