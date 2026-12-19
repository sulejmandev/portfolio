import { print, seeded, smooth, T, V } from '../../../shared/hardware.js'
import { motherboard } from './board.js'
import { records } from './records.js'

const lerp = T.MathUtils.lerp

function glide(frames, t, local = V) {
  const last = frames.length - 1
  const i = Math.max(
    0,
    Math.min(
      last - 1,
      frames.findLastIndex((k) => k[0] <= t),
    ),
  )
  const f = T.MathUtils.clamp((t - frames[i][0]) / (frames[i + 1][0] - frames[i][0]), 0, 1)
  const at = (n) => frames[T.MathUtils.clamp(n, 0, last)]
  const sample = (k) =>
    new T.CatmullRomCurve3([-1, 0, 1, 2].map((j) => local(...at(i + j)[k]))).getPoint((1 + f) / 3)
  return { eye: sample(1), target: sample(2), fov: lerp(at(i)[3], at(i + 1)[3], smooth(0, 1, f)) }
}
function roomView(t, local, v) {
  const port = [3.744, -0.498, -9.438]
  const lens = v ? 10 : 0
  const heading = [
    [0.22, [1.38, -0.275, -5.32], [-0.95, -0.485, -6.86], 34 + lens],
    [0.75, [1.92, 0.18, -4.52], [-0.96, -0.81, -6.75], 47 + lens],
    [1.35, [2.73, 0.86, -3.96], [-0.61, -1.47, -7.67], 56 + lens],
    [1.94, [1.21, 0.132, -5.76], [0.94, -1.84, -8.32], 59 + lens],
    [2.34, [1.42, -1.06, -6.67], [2.46, -1.84, -8.89], 55 + lens],
    [2.88, [1.97, -0.24, -6.37], [3.46, -0.52, -9.6], 59 + lens],
    [3.28, [2.68, -0.09, -7.25], [3.49, -0.31, -9.52], 54 + lens],
    [3.86, [3.69, -0.01, -8.21], [3.54, -0.18, -9.51], 50 + 2.5 * lens],
    [4.21, [3.68, -0.42, -8.89], port, 49 + lens],
    [4.58, [3.744, -0.498, -9.366], port, 48 + lens],
  ]
  const reverse = [
    [10.28, [3.81, -0.498, -9.293], port, 48 + lens],
    [10.61, [3.71, -0.16, -8.03], [3.5, -0.47, -9.46], 51 + lens * 2],
    [10.94, [2.61, 0.21, -6.18], [3.26, -0.61, -9.6], 56 + lens],
    [11.31, [1.65, 0.82, -4.14], [0.53, -0.74, -7.57], 59 + lens],
    [11.72, [1.53, -0.025, -4.82], [-0.92, -0.51, -6.9], 41 + lens],
    [12.13, [1.68, -0.155, -5.02], [-0.944, -0.449, -6.846], v ? 62 : 33],
  ]
  return glide(t > 10 ? reverse : heading, t, local)
}
function insideView(t, v, aspect) {
  const more = v ? 1 : 0
  if (t < 7.76)
    return glide(
      [
        [4.58, [-0.03, 0.73, 13.42], [-0.4, 0.34, 5], 58 + 12 * more],
        [5.11, [-0.84, 1.55, 9.11], [-0.26, 0.38, 2.63], 59 + 14 * more],
        [5.79, [4.76, 6.48, 8.11], [0.04, 0.63, 0.37], 50 + 24 * more],
        [6.45, [1.46, 8.72, 5.77], [0, 0.7, 0], 48 + 23 * more],
        [6.95, [-1.58, 7.29, 3.91], [0, 0.88, 0], 48 + 30 * more],
        [7.39, [-0.47, 5.35, -1.63], [0.54, 0.31, -6.98], 51 + 21 * more],
        [7.76, [1.19, 0.4, -9.73], [1.29, 0.13, -13.57], 55 + 19 * more],
      ],
      t,
    )
  const z = Math.max(8.4, (v ? 10.15 : 14.26) / aspect)
  return glide(
    [
      [7.76, [-5.1, 2.94, z * 0.54], [-2.816, 0.28, 0], 58],
      [8.26, [-2.46, 1.62, z * 1.14], [-0.73, 0.18, 0], 48],
      [8.76, [0.883, 0.83, z], [v ? 0 : -0.82, 0, 0], 46],
      [9.65, [1.73, 0.36, z * 0.945], [v ? 0 : -0.68, -0.13, 0], 47],
      [10.03, [0.73, 0.21, z * 0.96], [v ? 0 : -0.52, -0.15, 0], 47],
      [10.37, [-0.88, 0.4, z * 1.8], [0, 0, 0], 50],
    ],
    t,
  )
}

// Only geometrical marks leave the monitor. The draft is never sampled.
function packet(room) {
  const random = seeded(301),
    dots = [],
    count = 2450
  const shape = [
    [-1, 0.61, 1, 0.61],
    [-1, -0.61, 1, -0.61],
    [-1, 0.61, -1, -0.61],
    [1, 0.61, 1, -0.61],
    [-1, 0.61, 0, -0.17],
    [1, 0.61, 0, -0.17],
    [-1, -0.61, -0.31, 0.071],
    [1, -0.61, 0.31, 0.071],
  ]
  const position = new T.BufferAttribute(new Float32Array(count * 3), 3)
  const heat = new T.BufferAttribute(new Float32Array(count), 1)
  const blink = new T.BufferAttribute(new Float32Array(count), 1)
  for (let i = 0; i < count; i++) {
    const [x1, y1, x2, y2] = shape[i % shape.length],
      k = random(),
      radius = random() ** 3
    dots.push({
      x: lerp(x1, x2, k) + (random() - 0.5) * (0.024 + radius * 0.152),
      y: lerp(y1, y2, k) + (random() - 0.5) * (0.024 + radius * 0.152),
      origin: V((random() - 0.5) * 1.41, (random() - 0.5) * 0.75, 0.024),
      lag: random() ** 3,
      phase: random() * Math.PI * 2,
      radius,
      drift: V((random() - 0.5) * 142, -random() * 80, (random() - 0.5) * 182),
    })
    blink.setX(i, random())
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', position)
  geo.setAttribute('heat', heat)
  geo.setAttribute('blink', blink)
  const points = new T.Points(
    geo,
    new T.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { dpr: { value: Math.min(devicePixelRatio, 1.65) } },
      vertexShader: `attribute float heat,blink;varying float power;uniform float dpr;
    void main(){
      vec4 pos=modelViewMatrix*vec4(position,1.);
      power=heat*step(.01,-pos.z);
      gl_Position=projectionMatrix*pos;
      gl_PointSize=(2.5+blink*4.5+step(.97,blink)*9.)*dpr;
    }`,
      fragmentShader: `varying float power;
    void main(){
      vec2 p=gl_PointCoord-.5;float d=dot(p,p);
      vec3 ember=vec3(1.,.23,.028)*(exp(-d*28.)+.11*exp(-d*9.));
      gl_FragColor=vec4(ember*power,1.);
    }`,
    }),
  )
  points.visible = false
  points.frustumCulled = false
  points.renderOrder = 75
  room.add(points)

  const pt = V(),
    ink = V(),
    socket = V(-0.98, -0.57, -6.865)
  return (t, display) => {
    points.visible = t < 0.89
    if (!points.visible) return
    display.updateWorldMatrix(true, false)
    const transform = room.matrixWorld.clone().invert().multiply(display.matrixWorld)
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i]
      const form = smooth(0.013, 0.27 + 0.11 * d.lag, t),
        send = smooth(0.389, 0.69 + 0.147 * d.lag, t)
      ink.set(0.363 * d.x, 0.363 * d.y, 0.071).applyMatrix4(transform)
      pt.copy(d.origin).applyMatrix4(transform).lerp(ink, form).lerp(socket, send)
      pt.y += Math.sin(d.phase + t * 12) * 0.019 * (1 - send)
      position.setXYZ(i, pt.x, pt.y, pt.z)
      heat.setX(i, smooth(0.01, 0.26, t) * (1 - smooth(0.725, 0.86, t)) * (0.4 + 0.52 * d.lag))
    }
    position.needsUpdate = heat.needsUpdate = true
  }
}

export function mailFlight(scene, set, local) {
  const { display } = set.identity
  const lens = document.getElementById('lens')
  const detail = new T.Group()
  detail.visible = false
  scene.add(detail)
  let board, db, emit, receipt, prepared
  function init() {
    board = motherboard(detail)
    db = records(detail)
    emit = packet(detail)
    receipt = print(
      display.parent,
      0,
      0.785,
      -0.037,
      1.596,
      0.89,
      (c, w, h) => {
        c.fillStyle = '#08111b'
        c.fillRect(0, 0, w, h)
        c.textAlign = 'center'
        c.fillStyle = '#ff9356'
        c.font = 'bold 40px monospace'
        c.fillText('DEMO   /   0042', w / 2, 146)
        c.strokeStyle = '#ff8244'
        c.lineWidth = 9
        c.lineCap = 'round'
        c.beginPath()
        c.arc(w / 2, 288, 81, 0, Math.PI * 2)
        c.stroke()
        c.beginPath()
        c.moveTo(w / 2 - 36, 287)
        c.lineTo(w / 2 - 8, 314)
        c.lineTo(w / 2 + 44, 255)
        c.stroke()
        c.font = 'bold 102px Space, Arial'
        c.fillStyle = '#f6f6ef'
        c.fillText('Message received.', w / 2, 535, w * 0.89)
        c.font = '48px Space, Arial'
        c.fillStyle = '#a8bbca'
        c.fillText('Thanks for reaching out.', w / 2, 654)
        c.fillText('I’ll get back to you soon.', w / 2, 721)
      },
      1632,
    )
    receipt.rotation.y = Math.PI
    prepared = print(
      display.parent,
      0,
      0.785,
      -0.037,
      1.596,
      0.89,
      (c, w, h) => {
        c.fillStyle = '#08111b'
        c.fillRect(0, 0, w, h)
        c.textAlign = 'center'
        c.fillStyle = '#ff9356'
        c.font = 'bold 49px monospace'
        c.fillText('CONTACT   /   IRBID', w / 2, 224)
        c.font = 'bold 103px Space, Arial'
        c.fillStyle = '#f6f6ef'
        c.fillText('Draft prepared.', w / 2, 468, w * 0.89)
        c.font = '50px Space, Arial'
        c.fillStyle = '#a8bbca'
        c.fillText('Review and send in your email app.', w / 2, 613, w * 0.9)
      },
      1376,
    )
    prepared.rotation.y = Math.PI
  }
  const aim = new T.Quaternion(),
    rotation = new T.Matrix4(),
    up = V(0, 1, 0)
  function hide() {
    detail.visible = false
    if (receipt) receipt.visible = prepared.visible = false
    set.rack.update(-1)
    set.windowView.material.uniforms.dawn.value = 0
    display.visible = true
    lens.style.removeProperty('--flash')
  }
  function animate(camera, t, world, openedMail) {
    if (!board) init()
    const macro = t >= 4.58 && t < 10.37
    const portrait = camera.aspect < 0.94
    world.group.visible = !macro
    detail.visible = macro || t < 0.89
    board.root.visible = macro && t < 7.76
    db.root.visible = macro && !board.root.visible
    const dip = (k, r) => 1 - smooth(0, r, Math.abs(t - k))
    lens.style.setProperty(
      '--flash',
      Math.max(dip(4.58, 0.135), dip(7.76, 0.128), dip(10.37, 0.148)),
    )
    set.chair.visible = t > 0.42 && t < 11.72
    set.rack.update(t)
    set.windowView.material.uniforms.dawn.value = smooth(10.95, 12.2, t)
    display.visible = false
    receipt.visible = t > 11.46 && !openedMail
    prepared.visible = t > 11.46 && openedMail
    set.spill.material.opacity = t > 10 ? 0.49 : 0.26
    set.code.material.color.setScalar(0.34)
    if (macro) {
      scene.fog.near = 5
      scene.fog.far = 49
      if (board.root.visible) board.update(t)
      else db.update(t, portrait)
    }
    const pose = macro ? insideView(t, portrait, camera.aspect) : roomView(t, local, portrait)
    const mix = smooth(0.18, 0.82, t)
    const dx = camera.projectionMatrix.elements[8],
      dy = camera.projectionMatrix.elements[9]
    camera.position.lerp(pose.eye, mix)
    aim.setFromRotationMatrix(rotation.lookAt(pose.eye, pose.target, up))
    camera.quaternion.slerp(aim, mix)
    camera.fov = lerp(camera.fov, pose.fov, mix)
    camera.near = macro ? 0.026 : 0.009
    camera.far = macro ? 125 : 60
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[8] = dx * (1 - mix)
    const shift = portrait ? -0.158 : -0.084
    camera.projectionMatrix.elements[9] = lerp(
      dy,
      lerp(shift, portrait ? -0.016 : -0.062, smooth(11.52, 12.12, t)),
      mix,
    )
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    camera.updateMatrixWorld()
    if (t < 0.89) {
      detail.position.copy(world.local.position)
      detail.quaternion.copy(world.local.quaternion)
      detail.updateMatrixWorld()
    } else {
      detail.position.set(0, 0, 0)
      detail.quaternion.identity()
    }
    emit(t, display)
  }
  return { animate, hide }
}
