import * as T from 'three'
import { smooth } from '../../shared/math.ts'
import { GLASS } from '../../tour/timeline.ts'

// Anchor the studio once. Layout changes must not use the tower's animated scale.
export function studioCamera({ world, set, scene, camera, local, desk, reduce, sample }) {
  const print = set.identity.uniforms
  const first = local(0, 0, 0.1)
  const look = new T.Vector3()
  let path, aim
  function layout(w, h, vertical) {
    const narrow = w / h < 1.2
    const ratio = w / h
    const framing = Math.min(1.98, Math.max(1, ratio))
    const focusX = -0.84 + 0.372 * framing
    const eye = vertical ? desk(-0.54, -0.37, -0.32) : desk(focusX, -0.27, -0.1)
    const monitor = vertical ? desk(-0.84, -0.887, 1.36) : desk(focusX, -0.494, 1.36)
    path = new T.CatmullRomCurve3([
      vertical ? local(257, 214, 246) : local(316, 211, 271),
      local(269, 165, 241),
      local(174, 97, 188),
      local(108, 57, 89),
      local(38, 28, 64),
      local(-3, 4, 44),
      local(-2, -1.4, 17),
      local(0.16, -0.13, 5.7),
      local(0.75, -0.12, 0.22),
      local(1.55, 0.12, -1.78),
      desk(1.52, 0.255, -1.82),
      desk(0.52, 0.34, -1.29),
      desk(0.02, 0.28, -0.72),
      vertical ? desk(-0.33, -0.07, -0.35) : desk(-0.015, -0.07, -0.29),
      eye,
    ])
    aim = new T.CatmullRomCurve3([
      vertical ? local(-61, 62, -38) : local(narrow ? -195 : -265, -46, 3),
      local(-126, -34, -79),
      local(-92, -17, -62),
      local(-37, -7, -21),
      local(0, -4, 0),
      local(0, -1, 0),
      local(0, -0.5, 0),
      local(0.45, -0.15, -1),
      local(-0.38, -0.63, -5.42),
      desk(0, -0.74, 0.67),
      desk(0.02, -0.67, 1.01),
      desk(0, -0.71, 1.09),
      vertical ? desk(-0.58, -0.66, 1.12) : desk(-0.12, -0.66, 1.06),
      vertical ? desk(-0.83, -0.813, 1.29) : desk(-0.14, -0.614, 1.23),
      monitor,
    ])
  }
  function draw(t, fraction, returning, vertical, intro, clock) {
    const flight = smooth(0, 1, fraction)

    const home = returning ? 0 : (1 - smooth(0.015, 0.205, fraction)) * smooth(0.38, 0.94, intro)
    // Keep the original city timing, then arc over the backrest and settle at eye level.
    const u = Math.max(0, 2 * fraction - 1)
    const passage = (fraction < 0.5 ? flight * 12 : 6 + 9 * u - u ** 9) / 14
    const seated = smooth(0.815, 0.99, fraction)
    const bio = returning ? 0 : smooth(0.878, 0.988, fraction) * (1 - smooth(1.04, 1.185, t))
    const pos = camera.position
    path.getPoint(passage, pos)
    aim.getPoint(passage, look)
    const still = 1 - smooth(0, 0.15, fraction)
    const sway = reduce.matches || sample ? 0 : 1
    pos.x += Math.sin(clock * 0.18) * sway * still * 6
    pos.y += still * (1 - intro) ** 2 * 270 + Math.sin(clock * 0.22) * sway * still * 3
    pos.z += still * (1 - intro) ** 2 * 140
    camera.near = 0.62 - 0.598 * smooth(0.2, 0.64, flight)
    camera.far = 5100 - 5040 * smooth(0.69, 0.8, flight)
    const lensAngle = vertical
      ? Math.max(65, (2 * Math.atan(0.31 / camera.aspect) * 180) / Math.PI)
      : 55
    camera.fov =
      49 +
      6 * Math.sin(Math.PI * flight) +
      (lensAngle - 49) * seated +
      8 * Math.sin(Math.PI * smooth(0.62, 0.97, fraction))
    camera.updateProjectionMatrix()
    camera.lookAt(look)
    camera.rotateZ(0.046 * Math.sin(5.8 * flight) * Math.sin(Math.PI * flight))
    camera.updateMatrixWorld()
    world.clock.value = reduce.matches ? 0 : clock
    world.scan.value = reduce.matches
      ? -100
      : intro < 1
        ? -120 + 2820 * smooth(0.3, 1, intro)
        : 2700 - 2790 * smooth(0.01, 0.39, fraction)
    world.assembly.value = smooth(0.02, 0.87, intro)
    for (const item of world.group.children)
      if (item !== world.local) item.visible = flight < 0.684 || (!returning && t >= GLASS)
    const high = smooth(0.14, 0.78, intro)
    world.local.scale.y = Math.max(0.00001, high)
    world.local.position.y = world.focus.y - 28.9 * (1 - high)
    set.room.visible = flight > 0.39
    set.shell.visible = flight < 0.72
    set.windowFrame.visible = flight < 0.72
    set.beacon.visible = flight < 0.58
    const distance = pos.distanceTo(first)
    set.beacon.scale.setScalar(Math.min(140, distance * 0.16))
    set.beacon.material.opacity =
      smooth(0.45, 0.95, intro) *
      (1 - smooth(0.22, 0.585, flight)) *
      (0.79 + 0.16 * Math.sin(clock * 2))
    set.chair.rotation.y = set.support.rotation.y + 0.28 * (1 - smooth(0.64, 0.815, fraction))
    scene.fog.near = 1.45
    scene.fog.far = 1050 * (1 - smooth(0.37, 0.59, flight)) + 90 - 76 * smooth(0.7, 0.98, flight)
    const form = smooth(0.724, 0.96, fraction)
    print.time.value = reduce.matches ? 0 : clock
    print.power.value = smooth(0.67, 0.81, fraction)
    set.identity.message(returning)
    print.form.value = returning ? 0 : form
    print.scan.value =
      0.39 - 0.45 * form + 0.16 * Math.sin(print.time.value * 0.86) * smooth(0.94, 1, form)
    set.spill.material.opacity = print.power.value * (0.22 + 0.19 * form)
    set.code.material.color.setScalar(0.85 - 0.837 * smooth(0.77, 0.912, fraction))

    return { look, home, bio, flight }
  }
  return { first, layout, draw }
}
