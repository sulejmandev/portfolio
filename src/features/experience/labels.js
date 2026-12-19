import * as T from 'three'
import { towns } from '../../content/experience.ts'
import { $ } from '../../shared/dom.js'
import { smooth } from '../../shared/math.ts'
import { AI, crossingAt } from '../../tour/timeline.ts'

export function mapLabels({ frame, world, camera, data, jobs, experience, hud }) {
  const { townLabels, markers } = hud
  const proj = new T.Vector3()
  const num = (v, places = 0) => v.toFixed(places)
  const overview = $('overview')
  const mapPins = Array.from(overview.querySelectorAll('.waypoint'), (pin, i) => ({
    pin,
    label: pin.nextElementSibling,
    leader: overview.querySelector('svg').children[i],
  }))
  function recap(u, w, h, vertical) {
    const alpha = smooth(0.337, 0.37, u) * (1 - smooth(0.515, 0.586, u))
    overview.style.opacity = alpha
    if (!alpha) return
    const pinSize = Math.max(6, Math.min(10, w * 0.019, h * 0.017)),
      lineHeight = Math.min(31, Math.max(21, h * 0.043))
    const points = jobs.map((job) => {
      const v = proj.set(job.x, data.height(job.x, job.z) * 3.2 + 70, job.z).project(camera)
      return [(1 + v.x) * 0.5 * w, (1 - v.y) * 0.5 * h]
    })
    const [ix, iy] = points[0]
    const amman = points.slice(1)
    const cx = amman.reduce((s, t) => s + t[0], 0) / 4
    const cy = amman.reduce((s, t) => s + t[1], 0) / 4
    const edge = Math.max(128, Math.min(cx - (vertical ? 0.24 : 0.122) * w, w * 0.603))
    const top = Math.min(cy - lineHeight * 1.6, h * 0.815 - lineHeight * 3)
    const north = Math.min(w - (vertical ? 153 : 196), ix + Math.max(25, 0.08 * w))
    function position(el, x, y) {
      el.style.left = `${x}px`
      el.style.top = `${y}px`
    }
    position($('capital'), edge, top - lineHeight * 1.22)
    position($('irbid'), north, iy - lineHeight * 0.39)
    // Show callouts at readable spacing while leaving all five anchors
    // at their projected coordinates on the map.
    const order = [1, 2, 3, 4].sort((a, b) => points[a][1] - points[b][1])
    mapPins.forEach(({ label, pin, leader }, i) => {
      const [x, y] = points[i]
      const right = i === 0
      const py = right ? iy + lineHeight * 0.82 : top + lineHeight * order.indexOf(i)
      const px = right ? north : edge
      position(pin, x, y)
      pin.style.width = pin.style.height = `${pinSize}px`
      position(label, px, py)
      const end = px + (right ? -5 : 5)
      const elbow = right ? end - (end - x) * 0.44 : end + (x - end) * 0.47
      leader.setAttribute('d', `M${x} ${y} L${elbow} ${py} H${end}`)
    })
  }

  return function update(t, view, w, h, vertical, returning) {
    const pos = camera.position
    if (view.mapFade > 0)
      markers.forEach((node, i) => {
        if (i !== 0) return
        const point = experience.project(jobs[i])
        node.style.left = `${(point.x + 1) * 0.5 * w}px`
        node.style.top = `${(1 - point.y) * 0.5 * h}px`
      })

    const passageToSkills = returning ? 0 : crossingAt(t)
    recap(passageToSkills, w, h, vertical)
    frame.classList.toggle('abstract', passageToSkills > 0.52)
    const northern = pos.z < -50000
    const cityName =
      t >= AI + 0.38
        ? 'Irbid, Jordan'
        : passageToSkills > 0.23
          ? 'Jordan'
          : northern
            ? 'Irbid, Jordan'
            : pos.z < -9400
              ? 'Northern Jordan'
              : 'Amman, Jordan'
    if ($('cityName').textContent !== cityName) $('cityName').textContent = cityName
    frame.style.setProperty('--air', String(view.north || 0))
    if (view.north > 0) {
      $('air-height').textContent = `ALT ${num(view.altitude / 1000, 1)} km`
      towns.forEach(([, x, z], i) => {
        const point = proj
          .set(x, data.height(x, z) * (1 + 2.2 * world.tour.air.value) + 60, z)
          .project(camera)
        const u = 0.5 + 0.5 * point.x,
          v = 0.5 - 0.5 * point.y
        const el = townLabels[i]
        el.style.opacity =
          point.z > 1 || point.z < 0
            ? 0
            : Math.min(
                smooth(0.06, 0.18, u),
                1 - smooth(0.84, 0.94, u),
                smooth(0.14, 0.24, v),
                1 - smooth(0.72, 0.86, v),
              )
        el.style.left = `${u * w}px`
        el.style.top = `${v * h}px`
      })
    }
    const landmark = $('landmark')
    const place =
      view.id === 0
        ? [-4046, -63336, 'Hayat Irbid Circle']
        : view.id === 4
          ? [-1926, -231, 'Manaseer']
          : null
    let alpha = 0
    if (place && view.size < 2300) {
      const [x, z, name] = place
      const pt = proj.set(x, data.height(x, z) + 2, z).project(camera)
      const u = (pt.x + 1) * 0.5,
        v = (1 - pt.y) * 0.5
      alpha =
        smooth(0.06, 0.13, u) *
        (1 - smooth(0.86, 0.95, u)) *
        smooth(0.15, 0.245, v) *
        (1 - smooth(0.73, 0.865, v)) *
        (1 - smooth(800, 2200, view.size)) *
        smooth(vertical ? 132 : 98, vertical ? 211 : 162, view.size)
      if (alpha > 0) {
        const label = landmark.firstElementChild
        if (label.textContent !== name) label.textContent = name
        landmark.classList.toggle('left', u > 0.52)
        landmark.style.left = `${u * w}px`
        landmark.style.top = `${v * h}px`
      }
    }
    landmark.style.opacity = alpha
  }
}
