import * as T from 'three'
import { actionAt, moments } from '../../content/projects.ts'
import { $ } from '../../shared/dom.js'
import { avenueOrigin, streetExit } from '../../shared/irbid.js'
import { smooth } from '../../shared/math.ts'
import { nearestMoment } from '../../tour/street.ts'
import { DISSOLVE, streetEnd as last, streetTime, streetX } from '../../tour/timeline.ts'
import { createStreet } from './street.js'

// The storefronts and the city have different detail levels. Lift from
// the café, then match the pose of the original Irbid window approach.
function studioApproach(renderer, camera, height) {
  const { x, z, centre } = avenueOrigin
  const ground = height(x, z)
  const localCamera = new T.PerspectiveCamera()
  const localRotation = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 2)
  const pt = ([south, up, west]) => new T.Vector3(x + centre - west, ground + up, z + south)
  function approach(u, look) {
    const portrait = camera.aspect < 0.91
    const [eye, focus, fov] = streetExit(portrait)
    const v = smooth(0, 1, u)
    camera.position.lerp(pt(eye), 1 - v)
    camera.position.y += 117 * Math.sin(Math.PI * v)
    camera.lookAt(pt(focus).lerp(look, smooth(0.086, 0.98, u)))
    camera.fov = T.MathUtils.lerp(fov, camera.fov, v)
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[9] = portrait ? -0.115 * (1 - v) : 0
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    camera.updateMatrixWorld()
    // Invert the map transform to render the same camera in street metres.
    localCamera.copy(camera, false)
    const pos = camera.position
    localCamera.position.set(pos.z - z, pos.y - ground, x + centre - pos.x)
    localCamera.quaternion.premultiply(localRotation)
    localCamera.updateMatrixWorld()
  }

  // Overlap the two aligned views at roof height, without a black cut.
  const composite = new T.Scene(),
    screen = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const surface = new T.MeshBasicMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  composite.add(new T.Mesh(new T.PlaneGeometry(2, 2), surface))
  let target
  function blend(u, render) {
    const { width, height } = renderer.domElement
    if (!target) {
      target = new T.WebGLRenderTarget(width, height, { colorSpace: T.SRGBColorSpace })
      surface.map = target.texture
    }
    target.setSize(width, height)
    renderer.setRenderTarget(target)
    render(localCamera)
    renderer.setRenderTarget(null)
    surface.opacity = 1 - smooth(0.22, 0.74, u)
    renderer.autoClear = false
    renderer.render(composite, screen)
    renderer.autoClear = true
  }
  function release() {
    if (!target) return
    target.dispose()
    target = surface.map = null
  }
  return { approach, blend, release }
}

export function walkThrough(renderer, studioTour, jump, data, camera) {
  const { approach, blend, release } = studioApproach(renderer, camera, data.height)
  const btn = $('screen-action'),
    ticket = $('ticket'),
    copy = $('street-info')
  let draw, step, active
  ticket.onclick = () => jump(streetTime(3.14))
  btn.onclick = () => {
    if (step) jump(streetTime(step.destination))
  }
  function present(t, clock, w, h, back) {
    const p = streetX(t)
    const blending = back > 0 && back < 0.74
    if (!blending) release()
    if (!draw && t >= DISSOLVE - 0.88 && back < 0.74)
      draw = createStreet(renderer, btn, data.street, studioTour)
    const visible = t >= DISSOLVE && back < 0.74
    if (!visible) {
      btn.hidden = ticket.hidden = true
      copy.style.opacity = 0
      copy.inert = true
      return
    }
    if (blending) blend(back, (local) => draw(p, clock, w, h, local))
    else draw(p, clock, w, h)
    step = actionAt(p)
    ticket.hidden = Math.abs(p - 2) > 0.071
    const m = nearestMoment(p),
      i = moments.indexOf(m)
    if (m !== active) {
      active = m
      const dot = document.createElement('span')
      dot.className = 'period'
      dot.textContent = '.'
      $('street-name').replaceChildren(m.title, dot)
      $('street-tag').textContent = m.tag
      $('street-copy').textContent = m.description
    }
    const gap = Math.min(m.at - (moments[i - 1]?.at ?? 0), (moments[i + 1]?.at ?? last + 1) - m.at)
    const opacity = i
      ? (1 - smooth(0.05, Math.min(0.32, gap * 0.5), Math.abs(p - m.at))) *
        (1 - smooth(0, 0.16, back))
      : 0
    copy.style.opacity = opacity
    copy.inert = opacity < 0.15
  }
  return { approach, draw: present, release }
}
