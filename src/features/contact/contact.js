import * as T from 'three'
import { duration, journey, stills } from '../../content/delivery.ts'
import { $ } from '../../shared/dom.js'
import { smooth } from '../../shared/math.ts'
import { mailFlight } from './delivery/flight.js'

const V = (...v) => new T.Vector3(...v)
const clamp = T.MathUtils.clamp

// Project the form's top-left CSS origin into the monitor's local XY plane.
// Preserve homogeneous w so the controls follow the glass in perspective.
function monitorMatrix(display, camera, width, height, w, h) {
  display.updateWorldMatrix(true, false)
  const matrix = new T.Matrix4().set(
    w / 2,
    0,
    0,
    w / 2,
    0,
    -h / 2,
    0,
    h / 2,
    0,
    0,
    1,
    0,
    0,
    0,
    0,
    1,
  )
  matrix
    .multiply(camera.projectionMatrix)
    .multiply(camera.matrixWorldInverse)
    .multiply(display.matrixWorld)
  matrix.multiply(
    new T.Matrix4().set(
      1.596 / width,
      0,
      0,
      -0.798,
      0,
      -0.89 / height,
      0,
      0.445,
      0,
      0,
      1,
      0.001,
      0,
      0,
      0,
      1,
    ),
  )
  matrix.multiplyScalar(1 / matrix.elements[15])
  const a = matrix.elements
  a[2] = a[6] = a[8] = a[9] = a[11] = a[14] = 0
  a[10] = 1
  return `matrix3d(${a.join(',')})`
}

function typewriter(form, keys, reduce, invalidate, on) {
  const lit = new T.MeshBasicMaterial({ color: 0xff7027 })
  const rim = new T.LineBasicMaterial({ color: 0xffd085 })
  const down = new Map()
  let physical = 0
  const arabic = 'ضصثقفغعهخحجدشسيبلاتنمكطئءؤرىةوزظ'
  const layout = "QWERTYUIOP[]ASDFGHJKL;'ZXCVBNM,./"
  function press(code) {
    const key = keys.get(code)
    if (!key || reduce.matches) return
    down.set(key, performance.now())
    key.cap.material = lit
    key.cap.children[0].material = rim
    invalidate()
  }
  on(form, 'keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (keys.has(e.code)) {
      physical = performance.now()
      press(e.code)
    }
  })
  on(form, 'input', (e) => {
    if (performance.now() - physical < 60) return
    const c = e.data?.slice(-1).toUpperCase()
    const i = c ? arabic.indexOf(c) : -1
    const symbol = i < 0 ? c : layout[i]
    const code = {
      ' ': 'Space',
      '\n': 'Enter',
      ',': 'Comma',
      '.': 'Period',
      '/': 'Slash',
      '[': 'BracketLeft',
      ']': 'BracketRight',
      "'": 'Quote',
      ';': 'Semicolon',
      '@': 'Digit2',
    }[symbol]
    press(
      code ??
        (e.inputType?.startsWith('delete')
          ? 'Backspace'
          : symbol && /\d/.test(symbol)
            ? `Digit${symbol}`
            : symbol
              ? `Key${symbol}`
              : 'Enter'),
    )
  })
  return (enabled) => {
    const now = performance.now()
    for (const [key, started] of down) {
      const k = (now - started) / 215
      if (enabled && !reduce.matches && k < 1)
        key.cap.position.y = key.y - 0.021 * (1 - smooth(0.18, 0.98, k))
      else {
        key.cap.position.y = key.y
        key.cap.material = key.normal
        key.cap.children[0].material = key.edge
        down.delete(key)
      }
    }
  }
}

export function contactDesk({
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
}) {
  const view = $('contact-view'),
    form = $('compose'),
    frame = $('frame'),
    back = $('back-to-draft')
  const keys = typewriter(form, set.keys, reduce, invalidate, on)
  const voyage = mailFlight(scene, set, local)
  const panel = $('delivery'),
    toggle = $('play-delivery'),
    skip = $('skip-delivery')
  const demo = frame.dataset.delivery ?? (location.hash === '#delivery' ? '3.23' : undefined)
  let openedMail = false
  let playing = false,
    elapsed = 0,
    previous = 0,
    kind = '',
    paused = false,
    cover = false,
    shot = -1
  function controls() {
    const n = journey.findLastIndex(([time]) => elapsed >= time)
    if (shot !== n) {
      shot = n
      $('route-title').textContent = journey[n][1]
      $('route-caption').textContent =
        openedMail && n === journey.length - 1
          ? 'Send the draft from your email app.'
          : journey[n][2]
    }
    const end = elapsed >= duration
    const label = cover
      ? '▶ Play from desk'
      : end
        ? '↻ Replay'
        : reduce.matches
          ? 'Next shot'
          : paused
            ? '▶ Resume'
            : 'Ⅱ Pause'
    if (toggle.textContent !== label) toggle.textContent = label
    $('step-prev').disabled = n === 0
    $('step-next').disabled = end
    skip.hidden = end
  }
  function stop(focus = true) {
    if (!playing) return
    playing = false
    voyage.hide()
    panel.hidden = back.hidden = true
    frame.classList.remove('flying')
    if (focus) {
      view.inert = false
      $(openedMail ? 'open-draft' : 'preview-flight').focus({ preventScroll: true })
    }
    invalidate()
  }
  function play(at, external = false) {
    openedMail = external
    shot = -1
    panel.querySelector('.demo-mark').textContent = external
      ? 'Simulation · Delivery unverified'
      : 'Simulation · No data sent'
    playing = true
    cover = at !== undefined
    paused = cover || reduce.matches
    elapsed = cover ? clamp(Number(at) || 0, 0, duration) : reduce.matches ? stills[0] : 0
    previous = performance.now()
    frame.classList.add('flying')
    panel.hidden = back.hidden = false
    if (!cover) toggle.focus({ preventScroll: true })
    view.inert = true
    controls()
    invalidate()
  }
  function step(n) {
    cover = false
    paused = true
    elapsed = stills[clamp(n, 0, stills.length - 1)]
    controls()
    invalidate()
  }
  toggle.onclick = () => {
    if (cover || elapsed >= duration) {
      play(undefined, openedMail)
      return
    }
    if (reduce.matches) {
      step(shot + 1)
      return
    }
    paused = !paused
    previous = performance.now()
    controls()
    invalidate()
  }
  $('step-next').onclick = () => step(shot + 1)
  $('step-prev').onclick = () => step(shot - 1)
  skip.onclick = () => step(stills.length - 1)
  if (demo !== undefined) play(demo)
  const viewport = window.visualViewport
  function fitKeyboard() {
    invalidate()
    const field = document.activeElement
    if (!form.contains(field) || field.tagName === 'BUTTON') return
    requestAnimationFrame(() => {
      if (signal.aborted) return
      const body = form.querySelector('.mailbody')
      const area = body.getBoundingClientRect(),
        r = field.getBoundingClientRect()
      if (r.bottom > area.bottom - 4) body.scrollTop += r.bottom - area.bottom + 8
      else if (r.top < area.top + 4) body.scrollTop += r.top - area.top - 8
    })
  }
  on(viewport, 'resize', fitKeyboard)
  on(form, 'focusin', fitKeyboard)
  playback.current = (external) => play(undefined, external)
  back.onclick = () => stop()
  on(window, 'keydown', (e) => {
    if (!playing || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
    if (e.key === 'Escape') stop()
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') step(shot + 1)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') step(shot - 1)
    else if (e.key === ' ' && !e.target.closest?.('button')) toggle.click()
    else return
    e.preventDefault()
  })
  on(reduce, 'change', () => {
    if (playing) step(shot)
  })
  function selectDelivery(open) {
    if (open && !playing) play('3.23')
    else if (!open) stop(false)
  }
  function render(w, h, progress, returning) {
    keys(returning)
    if (!returning || progress < 0.68) {
      stop(false)
      view.inert = true
      frame.style.setProperty('--contact', 0)
      set.keyboard.position.set(0, 0, 0)
      set.keyboard.rotation.x = 0
      set.chair.visible = true
      set.mouse.position.x = -0.85
      set.chair.position.z = -5.57
      return
    }
    if (playing) {
      const now = performance.now()
      if (!paused)
        elapsed = Math.min(
          duration,
          elapsed + Math.max(0, Math.min(0.075, (now - previous) * 0.001)),
        )
      previous = now
      if (elapsed >= duration) paused = true
      if (progress < 0.987) stop(false)
      else controls()
    }
    const contact = smooth(0.79, 0.992, progress),
      fade = smooth(0.925, 0.995, progress)
    const full = w / h >= 1.48 && w >= 860 && h >= 510
    const short = h < 500 && w > h
    const compact = !short && (w < 560 || w / h < 0.94)
    const mode = short ? 'single short-mail' : compact ? 'single compact' : full ? '' : 'single'
    if (kind !== mode) {
      kind = mode
      view.className = mode
    }
    const density = Math.min(
      (h * (full ? 0.506 : 0.521)) / 0.89,
      (w * (full ? 0.602 : 0.89)) / 1.596,
    )
    const width = 1.596 * density,
      height = 0.89 * density
    const cx = full ? 0.644 : 0.5,
      cy = compact ? 0.781 - (density * 0.76) / h : 0.402
    const eye = desk(-0.29, -0.275, -1.37)
    const target = desk(-0.834, -0.485, 1.369)
    set.chair.visible = contact < 0.065
    set.keyboard.position.set(-contact * (full ? 0.34 : 0.786), 0.128 * contact, 0.151 * contact)
    set.keyboard.rotation.x = -0.126 * contact
    set.mouse.position.x = -0.85 + set.keyboard.position.x * 0.94
    const toward = new T.Quaternion().setFromRotationMatrix(
      new T.Matrix4().lookAt(eye, target, V(0, 1, 0)),
    )
    camera.position.lerp(eye, contact)
    camera.quaternion.slerp(toward, contact)
    const fov = (2 * Math.atan(h / (2 * density * eye.distanceTo(target))) * 180) / Math.PI
    camera.fov = T.MathUtils.lerp(camera.fov, fov, contact)
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[8] = (1 - 2 * cx) * contact
    camera.projectionMatrix.elements[9] = (2 * cy - 1) * contact
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    camera.updateMatrixWorld()
    const opacity = fade * (playing ? 1 - smooth(0.02, 0.47, elapsed) : 1)
    frame.style.setProperty('--contact', opacity)
    view.inert = playing || fade < 0.98
    if (fade > 0 && opacity > 0) {
      const typing = viewport && viewport.height < h - 96 && form.contains(document.activeElement)
      if (typing || short) {
        const width = Math.min(650, w - 34)
        const top = typing
          ? Math.max(4, viewport.offsetTop - form.parentElement.getBoundingClientRect().top + 4)
          : Math.max(46, h * 0.124)
        const available = typing ? viewport.height - 12 : h - top - 55
        Object.assign(form.style, {
          width: `${width}px`,
          height: `${Math.max(158, available)}px`,
          transform: `translate(${(w - width) / 2}px,${top}px)`,
        })
        form.style.setProperty('--type', typing ? '16px' : '13px')
      } else if (compact) {
        const top = Math.max(65, h * 0.113),
          bottom = h * 0.702
        view.style.setProperty('--social', `${h * 0.863}px`)
        Object.assign(form.style, {
          width: `${w - 40}px`,
          height: `${Math.max(180, bottom - top)}px`,
          transform: `translate(20px,${top}px)`,
        })
        form.style.setProperty('--type', `${clamp((bottom - top) / 25, 13, 17)}px`)
      } else {
        Object.assign(form.style, {
          width: `${width}px`,
          height: `${height}px`,
          transform: monitorMatrix(set.identity.display, camera, width, height, w, h),
        })
        form.style.setProperty('--type', `${clamp(height / 22.1, 12, 23)}px`)
      }
    }
    if (playing) voyage.animate(camera, elapsed, world, openedMail)
  }
  return { render, selectDelivery }
}
