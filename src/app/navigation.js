import { gsap } from 'gsap'
import { $ } from '../shared/dom.js'
import { clamp as bound } from '../shared/math.ts'
import { planJump } from '../tour/motion.ts'
import { travelEase, travelSequence } from '../tour/street.ts'
import {
  CITY_END,
  END,
  hashAt,
  MAP,
  nearest,
  nextStop,
  routeTime,
  streetTime,
  streetX,
} from '../tour/timeline.ts'

function program(timeline, state) {
  const from = streetX(state.v)
  let prior = 0
  for (const [end, duration, ease, hold] of travelSequence()) {
    if (end > from + 0.001) {
      const remaining = Math.min(1, (end - from) / (end - prior))
      timeline.to(
        state,
        { v: streetTime(end), duration: Math.max(0.22, duration * remaining), ease },
        `+=${prior <= from ? 0.6 : hold}`,
      )
    }
    prior = end
  }
}

export function navigation({
  frame,
  lens,
  menu,
  inline,
  sample,
  reduce,
  invalidate,
  signal,
  on,
  replaceHash,
}) {
  const previousRestoration = history.scrollRestoration
  history.scrollRestoration = 'manual'
  signal.addEventListener(
    'abort',
    () => {
      tween?.kill()
      history.scrollRestoration = previousRestoration
    },
    { once: true },
  )
  const travel = $('travel')
  const limit = (n) => bound(n, 0, END)
  let p = sample
      ? Number(frame.dataset.sample)
      : inline
        ? Number(frame.dataset.start ?? 0)
        : routeTime(location.hash),
    target = p
  // A browser hash change can arrive between two animation frames. Keep
  // the previous frame from writing over it before the camera cut commits.
  let activeHash = location.hash
  let selectDelivery
  let shortcut
  let fallback = false
  let tween,
    drag,
    ready = false,
    renderOnce,
    intro = p || inline || reduce.matches ? 1 : 0
  const extent = () => Math.max(1, document.documentElement.scrollHeight - innerHeight)
  const seek = (n) => {
    p = target = limit(n)
    if (!inline) scrollTo(0, Math.round((p / END) * extent()))
    renderOnce?.()
  }
  function cancel() {
    if (activeHash === null) activeHash = location.hash
    tween?.kill()
    tween = undefined
    $('autoplay').textContent = '▶ Play from here'
    $('cut').style.opacity = '0'
  }

  // Chapter shortcuts never scrub intermediate scenes. Commit the camera,
  // native scroll offset and URL together at the darkest point of the dip.
  function quick(n, hash) {
    cancel()
    if (menu.open) menu.close()
    shortcut = null
    target = p
    intro = 1
    function commit() {
      activeHash = location.hash
      if (n === END) selectDelivery?.(hash === '#delivery')
      seek(n)
    }
    if (!ready || reduce.matches || Math.abs(n - p) < 0.001) {
      commit()
      return
    }
    activeHash = null
    const curtain = $('cut')
    tween = gsap
      .timeline({
        onComplete: () => {
          tween = undefined
        },
      })
      .to(curtain, { opacity: 0.82, duration: 0.09, ease: 'power1.in' })
      .call(commit)
      .to(curtain, { opacity: 0, duration: 0.155, ease: 'power1.out' })
  }
  function jump(n) {
    cancel()
    if (menu.open) menu.close()
    intro = 1
    if (!ready || reduce.matches) {
      shortcut = null
      seek(n)
      return
    }
    const state = { v: p }
    const plan = planJump(p, n, shortcut)
    shortcut = plan.shortcut
    tween = gsap.to(state, {
      v: n,
      duration: plan.duration,
      ease: plan.street ? travelEase : 'none',
      onUpdate: () => seek(state.v),
      onComplete: () => {
        tween = undefined
        seek(n)
      },
    })
  }
  document.querySelectorAll('a[href^="#"], [data-route], [data-place]').forEach((a) => {
    a.onclick = (e) => {
      e.preventDefault()
      const n =
        a.dataset.place !== undefined
          ? Number(a.dataset.place)
          : routeTime(a.dataset.route ?? a.hash)
      if (a.matches('a')) quick(n)
      else jump(n)
    }
  })
  for (const button of document.querySelectorAll('[data-project]')) {
    button.onclick = () => quick(Number(button.dataset.project))
  }
  $('autoplay').onclick = () => {
    if (tween?.data === 'street') {
      const paused = !tween.paused()
      tween.paused(paused)
      $('autoplay').textContent = paused ? '▶ Resume' : 'Ⅱ Pause'
      return
    }
    cancel()
    const state = { v: p }
    $('autoplay').textContent = 'Ⅱ Pause'
    tween = gsap.timeline({
      data: 'street',
      onUpdate: () => seek(state.v),
      onComplete() {
        cancel()
        seek(CITY_END)
      },
    })
    program(tween, state)
  }
  travel.onclick = () => {
    const t = reduce.matches ? nearest(p) : p
    if (t >= END - 0.035) quick(0)
    else jump(t > 0.94 && t < 1 ? MAP : nextStop(t, 1, shortcut))
  }
  $('menu').onclick = () => {
    cancel()
    target = p
    menu.showModal()
  }
  $('close').onclick = () => menu.close()
  const projectsToggle = $('projects-toggle')
  function toggleProjects(expanded) {
    projectsToggle.setAttribute('aria-expanded', String(expanded))
    $('project-list').hidden = !expanded
    menu.classList.toggle('picking', expanded)
    projectsToggle.textContent = expanded ? '← All sections' : 'All 8'
  }
  projectsToggle.onclick = () => toggleProjects($('project-list').hidden)
  on(menu, 'close', () => toggleProjects(false))
  on(menu, 'click', (e) => {
    const r = menu.getBoundingClientRect()
    if (
      e.target === menu &&
      (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    )
      menu.close()
  })
  on(window, 'hashchange', ({ newURL }) => {
    const hash = new URL(newURL).hash
    if (!inline && hash === location.hash) quick(routeTime(hash), hash)
  })
  on(window, 'keydown', (e) => {
    if (
      frame.classList.contains('flying') ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      menu.open ||
      e.target.closest?.('input,textarea,select,form')
    )
      return
    if (e.key === 'Escape') {
      cancel()
      return
    }
    const d = ['ArrowRight', 'ArrowDown', 'PageDown', 'End'].includes(e.key)
      ? 1
      : ['ArrowLeft', 'ArrowUp', 'PageUp', 'Home'].includes(e.key)
        ? 0
        : -1
    if (d !== -1) {
      e.preventDefault()
      if (e.repeat) return
      if (e.key === 'Home' || e.key === 'End') quick(e.key === 'Home' ? 0 : END)
      else jump(nextStop(reduce.matches ? nearest(p) : p, d ? 1 : -1, shortcut))
    }
  })
  if (!inline) {
    scrollTo(0, (extent() * p) / END)
    on(
      window,
      'scroll',
      () => {
        if (tween || menu.open) return
        const n = END * bound(scrollY / extent())
        if ((Math.abs(n - p) / END) * extent() <= 0.75) return
        target = n
        if (fallback) {
          p = target
          renderOnce()
        }
      },
      { passive: true },
    )
  }
  on(
    lens,
    'wheel',
    (e) => {
      if (menu.open || e.ctrlKey || e.target.closest('#compose')) return
      if (frame.classList.contains('flying') && inline) return
      cancel()
      if (inline) {
        if ((target <= 0 && e.deltaY < 0) || (target >= END && e.deltaY > 0)) return
        e.preventDefault()
        target = limit(target + e.deltaY / 1900)
      }
    },
    { passive: !inline },
  )
  on(
    lens,
    'touchstart',
    (e) => {
      drag = null
      if (
        frame.classList.contains('flying') ||
        menu.open ||
        e.touches.length !== 1 ||
        e.target.closest('#compose')
      )
        return
      cancel()
      drag = { y: e.touches[0].clientY, p: target }
    },
    { passive: true },
  )
  if (inline)
    on(
      lens,
      'touchmove',
      (e) => {
        if (!drag || e.touches.length !== 1) return
        const n = drag.p + (drag.y - e.touches[0].clientY) / 820
        if ((n >= 0 && n <= END) || (target > 0 && target < END)) {
          e.preventDefault()
          target = limit(n)
        }
      },
      { passive: false },
    )

  on(reduce, 'change', () => {
    cancel()
    intro = 1
    invalidate()
  })
  function syncAddress(t) {
    if (shortcut && (t <= shortcut.start || t >= shortcut.limit)) shortcut = null
    if (!inline && !shortcut && activeHash === location.hash) {
      const n = nearest(t)
      if (Math.abs(t - n) < 0.022) {
        const hash = n === END && frame.classList.contains('flying') ? '#delivery' : hashAt(n)
        if (location.hash !== hash) {
          replaceHash(hash)
          activeHash = location.hash
        }
      }
    }
  }
  function advance(dt) {
    if (Math.abs(target - p) > 0.000001) {
      p += (target - p) * (reduce.matches ? 1 : 1 - Math.exp(-Math.min(dt, 50) / 80))
      if (Math.abs(p - target) < 0.0003) p = target
    }
  }
  return {
    jump,
    quick,
    advance,
    syncAddress,
    align() {
      if (!inline) scrollTo(0, Math.round((p / END) * extent()))
    },
    connect(render, { flat = false, delivery } = {}) {
      selectDelivery = delivery
      fallback = flat
      ready = !flat
      renderOnce = render
    },
    get time() {
      return reduce.matches ? nearest(p) : p
    },
    get shortcut() {
      return shortcut
    },
    get intro() {
      return intro
    },
    set intro(value) {
      intro = value
    },
    get animating() {
      return Boolean(tween && !tween.paused())
    },
    get moving() {
      return Math.abs(target - p) > 0.000001
    },
  }
}
