import * as T from 'three'
import { smooth } from '../../shared/math.ts'
import { overviewCentre } from '../../shared/overview.js'
import { crossingAt, GLASS, MAP, places } from '../../tour/timeline.ts'

const centre = new T.Vector3(-4140, 0, -63210)
const lerp = T.MathUtils.lerp

// Sample the same 7 m isolines drawn by the terrain shader. Include street
// lights as orange destinations. Match spatial neighbours by repeatedly
// bisecting the two point sets, keeping nearby ridges together during flight.
function destinations(geometry, { relief, lamps }) {
  const p = relief.getAttribute('position'),
    ids = relief.index.array
  const dots = [],
    origin = geometry.attributes.position,
    roads = []
  const inView = (x, z) => Math.abs(x - centre.x) < 660 && Math.abs(z - centre.z) < 559
  for (let n = 0; n < ids.length; n += 3) {
    const a = ids[n],
      b = ids[n + 1],
      c = ids[n + 2]
    if (!inView(p.getX(a), p.getZ(a))) continue
    const low = Math.min(p.getY(a), p.getY(b), p.getY(c))
    const high = Math.max(p.getY(a), p.getY(b), p.getY(c))
    for (let y = Math.ceil(low / 7) * 7; y < high; y += 7) {
      const ends = []
      for (const [i, j] of [
        [a, b],
        [b, c],
        [c, a],
      ]) {
        if (p.getY(i) > y === p.getY(j) > y) continue
        const f = (y - p.getY(i)) / (p.getY(j) - p.getY(i))
        ends.push(new T.Vector3(lerp(p.getX(i), p.getX(j), f), y, lerp(p.getZ(i), p.getZ(j), f)))
      }
      if (ends.length !== 2) continue
      const steps = Math.ceil(ends[0].distanceTo(ends[1]) / 3.8)
      for (let k = 0; k < steps; k++)
        dots.push([
          ...ends[0]
            .clone()
            .lerp(ends[1], k / steps)
            .toArray(),
          0,
        ])
    }
  }
  const vertices = lamps.array
  for (let i = 0; i < vertices.length; i += 10)
    if (inView(vertices[i], vertices[i + 2])) {
      roads.push([vertices[i], vertices[i + 1], vertices[i + 2], 1])
    }
  const src = [],
    dest = []
  for (let i = 0; i < origin.count; i++) {
    src.push([origin.getX(i), 0, -origin.getY(i), i])
    const pool = !dots.length || (i % 6 === 0 && roads.length) ? roads : dots
    dest.push(pool[Math.floor((pool.length * i) / origin.count)])
  }
  const buffer = new Float32Array(4 * origin.count)
  function pair(a, b, axis) {
    if (a.length === 1) {
      buffer.set(b[0], a[0][3] * 4)
      return
    }
    const sort = (x, y) => x[axis] - y[axis]
    a.sort(sort)
    b.sort(sort)
    const cut = a.length >> 1
    pair(a.slice(0, cut), b.slice(0, cut), 2 - axis)
    pair(a.slice(cut), b.slice(cut), 2 - axis)
  }
  pair(src, dest, 0)
  geometry.setAttribute('goal', new T.BufferAttribute(buffer, 4))
}

// Keep the print in the same camera space down to the last pixel while
// switching from the metre-scale display to the kilometre-scale district.
export function bridge(camera, world, identity) {
  const { display, cloud, uniforms } = identity
  destinations(cloud.geometry, world)
  const field = new T.Points(cloud.geometry, cloud.material.clone())
  field.material.uniforms = uniforms
  field.material.depthTest = false
  field.renderOrder = 40
  field.frustumCulled = false
  camera.add(field)
  const panel = new T.Vector3(),
    forward = new T.Vector3()
  const face = new T.Quaternion()
  return function crossing(t) {
    const align = smooth(1.04, GLASS, t)
    const distance = Math.min(0.774, 1.476 / camera.aspect) / (2 * Math.tan(Math.PI / 8))
    uniforms.clearGlass.value = smooth(1.201, GLASS, t)
    uniforms.lift.value = smooth(GLASS, 1.586, t)
    field.visible = t >= GLASS && t < 1.586
    field.position.z = -distance
    if (t <= 1 || t >= GLASS) return
    display.getWorldPosition(panel)
    display.getWorldQuaternion(face)
    forward.set(0, 0, distance).applyQuaternion(face)
    camera.position.lerp(panel.add(forward), align)
    camera.quaternion.slerp(face, smooth(1.037, 1.277, t))
    camera.fov = lerp(camera.fov, 45, align)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
}

// Small scale details keep the roof legible all the way from a plan view
// to the oblique inspection shot. The five silhouettes follow the map.
function rooftop(job, index) {
  const root = new T.Group()
  root.position.set(job.x, job.roof, job.z)
  const outline = [],
    panel = []
  const line = (...pts) => outline.push(...pts)
  const count = job.poly.length
  function rim(scale, height) {
    for (let k = 0; k < count; k += 2) {
      const j = (k + 2) % count
      const at = (i) => [(job.poly[i] - job.x) * scale, height, (job.poly[i + 1] - job.z) * scale]
      line(...at(k), ...at(j))
    }
  }
  rim(0.976, 0.32)
  rim(0.934, 0.32)
  rim(0.934, 1.37)
  const plant = new T.Group()
  root.add(plant)
  plant.rotation.y = [-0.117, -0.22, -0.41, 0.48, 0.41][index]
  plant.scale.setScalar([1, 0.29, 0.31, 0.183, 0.6][index])
  const dark = new T.MeshBasicMaterial({ color: 0x271913, fog: false })
  const wire = new T.LineBasicMaterial({ color: 0xff9a58, fog: false })
  function box(x, z, w, d, h, y = 0.15) {
    const g = new T.BoxGeometry(w, h, d)
    const block = new T.Mesh(g, dark)
    block.position.set(x, y + h / 2, z)
    plant.add(block)
    const array = new T.EdgesGeometry(g).attributes.position
    for (let i = 0; i < array.count; i++)
      panel.push(x + array.getX(i), y + h / 2 + array.getY(i), z + array.getZ(i))
  }
  function vents(x, z, n) {
    for (let i = 0; i < n; i++) {
      const u = x + i * 3.3
      box(u, z, 2.65, 4, 1.48)
      for (let j = 0; j < 6; j++)
        panel.push(u - 1, 1.67, z - 1.45 + 0.58 * j, u + 1, 1.67, z - 1.45 + 0.58 * j)
    }
  }
  function antenna(x, z, h, y) {
    panel.push(x, y, z, x, h, z, x - 0.35, y, z, x, h * 0.76, z, x + 0.35, y, z, x, h * 0.76, z)
    for (const dir of [-1, 1]) panel.push(x + dir * 2.7, y, z, x, h * 0.59, z)
    box(x, z, 0.45, 0.45, 0.62, h)
  }
  if (index === 0) {
    box(-4, 3, 13, 9, 3.4)
    box(-4, 3, 8, 5, 1.2, 3.55)
    vents(-8, -7, 5)
    antenna(-5, 3, 12, 4.8)
  } else if (index === 1) {
    box(-12, 0, 24, 12, 4)
    box(-12, 0, 15, 7, 2.5, 4.15)
    box(13, 0, 13, 12, 3)
    vents(-30, 1, 2)
    vents(5, -9, 6)
    antenna(-14, 1, 15, 6.65)
  } else if (index === 2) {
    rim(0.79, 0.65)
    rim(0.786, 1.4)
    box(1, 1, 22, 25, 7.3)
    box(1, 1, 13, 16, 3, 7.45)
    vents(-19, -13, 3)
    vents(-19, -6, 3)
    vents(2, 19, 5)
    antenna(-2, 1, 27, 10.45)
  } else if (index === 3) {
    box(0, 2, 16, 13, 3)
    vents(-43, -5, 9)
    vents(15, -5, 9)
    for (let j = 0; j < 2; j++) box(j ? 28 : -28, 5, 27, 5, 1.45)
    antenna(3, 3, 10, 3.15)
  } else {
    rim(0.71, 0.44)
    rim(0.68, 1.23)
    box(0, 0, 13, 13, 4)
    box(0, 0, 9, 9, 2, 4.15)
    antenna(0, 0, 23, 6.15)
  }
  for (const [parent, array] of [
    [root, outline],
    [plant, panel],
  ]) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(array, 3))
    parent.add(new T.LineSegments(geo, wire))
  }
  root.visible = false
  return root
}

export function district(scene, camera, world, identity, jobs) {
  const roofs = jobs.map((job, i) => rooftop(job, (i + 4) % 5))
  scene.add(camera, ...roofs, world.north.group)
  const cross = bridge(camera, world, identity)
  const { tour } = world
  const look = new T.Vector3(),
    projected = new T.Vector3()
  const mapPose = {},
    startPose = {},
    endPose = {}
  function pose(i, angle, vertical, aspect, out) {
    if (i < 0) return mapPose
    const job = jobs[i]
    const span = job.height
    let wide = 0,
      deep = 0
    const yaw = job.yaw + angle
    for (let j = 0; j < job.poly.length; j += 2) {
      const a = job.poly[j] - job.x,
        b = job.poly[j + 1] - job.z
      wide = Math.max(wide, Math.abs(a * Math.cos(yaw) - b * Math.sin(yaw)))
      deep = Math.max(deep, Math.abs(a * Math.sin(yaw) + b * Math.cos(yaw)))
    }
    const size = Math.max(
      80,
      (0.72 * span + 1.37 * deep) / (vertical ? 0.344 : 0.55),
      (wide * 2) / ((vertical ? 0.7 : 0.423) * aspect),
    )
    return Object.assign(out, {
      x: job.x,
      z: job.z,
      y: job.ground + span * 0.48,
      size,
      yaw,
      pitch: 0.784,
      fov: 37,
      dx: vertical ? 0 : 0.218,
      dy: vertical ? 0.181 : 0.016,
    })
  }
  function draw(time, vertical, shortcut) {
    world.group.visible = true
    cross(time)
    const outside = time >= GLASS
    world.local.visible = !outside
    tour.returning.value = outside ? 1 : 0
    tour.focus.value = 0
    tour.structures.value = outside ? smooth(1.52, 1.66, time) : 1
    tour.streets.value = outside ? smooth(1.417, 1.58, time) : 1
    tour.contours.value = outside ? smooth(1.345, 1.512, time) : 1
    const crossing = crossingAt(time)
    for (const roof of roofs) roof.visible = false
    if (!outside) {
      world.north.update(false)
      return { id: -1, mapFade: 0, detail: 0, north: 0, progress: 0 }
    }
    world.terrain.visible = false
    world.assembly.value = smooth(1.51, 1.732, time)
    world.scan.value = -120
    const aspect = camera.aspect,
      unfold = smooth(GLASS, 1.72, time)
    const spread = smooth(1.46, 1.756, time)
    const mapSize = vertical ? Math.max(1960, 1160 / aspect) : Math.max(1480, 2310 / aspect)
    const pull = smooth(1.432, 1.751, time)
    Object.assign(mapPose, {
      x: lerp(centre.x, -4120, pull),
      z: lerp(centre.z, -63172, pull),
      y: jobs[0].ground,
      size: lerp(605, 1180, unfold) + (mapSize - 1180) * pull,
      yaw: lerp(-0.47, 0.045, unfold),
      pitch: lerp(1.033, Math.PI / 2, smooth(1.536, 1.746, time)),
      fov: lerp(45, 34, unfold),
      dx: vertical ? 0 : 0.178 * spread,
      dy: vertical ? -0.025 * spread : 0.006 * spread,
    })
    // The Irbid–Amman leg is longer than each local camera move.
    let a = places.findLastIndex((at) => time >= at),
      b = Math.min(a + 1, jobs.length - 1)
    const from = places[a] ?? MAP
    let progress = a === b ? 0 : Math.max(0, (time - from) / (places[b] - from))
    if (shortcut && time > shortcut.start && time < shortcut.end) {
      a = shortcut.a
      b = shortcut.b
      progress = (time - shortcut.start) / (shortcut.end - shortcut.start)
    }
    const fixed = a === b
    const flight = a <= 0 && b >= 1
    const move = fixed ? 0 : flight ? smooth(0.24, 0.818, progress) : smooth(0.117, 0.883, progress)
    const id = move < 0.5 ? a : b
    const edge = Math.min(progress, 1 - progress)
    const arrive = 1 - smooth(flight ? 0.024 : 0.08, flight ? 0.103 : 0.31, edge)
    const detail = id < 0 ? 0 : fixed ? 1 : arrive
    const mapFade = id < 0 ? smooth(1.62, 1.735, time) * arrive : 0
    const lift = a === -1 || fixed ? 0 : Math.sin(move * Math.PI)
    const A = pose(a, fixed ? 0 : 0.92 * smooth(0.0, 0.65, progress), vertical, aspect, startPose)
    const B = pose(b, -0.97 * (1 - smooth(0.36, 1, progress)), vertical, aspect, endPose)
    const mix = (k) => lerp(A[k], B[k], move)
    const delta = Math.hypot(A.x - B.x, A.z - B.z)
    let yaw = mix('yaw'),
      pitch = mix('pitch') + 0.22 * lift
    let size = mix('size') + lift * (390 + 0.51 * delta)
    let dx = mix('dx'),
      dy = mix('dy')
    let north = 0
    camera.fov = mix('fov')
    look.set(mix('x'), mix('y'), mix('z'))
    if (flight) {
      const u = progress
      const climb = smooth(0.035, 0.34, u),
        dive = smooth(0.651, 0.963, u)
      const crossing = smooth(0.22, 0.78, u)
      north = smooth(0.15, 0.285, u) * (1 - smooth(0.73, 0.854, u))
      // Altitude is exponential so the studio-size and country-size views
      // each get screen time. The full path is a pure function of scroll.
      const high = vertical ? 27800 : 19600
      size = Math.exp(lerp(lerp(Math.log(A.size), Math.log(high), climb), Math.log(B.size), dive))
      const over = smooth(0.265, 0.46, u) * (1 - smooth(0.566, 0.787, u))
      // The lens now looks south along the journey at cruising height.
      const south = Math.atan2(A.x - B.x, A.z - B.z)
      const head = lerp(A.yaw, south, smooth(0.032, 0.29, u))
      const startYaw = head + 0.112 * Math.sin(u * Math.PI * 3) * over
      const turn = B.yaw - startYaw
      yaw = startYaw + Math.atan2(Math.sin(turn), Math.cos(turn)) * smooth(0.73, 0.975, u)
      pitch =
        lerp(lerp(A.pitch, 1.51, smooth(0.053, 0.28, u)), B.pitch, smooth(0.77, 0.976, u)) -
        0.74 * over
      dx = lerp(lerp(A.dx, 0, smooth(0.03, 0.226, u)), B.dx, smooth(0.781, 0.968, u))
      dy = lerp(lerp(A.dy, 0, smooth(0.03, 0.226, u)), B.dy, smooth(0.781, 0.968, u))
      camera.fov = lerp(lerp(A.fov, 50, climb), B.fov, dive)
      look.set(lerp(A.x, B.x, crossing), lerp(A.y, B.y, crossing), lerp(A.z, B.z, crossing))
    }
    // Climb away from the intact building, then centre both cities. Pan
    // only after gaining altitude to keep the Amman streets in view.
    if (crossing > 0) {
      const climb = smooth(0.012, 0.356, crossing)
      const pan = smooth(0.212, 0.365, crossing)
      const bearing = vertical ? -0.215 : -Math.min(1.21, Math.atan(0.91 * aspect))
      const extent = Math.max(
        62500,
        Math.cos(bearing) * 101000,
        (Math.abs(Math.sin(bearing)) * 107000) / aspect,
      )
      size = Math.exp(lerp(Math.log(size), Math.log(extent), climb))
      camera.fov = lerp(camera.fov, 41, climb)
      pitch = lerp(pitch, 1.39, smooth(0.035, 0.277, crossing))
      yaw = lerp(yaw, bearing, climb)
      dx *= 1 - smooth(0.013, 0.19, crossing)
      dy *= 1 - smooth(0.013, 0.19, crossing)
      look.lerp(overviewCentre, pan)
    }
    world.north.update(true, size, Math.max(north, smooth(0.115, 0.21, crossing)))
    if (tour.air.value > 0.998) world.group.visible = false
    camera.near = Math.max(lerp(0.12, 2, smooth(1.3, 1.4, time)), size * 0.002)
    // The monitor point cloud remains camera-local at the boundary.
    if (time < 1.33) camera.near = 0.12
    camera.far = Math.max(6200, size * 5)
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[8] = -2 * dx
    camera.projectionMatrix.elements[9] = -2 * dy
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    camera.rotation.set(-pitch, yaw, 0, 'YXZ')
    const distance = size / (2 * Math.tan((camera.fov * Math.PI) / 360))
    camera.position.set(0, 0, distance).applyQuaternion(camera.quaternion).add(look)
    camera.updateMatrixWorld()
    tour.activeSite.value = id + 1
    tour.focus.value =
      id < 0 ? 0 : fixed ? 1 : 1 - smooth(flight ? 0.028 : 0.127, flight ? 0.16 : 0.49, edge)
    tour.focus.value *= 1 - smooth(0.034, 0.173, crossing)
    if (id >= 0 && tour.focus.value > 0.01) {
      const roof = roofs[id]
      roof.position.y = jobs[id].roof
      roof.visible = true
      roof.scale.setScalar(smooth(0, 0.62, tour.focus.value))
    }
    return {
      id,
      mapFade,
      detail,
      north,
      progress,
      flight,
      altitude: distance * Math.sin(pitch),
      size,
      dx,
      dy,
      pitch,
      yaw,
      look,
    }
  }
  function project(job) {
    return projected.set(job.x, job.roof + 2, job.z).project(camera)
  }
  return { draw, project }
}
