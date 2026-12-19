import * as T from 'three'
import { seeded } from '../../shared/drawing.js'

const TAU = 2 * Math.PI,
  rad = Math.PI / 180

import { drafting, HOT, ICE, MIST, NIGHT } from '../../shared/drawing.js'
import { node, panel, picture } from './avenue.js'

const V = (...v) => new T.Vector3(...v)
const lerp = T.MathUtils.lerp
const ease = (a, b, t) => T.MathUtils.smoothstep(t, a, b)
// Cyclic interpolation of a walking stride.
function cycle(keys, p) {
  const n = keys.length,
    x = p * n,
    i = Math.floor(x),
    f = x - i
  const a = keys[(i + n - 1) % n],
    b = keys[i % n],
    c = keys[(i + 1) % n],
    d = keys[(i + 2) % n]
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
}
function visitor(root, role = 0) {
  const random = seeded(87649)
  const runner = new T.Group()
  runner.position.y = 0
  runner.scale.setScalar(0.01)
  root.add(runner)
  const pivot = (parent, x = 0, y = 0, z = 0) => {
    const group = new T.Group()
    parent.add(group)
    group.position.set(x, y, z)
    return group
  }
  // Cross sections in centimetres. The visitor has articulated shoulders,
  // hips, elbows, knees and ankles. Each part has its own sampled surface.
  const light = new T.ShaderMaterial({
    uniforms: { pixelScale: { value: Math.min(devicePixelRatio, 1.75) } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `attribute vec3 seed;uniform float pixelScale;
      varying vec3 ink;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        vec3 n=normalize(normalMatrix*normal);
        float rim=1.-abs(dot(n,normalize(-eye.xyz)));
        float facing=max(0.,dot(n,normalize(vec3(.27,.86,.39))));
        float fleck=smoothstep(.885,1.,seed.x);
        vec3 snow=mix(vec3(.3,.52,.73),vec3(.96,.98,1.),facing*.72+fleck*.28+rim*.4);
        float ember=max(seed.z,step(.965,seed.y));
        ink=mix(snow,vec3(1.,.32,.061),ember);
        ink*=.16+.46*facing+rim*rim*.91+.73*fleck+.38*ember;
        ink*=.56+.44*seed.y;
        eye.z+=.0013;
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp((1.31+fleck*1.07+.21*ember)*pixelScale*pow(2.8/max(.14,-eye.z),.46),.89,3.8);
        ink*=smoothstep(.03,.67,-eye.z)*(.34+.68*smoothstep(0.,.78,facing+rim));
      }`,
    fragmentShader: `varying vec3 ink;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(ink*(1.-smoothstep(.16,.52,d)),1.);
      }`,
  })
  const under = new T.MeshBasicMaterial({
    color: 0x091522,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetUnits: 1,
    polygonOffsetFactor: 1,
  })
  const orange = new T.MeshBasicMaterial({ color: 0x731d08, side: T.DoubleSide })
  // [height, offset in the direction of travel, depth radius, width radius]
  function surface(parent, profile, count, band = () => 0, isOrange = false) {
    if (role === 'cast') count = Math.round(count * 0.64)
    const N = role === 'cast' ? 20 : 42,
      verts = [],
      ind = []
    for (const [y, x, r, w] of profile)
      for (let i = 0; i < N; i++)
        verts.push(x + Math.cos((TAU * i) / N) * r, y, Math.sin((TAU * i) / N) * w)
    for (let j = 0; j < profile.length - 1; j++)
      for (let i = 0; i < N; i++) {
        const a = j * N + i,
          b = j * N + ((i + 1) % N)
        ind.push(a, a + N, b, b, a + N, b + N)
      }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    geo.setIndex(ind)
    geo.computeVertexNormals()
    parent.add(new T.Mesh(geo, isOrange ? orange : under))
    const pts = [],
      norm = [],
      data = [],
      cdf = []
    const a = new T.Vector3(),
      b = new T.Vector3(),
      c = new T.Vector3()
    let sum = 0
    for (let j = 0; j < ind.length; j += 3) {
      a.fromArray(verts, 3 * ind[j])
      b.fromArray(verts, 3 * ind[j + 1])
      c.fromArray(verts, 3 * ind[j + 2])
      sum += b.sub(a).cross(c.sub(a)).length()
      cdf.push(sum)
    }
    let j = 0
    for (let k = 0; k < count; k++) {
      const q = ((k + random()) / count) * sum
      while (cdf[j] < q) j++
      const r = Math.sqrt(random()),
        v = random() * r,
        na = 3 * ind[3 * j],
        nb = 3 * ind[3 * j + 1],
        nc = 3 * ind[3 * j + 2]
      for (let d = 0; d < 3; d++) {
        for (const [source, out] of [
          [verts, pts],
          [geo.attributes.normal.array, norm],
        ])
          out.push((1 - r) * source[na + d] + v * source[nb + d] + (r - v) * source[nc + d])
      }
      data.push(random(), random(), isOrange ? 1 : band(pts.at(-3), pts.at(-2), pts.at(-1)))
    }
    const cloud = new T.BufferGeometry()
    for (const [name, list] of [
      ['position', pts],
      ['seed', data],
      ['normal', norm],
    ])
      cloud.setAttribute(name, new T.Float32BufferAttribute(list, 3))
    parent.add(new T.Points(cloud, light))
  }
  const pelvis = pivot(runner),
    chest = pivot(pelvis),
    head = pivot(chest, 1, 59, 0)
  surface(
    chest,
    [
      [-6, -1, 6, 10],
      [0, -1, 12.8, 15],
      [7, -0.6, 12.3, 15.6],
      [13, 0.1, 11.1, 14.3],
      [19, 0, 10.4, 13.6],
      [28, -0.2, 11.4, 15.3],
      [38, 0, 13, 18.3],
      [43, 0.48, 13.6, 18.8],
      [47, -0.3, 12.7, 18.7],
      [52, -1.3, 10, 19.5],
      [55, -2.4, 7.2, 14],
      [58, -2, 6.6, 7],
      [63, 1, 6.1, 5.8],
    ],
    10200,
    (x, y) => +(Math.abs(y - 9) < 1.1 || (Math.abs(x + 3 + 0.18 * y) < 0.9 && y > 8 && y < 44)),
  )
  surface(
    head,
    [
      [0.1, 5, 3, 2],
      [1.7, 5, 5.4, 4.7],
      [4.9, 2.7, 8.3, 6.45],
      [7, 0.85, 10.42, 7.1],
      [10, 0.45, 10.75, 7.72],
      [12, 0.52, 10.01, 7.68],
      [14.7, 0.62, 10.26, 7.83],
      [18.2, 0.1, 9.94, 7.66],
      [20.8, -1, 7.32, 6.1],
      [22.5, -1.72, 3.69, 3.52],
      [23, -1, 0.12, 0.1],
    ],
    4050,
  )
  surface(
    head,
    [
      [7.3, 10, 1, 1],
      [8.9, 11.6, 2, 1.93],
      [12.9, 10, 0.22, 0.5],
    ],
    175,
  )
  for (const side of [-1, 1])
    surface(
      pivot(head, 0, 0, 7.58 * side),
      [
        [6.7, -0.3, 0.7, 0.21],
        [9.64, -0.7, 1.56, 1.04],
        [12, -0.78, 0.41, 0.38],
      ],
      105,
    )
  const legs = []
  for (const side of [-1, 1]) {
    const thigh = pivot(pelvis, 0, 0, 8.67 * side),
      calf = pivot(thigh, 0, -43.1),
      foot = pivot(calf, 0, -44.3)
    surface(
      thigh,
      [
        [-47, 0, 2.1, 2.3],
        [-44, 0.34, 5.4, 5.44],
        [-39, 0.66, 6.04, 5.89],
        [-33, 1.2, 7.46, 6.6],
        [-24, 1.1, 9.05, 8.2],
        [-18, 0.44, 9.29, 8.73],
        [-12, -1.3, 10.66, 9],
        [-5, -2.86, 11.9, 8.75],
        [1, -1.6, 11.54, 8.87],
        [7, -0.92, 7.2, 6.2],
        [9, 1, 2, 2],
      ],
      4800,
      (x, y) => +(Math.abs(y + 15) < 0.85 || (Math.abs(x + 3) < 1 && y > -15)),
    )
    surface(
      calf,
      [
        [-46, -0.5, 2, 2],
        [-43, -0.83, 4.3, 3.6],
        [-38, -0.41, 3.8, 3],
        [-29, -0.53, 4.2, 3.65],
        [-21, -1, 5.93, 4.46],
        [-14, -1.42, 6.89, 5.22],
        [-9, -0.54, 6.22, 5.72],
        [-4, 0.55, 5.43, 5.63],
        [0.04, 1, 5.48, 5.05],
        [4, 1.2, 2.61, 3.1],
      ],
      3550,
      (_x, y) => +(Math.abs(y + 33) < 0.64),
    )
    surface(
      foot,
      [
        [-9.1, 5.45, 11.81, 4.26],
        [-7.5, 6.9, 14.37, 5.22],
        [-5.2, 6.57, 14.36, 5.06],
        [-3.27, 5.86, 12.6, 4.92],
        [-1, 2.71, 9.57, 4.74],
        [2, 0.2, 6.48, 4.42],
        [4, -0.74, 3.04, 2.71],
      ],
      2050,
      (x, y) => +(y < -7 || Math.abs(x - 4 + y * 1.39) < 0.9),
    )
    const arm = pivot(chest, -0.75, 49.14, 18.26 * side),
      fore = pivot(arm, 0, -30.7),
      hand = pivot(fore, 0, -25.6)
    surface(
      arm,
      [
        [-33, 0, 2.4, 2.31],
        [-30, -0.51, 4.1, 4.03],
        [-26, 0, 4.58, 4.33],
        [-19, 0, 5.79, 4.98],
        [-12, 0, 6.34, 5.34],
        [-7, 0, 6.56, 6.55],
        [0, 0, 7.04, 6.6],
        [4, 0.05, 5.87, 5.11],
        [6.4, 0, 2, 2],
      ],
      3240,
      (_x, y) => +(Math.abs(y + 8.7) < 1.08),
    )
    surface(
      fore,
      [
        [-28, 0, 2, 2],
        [-22.9, 0.1, 3, 2.89],
        [-17, 0.4, 3.53, 3.15],
        [-10, 0.9, 4.88, 4.17],
        [-5, 0.48, 5.01, 4.64],
        [1, -0.39, 4.14, 3.98],
        [3.42, 0.1, 2.5, 3],
      ],
      2250,
      (_x, y) => +(Math.abs(y + 22) < 1.25),
    )
    surface(
      hand,
      [
        [-12, 1, 0.5, 1],
        [-10.4, 1.25, 3.03, 3.2],
        [-7, 1.3, 4.65, 3.6],
        [-4, 1, 4.39, 3.14],
        [0, 0, 2.85, 2.59],
        [1.3, 0, 2, 2],
      ],
      1060,
    )
    legs.push({ side, thigh, calf, foot, arm, fore, hand })
  }
  // The arm carries the phone, so each fingertip follows the shoulder even
  // when the visitor turns and passes through the venue entrance.
  if (role === 'cast') {
    // Name the pivots once. Clones share all geometry, but not their pose.
    pelvis.name = 'pelvis'
    chest.name = 'chest'
    head.name = 'head'
    for (const { side, arm, fore, hand, thigh, calf, foot } of legs)
      for (const [key, joint] of Object.entries({ arm, fore, hand, thigh, calf, foot }))
        joint.name = key + side
    return
  }
  if (role) {
    if (role === 3) {
      pelvis.position.y = 96.7
      return {
        pose(t) {
          chest.rotation.z = 0.075 * Math.sin(t * 3)
          head.rotation.z = 0.096 * Math.sin(t * 3.22)
          for (const { side, arm, fore, thigh } of legs) {
            arm.rotation.z = side === 1 ? 0.92 : 1.13
            fore.rotation.z = side === 1 ? 1.34 : 0.41 + 0.28 * Math.sin(t * 3)
            arm.rotation.x = -side * 0.44
            thigh.rotation.x = -side * 0.09
          }
        },
      }
    }
    const vest = drafting(chest)
    for (const y of [17, 18.2, 38, 39.2])
      vest.ring(0, y, 0, y < 20 ? 14.22 : 17.44, role === 1 ? HOT : 0x9ed3ff)
    if (role === 1) {
      vest.box(0, 80.86, 0, 17, 4.1, 14.38, 0x4a291e, HOT)
      vest.box(10.51, 79.13, 0, 14.96, 0.86, 13, 0x6c341d, HOT)
    }
    vest.finish()
    return {
      legs,
      pose(t) {
        pelvis.position.y = 96.7
        chest.rotation.z = -0.065
        head.rotation.z = -0.09 - 0.084 * Math.sin(Math.PI * t)
        for (const { side, arm, fore, thigh, calf } of legs) {
          const aim = 1 - Math.abs(2 * t - 1)
          const x = lerp(0.279, 0.54, aim) + 0.023 * side
          const dy = lerp(0.418, 0.226, aim)
          const bend = Math.acos(Math.min(0.995, Math.hypot(x, dy) / 0.62))
          arm.rotation.z = Math.atan2(x, dy) - bend + 0.065
          fore.rotation.z = 2 * bend
          thigh.rotation.z = 0.104 * side
          calf.rotation.z = -0.082
        }
      },
    }
  }
  const hand = legs[1].fore
  const mount = pivot(hand, 1, -33, 0)
  mount.scale.setScalar(100)
  const phone = node(mount)
  const shell = drafting(phone)
  shell.box(0, 0, 0, 0.085, 0.166, 0.01, NIGHT, MIST)
  shell.box(0, 0, 0.005, 0.08, 0.162, 0.003, 0x06111c, 0x738092)
  shell.box(0.044, 0.032, 0, 0.002, 0.024, 0.004, HOT, null)
  shell.finish()
  function ticket(admit) {
    return picture(510, 1024, (c, w, h) => {
      c.fillStyle = '#09101a'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#faf3ea'
      c.font = 'bold 47px Space,Arial'
      c.fillText('e-shobak', 31, 95)
      c.fillStyle = '#ff803f'
      c.fillRect(31, 127, 444, 3)
      c.save()
      c.translate(252, 301)
      c.lineWidth = 2.4
      c.strokeStyle = '#ff8d4a'
      for (let j = 0; j < 38; j++) {
        c.beginPath()
        c.ellipse(0, 0, 55 + 8 * Math.sin(j), 157 - j * 0.98, j * 0.061 + 0.45, 0, TAU)
        c.stroke()
      }
      c.restore()
      c.fillStyle = '#ff8b4a'
      c.font = 'bold 24px monospace'
      c.fillText('IRBID   /   LIVE MUSIC', 32, 509)
      c.font = 'bold 57px Space,Arial'
      c.fillStyle = '#fff8ef'
      c.fillText('Night Sessions', 30, 587, 450)
      c.fillStyle = '#afbfd0'
      c.font = '31px Space,Arial'
      c.fillText('Tonight   ·   20:00', 32, 649)
      if (admit) {
        c.fillStyle = '#f6f5ee'
        c.fillRect(31, 704, 448, 239)
        c.fillStyle = '#0a111d'
        c.font = 'bold 30px monospace'
        c.fillText('ADMIT ONE', 61, 761)
        for (let j = 0; j < 95; j++) c.fillRect(59 + j * 4, 801, 1 + ((j * 37) % 4), 109)
      } else {
        c.font = '32px Space,Arial'
        c.fillStyle = '#d9e1ee'
        c.fillText('Tickets', 33, 768)
        c.fillText('−     1     +', 323, 768)
        c.fillStyle = '#ff7b38'
        c.fillRect(31, 834, 448, 105)
        c.fillStyle = '#10131a'
        c.font = 'bold 34px Space,Arial'
        c.fillText('Get ticket    ↗', 141, 898)
      }
      c.fillStyle = '#e9e9ea'
      c.fillRect(198, 986, 116, 7)
    })
  }
  const choices = [ticket(false), ticket(true)]
  const face = panel(phone, choices[0], 0, 0, 0.007, 0.076, 0.155)
  const tip = legs[0].hand
  const strap = drafting(chest)
  strap.box(-14, 32, 0, 12, 30, 26, 0x111c28, 0x94a3b2)
  strap.box(-20.5, 30, 0, 3, 19, 23, 0x141c27, HOT)
  for (const s of [-1, 1])
    strap.wire(
      [
        [-14, 45, 11 * s],
        [-3, 53, 14 * s],
        [9, 46, 14 * s],
        [10, 36, 13 * s],
        [5, 24, 14 * s],
        [-11, 24, 12 * s],
      ],
      HOT,
    )
  strap.finish()
  return {
    phone,
    animate(distance, progress, moving) {
      const phase = distance / 1.47,
        walk = moving
      const stance = Math.cos(phase * TAU * 2)
      const drop = ease(2.175, 2.43, progress)
      pelvis.position.y = 96.5 + walk * (0.18 + 1.5 * stance)
      chest.rotation.z = -0.03 - (1 - drop) * 0.083
      chest.rotation.y = 0.085 * walk * Math.cos(TAU * phase)
      head.rotation.z = -0.36 * (1 - drop)
      head.rotation.y = -0.19 * (1 - drop)
      for (const { side, thigh, calf, foot, arm, fore } of legs) {
        const q = (phase + (side < 0 ? 0.5 : 0)) % 1
        const hip = walk * cycle([23, 19, 9, -3, -14, -21, -9, 17, 32, 26], q)
        const shin = walk * cycle([19, 3, -6, -14, -17, -26, -54, -43, -4, 23], q)
        thigh.rotation.z = hip * rad
        calf.rotation.z = (shin - hip) * rad
        foot.rotation.z = (walk * cycle([10, 0, 0, 0, 0, -18, -44, -28, 7, 13], q) - shin) * rad
        const swing = -walk * 20 * Math.cos(q * TAU)
        arm.rotation.z = lerp(side === 1 ? 11 : 29, swing - 5, drop) * rad
        arm.rotation.x = -side * lerp(0.277, 0.134, drop)
        fore.rotation.z = lerp(side === 1 ? 112 : 104, 16 + 0.3 * swing, drop) * rad
        fore.rotation.x = side < 0 ? -0.38 * (1 - drop) : 0
      }
      tip.rotation.z = 0.4
      const q = new T.Quaternion()
      hand.getWorldQuaternion(q)
      phone.quaternion
        .copy(q.invert())
        .multiply(root.getWorldQuaternion(new T.Quaternion()))
        .multiply(new T.Quaternion().setFromEuler(new T.Euler(-0.48, -1.07, 0, 'YXZ')))
      phone.position.set(-0.022, 0.033, 0.061).applyQuaternion(phone.quaternion)
      phone.visible = progress < 2.41
      const tex = choices[+(progress >= 2.065)]
      if (face.material.map !== tex) face.material.map = tex
    },
  }
}

export function lead(scene) {
  const root = node(scene)
  const actor = visitor(root)
  const stage = node(scene, 0, 0.96, 28.68)
  stage.rotation.y = Math.PI / 2
  stage.scale.setScalar(1.13)
  const performer = visitor(stage, 3)
  const path = new T.CatmullRomCurve3([
    V(-14, 0, 12.86),
    V(-10, 0, 12.86),
    V(-4.1, 0, 12.9),
    V(-1.14, 0, 13.21),
    V(-0.1, 0, 15.4),
    V(0, 0, 18.6),
  ])
  const len = path.getLength()
  const center = V(),
    normal = V(),
    eye = V(),
    pt = V()
  function update(p, clock) {
    stage.visible = p >= 3.35 && p < 4.45
    if (stage.visible) performer.pose(clock)
    const q = T.MathUtils.clamp((p - 2.19) / 1.83, 0, 1)
    const t = 0.57 * q + 0.43 * ease(0, 1, q)
    path.getPointAt(t, root.position)
    const dir = path.getTangentAt(t)
    root.rotation.y = Math.atan2(-dir.z, dir.x)
    root.visible = p > 1.08 && p < 4.12
    actor.animate(len * t, p, ease(2.19, 2.34, p) * (1 - ease(3.87, 4.02, p)))
    root.updateMatrixWorld(true)
    actor.phone.getWorldPosition(center)
    normal.set(0, 0, 1).transformDirection(actor.phone.matrixWorld)
    const right = pt.set(1, 0, 0).transformDirection(actor.phone.matrixWorld)
    eye.copy(center).addScaledVector(normal, 0.322).addScaledVector(right, 0.079)
    return { x: root.position.x, z: root.position.z, center, eye }
  }
  return update
}

export function pedestrians(scene) {
  const rand = seeded(9564)
  const pos = [],
    joints = [],
    colors = []
  function person(x, z, yaw, speed, actor) {
    const start = rand() * TAU,
      size = 0.88 + rand() * 0.163
    const warmth = rand() < 0.097 ? 1 : 0
    const scale = actor === 1 ? 2 : 1
    function surface(k, j, h, w, d, u, v) {
      for (let i = 0; i < k * scale; i++) {
        const a = rand() * TAU,
          b = rand() * 2 - 1
        const radius = Math.sqrt(1 - b * b)
        pos.push(x, z, yaw)
        joints.push(radius * w * Math.cos(a), h + b * u, d + radius * v * Math.sin(a), j)
        colors.push(size, speed, start, warmth + 0.4 * rand())
      }
    }
    surface(150, 0, 1.257, 0.148, 0, 0.38, 0.203)
    surface(67, 0, 1.63, 0.107, 0, 0.135, 0.095)
    surface(20, 0, 1.5, 0.071, 0, 0.127, 0.073)
    surface(95, 0, 0.985, 0.14, 0, 0.179, 0.178)
    for (const s of [-1, 1]) {
      surface(67, s, 0.704, 0.094, 0.084 * s, 0.269, 0.085)
      surface(49, s * 2, 0.299, 0.067, 0.092 * s, 0.263, 0.062)
      surface(17, s * 2, 0.057, 0.113, 0.098 * s, 0.054, 0.051)
      surface(41, s * 3, 1.258, 0.064, 0.203 * s, 0.204, 0.061)
      surface(32, s * 3, 1.007, 0.055, 0.218 * s, 0.18, 0.045)
    }
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 58; j++)
      person(
        rand() * 106 - 52,
        side < 0 ? -5.51 - rand() * 0.52 : 12.48 + rand() * 2.9,
        rand() < 0.5 ? 0 : Math.PI,
        0.82 + rand() * 0.72,
        0,
      )
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 8; j++)
      person(side * (2.32 + rand() * 3.37), 15.08 - rand() * 1.71, -1.47 - rand() * 0.83, 0, 1)
    for (let j = 0; j < 5; j++)
      person(side * (6 + rand() * 4.65), 13.2 - rand() * 1.49, rand() * TAU, 0, 0)
  }
  for (let i = 0; i < 4; i++) person(43.2 + rand() * 2.6, -5.69 + rand() * 0.52, rand() * TAU, 0, 0)
  // Audience and performer share the pedestrian silhouette and proportions.
  for (let i = 0; i < 121; i++) {
    const x = rand() * 9.46 - 4.73,
      z = 26.37 - rand() * 6.14
    if (Math.abs(x) < 1.18 && z < 23.1) continue
    person(x, z, -1.57 - rand() * 0.39, 0, 0)
  }
  for (let j = 0; j < 57; j++) {
    person(
      51 + rand() * 87,
      11.95 + rand() * 1.15,
      rand() < 0.5 ? 0 : Math.PI,
      0.93 + rand() * 0.53,
      0,
    )
  }
  for (const x of [47, 58, 63, 74, 77, 90, 95, 105, 111, 121, 137]) {
    for (let j = -1; j <= 1; j++)
      person(
        x + j * 0.577,
        ([47, 58, 77, 90, 111, 121].includes(x) ? 14.43 : -5.54) + rand() * 0.57,
        rand() * TAU,
        0,
        0,
      )
  }
  const geo = new T.BufferGeometry()
  for (const [k, list, n] of [
    ['position', pos, 3],
    ['limb', joints, 4],
    ['person', colors, 4],
  ])
    geo.setAttribute(k, new T.Float32BufferAttribute(list, n))
  const time = { value: 0 },
    res = { value: 1 }
  const cloud = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms: { time, res },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float time,res;attribute vec4 limb,person;varying vec3 ink;
    void main(){
      vec3 pt=limb.xyz;float l=abs(limb.w);
      float w=step(.15,person.y);
      float phase=time*person.y*4.46+person.z;
      float swing=sin(phase)*sign(limb.w);
      float knee=max(0.,cos(phase)*sign(limb.w));
      if(l>0.){
        float r=l<2.5?.94-pt.y:pt.y-1.46;
        pt.x+=r*(.386*w+.025)*swing;
        if(l>1.5&&l<2.5)pt.x-=.15*knee*w;
        pt.y+=abs(r)*(.08*swing*swing+.14*knee)*w;
      }
      pt.x+=.019*cos(time+person.z)*pt.y;
      pt.y+=.035*w*cos(2.*phase);
      pt*=person.x;
      float dir=position.z;
      float travel=position.x>56.?mod(position.x-54.+cos(dir)*person.y*time,88.)+54.:mod(position.x+cos(dir)*person.y*time+57.,114.)-57.;
      vec3 p=vec3(travel+pt.x*cos(dir)+pt.z*sin(dir),pt.y,position.y-pt.x*sin(dir)+pt.z*cos(dir));
      vec4 v=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*v;
      float d=max(-v.z,.05),level=(.92+.2*fract(person.w))*(.65+.35*step(1.47,pt.y));
      ink=mix(vec3(.74,.867,1.),vec3(1.,.41,.138),step(1.,person.w));
      ink*=level*smoothstep(.76,2.85,d)*(.59-.51*smoothstep(5.,29.,d))*(.18+.59*fract(person.w*9.));
      gl_PointSize=clamp(13.6/d,1.02,4.8)*res;
    }`,
      fragmentShader: `varying vec3 ink;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(ink*(1.-smoothstep(.19,.55,r)),1.);}`,
    }),
  )
  cloud.frustumCulled = false
  scene.add(cloud)
  return (t, s) => {
    time.value = t
    res.value = s
  }
}

export function exchange(scene, makeBottle) {
  const drivers = [1, 2].map((role) => {
    const root = node(scene, role === 1 ? 30.5 : 31.58, 0, -3.27)
    if (role === 2) root.rotation.y = Math.PI
    const actor = visitor(root, role)
    return { root, ...actor }
  })
  const bins = [0, 1].map((i) => {
    const group = node(scene),
      g = drafting(group)
    makeBottle(g, 0, -0.57, 0, i ? 0x182431 : 0x065897)
    if (!i) g.box(0, -0.39, 0.154, 0.187, 0.138, 0.033, 0xa8e0ff, ICE)
    g.finish()
    return group
  })
  const grip = (a, b) => drivers[a].legs[b].hand.localToWorld(V(0, -5, 0))
  return (p) => {
    const q = ease(5.985, 6.372, p)
    for (const actor of drivers) {
      actor.root.visible = p > 5.46
      actor.pose(q)
      actor.root.updateMatrixWorld(true)
    }
    bins.forEach((bin, i) => {
      bin.visible = p > 5.46
      const a = grip(i, 1),
        b = grip(1 - i, 0)
      bin.position.copy(a).lerp(b, ease(0.38, 0.62, q))
      bin.rotation.z = 0.035 * Math.sin(2 * Math.PI * q)
    })
  }
}

// Performers on the second stretch of the avenue. All face +X in local
// coordinates. The arm targets are relative to the shoulder in metres.
let prototype
export function cast(parent, x, z, heading = 0, scale = 1) {
  if (!prototype) {
    prototype = new T.Group()
    visitor(prototype, 'cast')
  }
  const body = prototype.clone()
  parent.add(body)
  body.position.set(x, 0, z)
  body.rotation.y = heading
  body.scale.setScalar(scale)
  const get = (name) => body.getObjectByName(name)
  const pelvis = get('pelvis'),
    chest = get('chest'),
    head = get('head')
  const limbs = [-1, 1].map((side) => {
    const group = { side }
    for (const name of ['arm', 'fore', 'hand', 'thigh', 'calf', 'foot'])
      group[name] = get(name + side)
    return group
  })
  function pose(t, sit = false, reach = 0.29, rise = 0.0, tilt = -0.08) {
    pelvis.position.y = sit ? 56 : 96.1
    chest.rotation.z = tilt + 0.014 * Math.sin(t * 1.7)
    head.rotation.z = -0.152 + 0.04 * Math.cos(t)
    head.rotation.y = 0.074 * Math.sin(t * 0.91)
    for (const { side, arm, fore, thigh, calf, foot } of limbs) {
      thigh.rotation.z = sit ? 1.52 : side * 0.092
      thigh.rotation.x = -side * (sit ? 0.29 : 0.073)
      calf.rotation.z = sit ? -1.41 : -0.067
      foot.rotation.z = -thigh.rotation.z - calf.rotation.z
      const dx = reach + (side === 1 ? rise : 0),
        dy = (sit ? 0.257 : 0.368) - 0.094 * rise + 0.014 * Math.sin(side + t * 2.2)
      const flex = Math.acos(Math.min(0.997, Math.hypot(dx, dy) / 0.619))
      arm.rotation.z = Math.atan2(dx, dy) - flex - tilt
      arm.rotation.x = -0.09 * side
      fore.rotation.z = 2 * flex
      fore.rotation.x = side * 0.22
    }
  }
  function run(phase) {
    const f = phase % 1
    const gait = Math.cos((f - 0.111) * TAU * 2)
    pelvis.position.x = 0
    pelvis.position.y = 93.5 - 4.41 * gait
    chest.rotation.z = -0.221 + 0.024 * gait
    chest.rotation.y = 0.16 * Math.sin(TAU * (f + 0.09))
    head.rotation.z = 0.154 - 0.017 * gait
    head.rotation.y = -0.65 * chest.rotation.y
    for (const { side, thigh, calf, foot, arm, fore } of limbs) {
      const q = (f + (side < 0 ? 0.5 : 0)) % 1
      const hip = cycle([26, 16, -6, -24, -13, 16, 48, 57, 45], q)
      const shin = cycle([0.5, -20, -40, -69, -107, -103, -66, -20, 14], q)
      thigh.rotation.z = hip * rad
      calf.rotation.z = (shin - hip) * rad
      foot.rotation.z = (cycle([-3, 0, -14, -53, -89, -83, -48, -19, -4], q) - shin) * rad
      arm.rotation.z = cycle([-44, -11, 22, 33, 19, -13, -47, -65, -64], q) * rad + 0.22
      arm.rotation.x = -side * 0.14
      fore.rotation.z = cycle([79, 78, 83, 93, 100, 92, 85, 82, 78], q) * rad
    }
  }
  // The grips stay fixed while the shoulders travel around the bar.
  // Solve each arm in centimetres using this character's actual joint lengths.
  const down = V(0, -1, 0),
    reach = V(),
    elbow = V(),
    upper = new T.Quaternion(),
    lower = new T.Quaternion()
  function calisthenics(t, grab, barHeight) {
    const q = t % 9.6
    const pull = grab * ease(0.22, 1.64, q) * (1 - ease(1.96, 3.65, q))
    const muscle = grab * ease(4.35, 5.75, q) * (1 - ease(7.46, 9.24, q))
    const over = grab * ease(5.42, 6.65, q) * (1 - ease(6.97, 8.01, q))
    const press = grab * ease(5.81, 6.65, q) * (1 - ease(6.97, 7.89, q))
    const swing = Math.sin((q - 4.13) * 3.7) * ease(3.6, 4.22, q) * (1 - ease(4.6, 5.33, q))
    const bend = 0.075 + 0.148 * pull + 0.217 * muscle - 0.682 * over + 0.309 * press
    const sx = -7 - 13 * pull - 16 * muscle + 37 * over - 6 * press + 3 * swing
    const sy = -59 + 53 * pull + 61 * muscle + 23 * over + 31 * press
    const c = Math.cos(bend),
      s = Math.sin(bend)
    chest.rotation.set(0, 0, bend)
    head.rotation.set(0, 0, 0.08 + 0.08 * pull - 0.24 * press)
    pelvis.position.x = sx + 0.75 * c + 49.14 * s
    pelvis.position.y = barHeight * 100 + sy + 0.75 * s - 49.14 * c
    for (const { side, arm, fore, thigh, calf, foot } of limbs) {
      reach.set(-sx, -sy, side * 12.1)
      const d = reach.length()
      const along = (30.7 ** 2 - 31.6 ** 2 + d * d) / (2 * d)
      // Elbows flare out during the transition into straight-arm support.
      elbow.set(-1, -0.28, side * (0.4 + 1.64 * muscle))
      elbow.addScaledVector(reach, -elbow.dot(reach) / (d * d)).normalize()
      elbow
        .multiplyScalar(Math.sqrt(Math.max(0, 30.7 ** 2 - along ** 2)))
        .addScaledVector(reach, along / d)
      lower.setFromUnitVectors(down, reach.sub(elbow).normalize())
      upper.setFromUnitVectors(down, elbow.normalize())
      fore.quaternion.copy(upper).invert().multiply(lower)
      arm.quaternion.copy(chest.quaternion).invert().multiply(upper)
      thigh.rotation.set(
        -side * 0.042,
        0,
        0.09 + 0.16 * pull + 0.45 * muscle - 0.46 * over + 0.23 * swing,
      )
      calf.rotation.z = -0.31 - 0.16 * pull - 0.38 * muscle + 0.47 * over
      foot.rotation.z = -0.22
    }
    if (grab < 1) {
      pelvis.position.x *= grab
      pelvis.position.y = lerp(96, pelvis.position.y, grab) - 10 * Math.sin(Math.PI * grab)
      for (const limb of limbs) {
        upper.setFromAxisAngle(V(0, 0, 1), 0.073 + grab * 2.87)
        limb.arm.quaternion.slerp(upper, 1 - grab)
        limb.fore.quaternion.slerp(new T.Quaternion(), 1 - grab)
        limb.thigh.rotation.z += 0.45 * Math.sin(Math.PI * grab)
        limb.calf.rotation.z -= 0.78 * Math.sin(Math.PI * grab)
      }
    }
  }
  pose(0)
  return { body, pose, run, limbs, calisthenics }
}
