import { gsap } from 'gsap'
import * as T from 'three'
import { contactDesk } from '../features/contact/contact.js'
import { district } from '../features/experience/district.js'
import { mapLabels } from '../features/experience/labels.js'
import { city, geography } from '../features/geography/city.js'
import { walkThrough } from '../features/projects/tour.js'
import { anatomy } from '../features/skills/brain.js'
import { buildSkills } from '../features/skills/skills.js'
import { studioCamera } from '../features/studio/camera.js'
import { studio } from '../features/studio/office.js'
import { $ } from '../shared/dom.js'
import { clamp as bound, smooth } from '../shared/math.ts'
import { CITY_END, DISSOLVE, LANDING, LAST } from '../tour/timeline.ts'

const V = (...args) => new T.Vector3(...args)
const num = (v, places = 0) => v.toFixed(places)

export async function start(context, jobs, nav, hud) {
  const { frame, lens, inline, sample, menu, reduce, invalidate, signal, playback, on } = context
  const pin = $('pin'),
    profile = $('profile'),
    canvas = $('world')
  const [data, cortex] = await Promise.all([geography(signal), anatomy(signal)])
  if (signal.aborted) return
  const compact = lens.clientWidth < 680 || navigator.hardwareConcurrency <= 4
  const eastMetres = 111320 * Math.cos((data.origin[0] * Math.PI) / 180)
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  })
  signal.addEventListener('abort', () => renderer.dispose(), { once: true })
  renderer.setClearColor(0x070a0f, 1)
  const scene = new T.Scene()
  scene.fog = new T.Fog(0x05070b, 3, 80)
  const camera = new T.PerspectiveCamera(49, 1, 0.45, 5100)
  const world = city(data, compact, jobs)
  const set = studio(world, renderer)
  scene.add(world.group)
  const print = set.identity.uniforms
  const experience = district(scene, camera, world, set.identity, jobs)
  const studioTour = buildSkills(camera, data, cortex)
  const street = walkThrough(renderer, studioTour, nav.jump, data, camera)
  world.group.updateMatrixWorld(true)
  // Resizing during the city build must not sample the tower's animated scale.
  const studioBase = world.local.matrixWorld.clone()
  const deskBase = set.support.matrixWorld.clone()
  const local = (...v) => V(...v).applyMatrix4(studioBase)
  const desk = (...v) => V(...v).applyMatrix4(deskBase)

  let vertical,
    w,
    h,
    clock = 0
  const rig = studioCamera({ world, set, scene, camera, local, desk, reduce, sample })
  const mail = contactDesk({
    set,
    scene,
    world,
    camera,
    desk,
    local,
    reduce,
    invalidate,
    playback,
    on,
    signal,
  })
  const labels = mapLabels({ frame, world, camera, data, jobs, experience, hud })
  const proj = V()
  function layout() {
    w = lens.clientWidth
    h = lens.clientHeight
    if (!w || !h) return
    const small = (w <= 640 && h >= 480) || w / h < 0.8
    vertical = small || w / h < 0.97
    if (inline) frame.style.setProperty('--middle', `${lens.getBoundingClientRect().top + h / 2}px`)
    frame.classList.toggle('vertical', vertical)
    frame.classList.toggle('low', h <= 440 && w > h)
    frame.classList.toggle('short', h < 705)
    camera.aspect = w / h
    renderer.setPixelRatio(Math.min(2, devicePixelRatio, Math.sqrt(2740000 / (w * h))))
    renderer.setSize(w, h, false)
    print.resolution.value = canvas.height

    rig.layout(w, h, vertical)
    nav.align()
    invalidate()
  }
  layout()
  const observer = new ResizeObserver(layout)
  observer.observe(lens)
  signal.addEventListener(
    'abort',
    () => {
      observer.disconnect()
      street.release()
    },
    { once: true },
  )
  function paint() {
    if (!w || !h) return
    const { time: t, shortcut, intro } = nav
    const returning = t > CITY_END
    const atStreet = t >= DISSOLVE && !returning
    const fraction = returning ? bound(t - LANDING) : bound(t)
    const back = bound((t - CITY_END) / (LANDING - CITY_END))

    const pos = camera.position
    const { look, home, bio, flight } = rig.draw(t, fraction, returning, vertical, intro, clock)
    const view = experience.draw(
      returning ? fraction : Math.min(t, DISSOLVE),
      vertical,
      shortcut?.brain ? null : shortcut,
    )
    if (returning && t < LANDING) street.approach(back, look)
    if (t > LAST && !returning) {
      view.detail = studioTour.draw(
        Math.min(t, DISSOLVE),
        vertical,
        view,
        world.clock.value,
        shortcut,
        hud.hint,
        canvas.height,
      )
      view.size = 0
    }

    mail.render(w, h, fraction, returning)
    labels(t, view, w, h, vertical, returning)
    proj.copy(rig.first).project(camera)
    const px = (proj.x + 1) * 0.5 * w,
      py = (1 - proj.y) * 0.5 * h
    pin.classList.toggle('flipped', px > w - 164)
    pin.style.left = `${px}px`
    pin.style.top = `${py}px`
    frame.style.setProperty(
      '--mark',
      String(
        (1 - smooth(0.1, 0.21, flight)) *
          smooth(0.72, 0.96, intro) *
          (returning ? smooth(0.83, 0.974, back) : 1),
      ),
    )
    frame.style.setProperty('--home', String(home))
    frame.style.setProperty('--bio', String(bio))
    hud.updateNavigation(t, view, shortcut)
    nav.syncAddress(t)
    frame.style.setProperty(
      '--alt',
      String(0.12 + 0.78 * (1 - Math.min(1, Math.max(0, (pos.y - world.focus.y + 29) / 350)))),
    )
    $('height').textContent = num(Math.max(0, pos.y - data.height(pos.x, pos.z)))
    $('coord').textContent =
      num(data.origin[0] - pos.z / 111100, 4) +
      '° N  /  ' +
      num(data.origin[1] + pos.x / eastMetres, 4) +
      '° E'
    if (profile.inert !== bio < 0.7) profile.inert = bio < 0.7
    $('opening').setAttribute('aria-hidden', String(home < 0.2))
    if (!atStreet) studioTour.render(renderer, scene, returning ? 0 : t)
    street.draw(t, world.clock.value, w, h, back)

    context.dirty = false
  }
  nav.connect(paint, { delivery: mail.selectDelivery })
  const started = performance.now()
  paint()
  let last = 0
  if (sample) return
  function tick(_, dt) {
    if (document.hidden || menu.open) return
    const now = performance.now()
    if (!reduce.matches) clock += Math.min(60, dt) / 1000
    if (
      !context.dirty &&
      (nav.animating || (!nav.moving && nav.intro === 1 && (reduce.matches || now - last < 32)))
    )
      return
    last = now
    if (nav.intro !== 1) nav.intro = bound((now - started) / 2150)
    nav.advance(dt)
    paint()
  }
  gsap.ticker.add(tick)
  signal.addEventListener('abort', () => gsap.ticker.remove(tick), { once: true })
}
