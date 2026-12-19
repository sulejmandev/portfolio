import * as T from 'three'
import { skills } from '../../content/skills.ts'
import { DIM, drafting, HOT, ICE, intensity, MIST, seeded } from '../../shared/drawing.js'
import { smooth } from '../../shared/math.ts'
import { selection } from '../../tour/selection.ts'
import { AI, crossingAt, DISSOLVE } from '../../tour/timeline.ts'
import { digitalBrain } from './brain.js'
import { buildCrossing, mapScale } from './crossing.js'
import { model } from './models.js'

const lerp = T.MathUtils.lerp

function backdrop(scene) {
  const veil = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: { fade: { value: 0 } },
      vertexShader: `varying vec2 p;
    void main(){p=position.xy; gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `varying vec2 p; uniform float fade;
    void main(){
      float bloom=exp(-2.1*dot(p-vec2(.43,.05),p-vec2(.43,.05)));
      gl_FragColor=vec4(vec3(.016,.026,.043)+bloom*vec3(.027,.055,.082),fade);
    }`,
    }),
  )
  veil.frustumCulled = false
  veil.renderOrder = -1000
  scene.add(veil)
  return veil.material.uniforms.fade
}

// A sparse field of small neurons stays behind the selected object.
function signals(parent) {
  const cloud = drafting(parent),
    rand = seeded(4889)
  for (let i = 0; i < 1400; i++) {
    const a = rand() * Math.PI * 2,
      d = 14 + rand() * 96
    cloud.dot(
      d * Math.cos(a),
      d * Math.sin(a),
      -rand() * 80,
      rand() > 0.88 ? HOT : MIST,
      0.19 + rand() * 0.33,
    )
  }
  for (let j = 0; j < 48; j++) {
    const a = j * 2.39996,
      r = 22 + rand() * 43,
      x = Math.cos(a) * r,
      y = Math.sin(a) * r,
      z = -17 - rand() * 61
    cloud.dot(x, y, z, j % 5 ? ICE : HOT, 1.12 + rand() * 1.4)
    for (let k = 0; k < 5; k++) {
      const theta = a + rand() * 5.6
      const pt = [x + Math.cos(theta) * 9, y + Math.sin(theta) * 9, z + rand() * 15]
      cloud.wire(
        [
          [x, y, z],
          pt,
          [pt[0] + Math.cos(theta + 0.45) * 7, pt[1] + Math.sin(theta + 0.45) * 7, z + 6],
        ],
        k === 0 ? DIM : 0x283f54,
      )
      cloud.dot(...pt, k === 0 ? HOT : MIST, 0.58)
    }
  }
  return cloud.finish()
}

export function buildSkills(mapCamera, data, anatomy) {
  const camera = new T.PerspectiveCamera(32, 1, 0.16, 2000)
  const layer = new T.Scene(),
    sky = new T.Scene(),
    base = new T.Group(),
    fade = backdrop(sky)
  layer.add(base)
  const brain = digitalBrain(base, anatomy)
  const crossing = buildCrossing(layer, data, brain.points)
  const field = signals(layer)
  const rig = new T.Group()
  layer.add(rig)
  const objects = skills.map((_, i) => model(rig, i))
  const target = new T.Vector3(),
    dir = new T.Vector3(),
    point = new T.Vector3()
  const widths = [31, 20, 31, 34, 32, 33, 32, 23]
  const offsets = [-0.28, -0.21, 0.14, -0.34, 0.32, -0.27, 0.19, -0.28]
  const centers = [7.12, 7.61, 7.73, 6.1, 6.48, 7.02, 6.86, 8.24]
  const pins = [...document.querySelectorAll('#cortex button')]

  function draw(t, vertical, view, clock, shortcut, hint, resolution) {
    const state = selection(t, shortcut)
    const { index, heat, zoom, inside, overview } = state
    const u = crossingAt(t)
    const detail = view.detail * (1 - smooth(0.018, 0.098, u))
    crossing(u, clock)
    fade.value = smooth(0.478, 0.65, u)
    if (u <= 0.43) return detail
    const aspect = mapCamera.aspect
    camera.aspect = aspect
    const formation = smooth(0.727, 0.942, u)
    const departure = smooth(AI + 0.278, DISSOLVE - 0.051, t)
    const transition = smooth(0.13, 0.89, departure)
    const pulse = smooth(AI + 0.206, AI + 0.657, t)
    const open = smooth(0.559, 0.936, u)
    const angle0 = lerp(view.yaw, -0.217, smooth(0.554, 0.958, u))
    const focal = brain.foci[index]
    const aim = smooth(0.035, 0.88, zoom + 0.2 * heat)
    const yaw = Math.atan2(focal.x, Math.max(focal.z, 7)) * 0.72
    const elevation = Math.atan2(focal.y, Math.hypot(focal.x, focal.z)) * 0.69
    const movement = 0.145 * Math.sin(clock * 0.29) + 0.28 * Math.sin(Math.PI * formation)
    const angle = lerp(angle0 + movement * open, yaw, aim)
    const pitch = lerp(
      lerp(view.pitch, 0.213 + 0.063 * Math.sin(0.25 * clock) * open, open),
      elevation,
      aim,
    )
    const wide = Math.max(vertical ? 129 : 70, 54 / (aspect * (vertical ? 0.835 : 0.449)))
    const size = lerp(view.size * mapScale, wide, open)
    const dx = lerp(view.dx, vertical ? 0 : 0.215, open) * (1 - transition)
    const dy = lerp(view.dy, vertical ? 0.204 : 0, open) * (1 - transition)
    target.copy(focal).multiplyScalar(smooth(0, 0.65, zoom))
    camera.rotation.set(-pitch, angle, 0, 'YXZ')
    camera.near = 0.08
    camera.fov = lerp(mapCamera.fov, 32, open)
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[8] = -2 * dx
    camera.projectionMatrix.elements[9] = -2 * dy
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    const lens = 2 * Math.tan((camera.fov * Math.PI) / 360)
    const outer = size / lens
    const distance = Math.exp(lerp(Math.log(outer), Math.log(4.7), zoom))
    dir.set(0, 0, 1).applyQuaternion(camera.quaternion)
    camera.position.copy(target).addScaledVector(dir, distance)
    camera.updateMatrixWorld()

    const alpha = formation * (1 - smooth(0.42, 0.81, zoom))
    brain.update(
      alpha,
      hint >= 0 && overview > 0.35 ? hint : index,
      Math.max(heat, hint >= 0 && overview > 0.35 ? 0.88 : 0),
      clock,
      pulse,
      resolution,
    )
    if (overview > 0.001) {
      pins.forEach((pin, i) => {
        point.copy(brain.foci[i]).project(camera)
        pin.style.left = `${(point.x + 1) * 50}%`
        pin.style.top = `${(1 - point.y) * 50}%`
      })
    }
    // Each graphic sits behind the selected point, on the axis of entry.
    const width = Math.max(
      vertical ? 54 : 27.5,
      widths[index] / (aspect * (vertical ? 0.815 : 0.433)),
    )
    rig.position.copy(focal).addScaledVector(dir, -10)
    rig.quaternion.copy(camera.quaternion)
    rig.rotateX(0.264 + 0.065 * (1 - zoom))
    rig.rotateY(offsets[index] + (1 - zoom) * 0.87 + Math.sin(clock * 0.34) * 0.076)
    rig.scale.setScalar((lens * 14.7) / width)
    rig.visible = inside > 0.001
    objects.forEach(({ root, animate }, i) => {
      intensity(root, i === index ? inside : 0)
      if (root.visible) {
        root.position.y = -centers[i]
        for (const tick of animate) tick(clock, inside)
      }
    })
    field.position.copy(target)
    field.quaternion.copy(camera.quaternion)
    field.rotateZ(clock * 0.009)
    intensity(field, formation * (0.39 + 0.61 * inside) * (1 - transition))
    return detail
  }
  function render(renderer, scene, t) {
    if (crossingAt(t) <= 0.43) {
      renderer.render(scene, mapCamera)
      return
    }
    if (fade.value < 1) renderer.render(scene, mapCamera)
    else renderer.clear()
    renderer.autoClear = false
    renderer.render(sky, camera)
    renderer.clearDepth()
    renderer.render(layer, camera)
    renderer.autoClear = true
  }
  return { draw, render, base, layer, brain, camera }
}
