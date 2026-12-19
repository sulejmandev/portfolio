import * as T from 'three'
import { identityScreen } from './identity.js'
import { rackHardware } from './rack.js'

const TAU = Math.PI * 2
let start = 12807
function dice() {
  start = Math.imul(16807, start) >>> 0
  return start / 4294967296
}

function drawnTexture(draw, w = 1024, h = 600) {
  const surface = document.createElement('canvas')
  surface.width = w
  surface.height = h
  draw(surface.getContext('2d'), w, h)
  const tx = new T.CanvasTexture(surface)
  tx.colorSpace = T.SRGBColorSpace
  tx.anisotropy = 4
  return tx
}
function codePanel() {
  return drawnTexture((c, w, h) => {
    c.fillStyle = '#06090d'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#111923'
    c.fillRect(0, 0, w, 50)
    c.font = '18px monospace'
    c.fillStyle = '#b1c0cf'
    c.fillText('sulejman.dev  /  identity.ts', 26, 32)
    c.fillStyle = '#ff753a'
    c.fillRect(25, 48, 314, 2)
    for (let i = 0; i < 23; i++) {
      c.fillStyle = '#73869a'
      c.font = '14px monospace'
      c.fillText(String(i + 1).padStart(2, '0'), 22, 85 + i * 22)
      let x = 84 + Math.floor(3.5 + 3.5 * Math.cos(i * 0.68 + 2.9)) * 22
      for (let j = 0; j < 2 + ((i * 17) % 7); j++) {
        const size = [72, 39, 118, 57][(i + j * 3) % 4]
        c.fillStyle = ['#677981', '#da6734', '#bfcfd1', '#607886', '#a7bfcf'][(i + j * 4) % 5]
        c.fillRect(x, 76 + i * 22, size, 7)
        x += size + 13
      }
    }
  })
}

// Capture the same city from the side of the building once. The angled
// window and its mullions are actual geometry, so they retain parallax.
function skyline(renderer, city) {
  const view = new T.PerspectiveCamera(21, 3.2, 156, 3600)
  const base = city.local.localToWorld(new T.Vector3(0, 0, -5.3))
  view.position.copy(base)
  view.lookAt(city.local.localToWorld(new T.Vector3(-6.4, -0.59, -7.05)))
  const target = new T.WebGLRenderTarget(2048, 640, {
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true,
  })
  const previous = renderer.getRenderTarget(),
    assembly = city.assembly.value
  city.local.visible = false
  city.assembly.value = 1
  renderer.setRenderTarget(target)
  renderer.render(city.group, view)
  renderer.setRenderTarget(previous)
  city.local.visible = true
  city.assembly.value = assembly
  return new T.ShaderMaterial({
    uniforms: { city: { value: target.texture }, dawn: { value: 0 } },
    vertexShader: `varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `varying vec2 st;uniform sampler2D city;uniform float dawn;
      void main(){
        vec3 c=texture2D(city,st).rgb;
        float horizon=exp(-abs(st.y-.83)*10.);
        float rim=pow(abs(st.x-.5)*2.,4.);
        float glare=smoothstep(.91,1.,cos((st.x+.07*st.y)*38.));
        c*=vec3(1.,1.12,1.23)*(1.03-.24*rim);
        c+=vec3(.035,.061,.082)*(.32+glare*.27+horizon);
        float sky=smoothstep(.31,.79,st.y);
        float sunrise=exp(-3.8*abs(st.y-.646)-1.33*abs(st.x-.46));
        c+=dawn*(sky*vec3(.25,.175,.176)+sunrise*vec3(.69,.245,.072));
        gl_FragColor=vec4(c,1.);
      }`,
  })
}

// Window and desk share the tower's local coordinate system (metres).
export function studio(city, renderer) {
  start = 12807
  const root = city.local
  const shell = new T.Group(),
    room = new T.Group()
  root.add(shell, room)
  const palettes = new Map(),
    edges = new Map()
  const cube = new T.BoxGeometry(1, 1, 1),
    edgeCube = new T.EdgesGeometry(cube)
  const burnt = 0xff6d29,
    slate = 0x516170,
    cold = 0x9ba5ad,
    night = 0x0b1017
  function box(parent, x, y, z, w, h, d, tone = night, line = slate) {
    if (!palettes.has(tone))
      palettes.set(
        tone,
        new T.MeshBasicMaterial({
          color: tone,
          polygonOffset: true,
          polygonOffsetFactor: 1,
          polygonOffsetUnits: 1,
        }),
      )
    const mesh = new T.Mesh(cube, palettes.get(tone))
    mesh.scale.set(w, h, d)
    mesh.position.set(x, y, z)
    if (line) {
      if (!edges.has(line)) edges.set(line, new T.LineBasicMaterial({ color: line }))
      mesh.add(new T.LineSegments(edgeCube, edges.get(line)))
    }
    parent.add(mesh)
    return mesh
  }
  function bar(parent, a, b, r, c) {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b)
    const shape = box(
      parent,
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      r,
      r,
      A.distanceTo(B),
      c,
      0,
    )
    shape.lookAt(parent.localToWorld(B))
    return shape
  }
  // The scan selects a single opening among recurring facade modules.
  const windowFrame = new T.Group()
  root.add(windowFrame)
  const wallZ = -0.06
  // Align the facade with the 29.55 m front edge of the studio.
  box(shell, 0, 7.62, wallZ, 29.55, 11.76, 0.08, 0x10151b, 0)
  box(shell, 0, -19.32, wallZ, 29.55, 35.18, 0.08, 0x0e1217, 0)
  for (const side of [-1, 1]) box(shell, side * 8.84, 0, wallZ, 11.84, 3.54, 0.08, 0x0e141a, 0)
  for (let i = -15; i <= 15; i += 3) {
    if (i !== 0) box(shell, i, 0, 0.03, 0.095, 3.55, 0.115, 0x1b2732, slate)
    box(shell, i, 7.62, 0.03, 0.095, 11.76, 0.115, 0x17212a, slate)
    box(shell, i, -19.32, 0.03, 0.095, 35.18, 0.115, 0x192632, slate)
  }
  for (let row = -7; row <= 3; row++) {
    const y = row * 3.86
    if (row !== 0)
      for (let i = -5; i < 5; i++) {
        const val = Math.sin((row + 37) * (i + 6) * 29.729) * 0.93
        if (val > 0.23) {
          const col = val > 0.86 ? 0x995930 : val > 0.7 ? 0x536271 : 0x243446
          box(shell, i * 3 + 1.5, y, 0.002, 2.8, 2.78, 0.01, col, 0)
          for (let j = 0; j < 6; j++)
            box(shell, i * 3 + 1.5, y + 1.15 - 0.24 * j, 0.01, 2.8, 0.05, 0.01, 0x192129, 0)
        }
      }
    box(shell, 0, y + 1.8, 0.12, 29.58, 0.23, 0.28, 0x222b33, 0x6a7886)
  }
  for (const s of [-1, 1]) {
    box(windowFrame, s * 2.95, 0, 0.1, 0.065, 3.59, 0.17, burnt, 0xff8a4a)
    box(windowFrame, 0, s * 1.718, 0.1, 5.91, 0.056, 0.17, burnt, 0xff995c)
  }
  const glow = drawnTexture(
    (c) => {
      const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64)
      grad.addColorStop(0, 'rgba(255,222,141,1)')
      grad.addColorStop(0.15, 'rgba(255,105,38,.91)')
      grad.addColorStop(0.44, 'rgba(255,97,19,.27)')
      grad.addColorStop(1, 'rgba(255,84,46,0)')
      c.fillStyle = grad
      c.fillRect(0, 0, 128, 128)
    },
    128,
    128,
  )
  const beacon = new T.Sprite(
    new T.SpriteMaterial({
      map: glow,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  )
  beacon.position.set(0, 0, 0.58)
  root.add(beacon)
  // A graphite drafting grid and the structural members of the room.
  box(room, 0, -2.26, -5.3, 13, 0.08, 10.5, 0x080b10, 0x283139)
  box(room, 0, 2.37, -5.3, 13, 0.06, 10.5, 0x080c12, 0x263240)
  box(room, 0, 0.02, -10.57, 13, 4.72, 0.07, 0x0b0f14, 0x3f4b5a)
  for (const s of [-1, 1]) {
    box(room, 6.5 * s, 0.04, -5.26, 0.08, 4.67, 10.5, 0x090e14, slate)
    for (let k = -5; k < 6; k++)
      box(room, 6.42 * s, 0.01, -5.2 + k, 0.06, 4.7, 0.04, 0x152231, 0x324254)
  }
  const windowView = new T.Mesh(new T.PlaneGeometry(10.35, 3.24), skyline(renderer, city))
  windowView.rotation.y = Math.PI / 2
  windowView.position.set(-6.455, 0.46, -5.28)
  room.add(windowView)
  for (const y of [-1.16, 2.08]) box(room, -6.38, y, -5.28, 0.19, 0.044, 10.36, 0x171f29, 0x344452)
  for (let i = -6; i <= 6; i++) {
    box(room, i, -2.2, -5.28, 0.012, 0.008, 10.5, 0x2e3c4a, 0)
    box(room, i, 0.05, -10.51, 0.007, 4.6, 0.02, 0x39434f, 0)
  }
  for (let i = 0; i <= 10; i++) {
    box(room, 0, -2.2, -i, 13, 0.008, 0.011, 0x2d3947, 0)
    if (i % 2 === 1) box(room, 0, 2.29, -i, 13, 0.055, 0.09, 0x1a2229, 0x465461)
  }
  for (const x of [-3.8, 0, 3.8]) {
    box(room, x, 2.21, -5.2, 0.12, 0.06, 5.5, 0xb6c6d1, cold)
    for (const z of [-3, -7]) box(room, x, 2.27, z, 0.025, 0.12, 0.025, slate, 0)
  }
  const table = new T.Group()
  table.position.set(0, -1.27, -4.32)
  room.add(table)
  box(table, 0, 0, 0, 4.5, 0.077, 1.54, 0x141b22, cold)
  box(table, 0, -0.035, 0.77, 4.42, 0.019, 0.008, burnt, 0)
  for (const x of [-2.04, 2.04]) {
    box(table, x, -0.49, 0, 0.092, 0.88, 0.29)
    box(table, x, -0.885, 0, 0.18, 0.075, 1.43)
    box(table, x, -0.15, 0, 0.145, 0.22, 0.32)
  }
  const identity = identityScreen()
  const code = new T.Mesh(
    new T.PlaneGeometry(1.596, 0.89),
    new T.MeshBasicMaterial({ map: codePanel() }),
  )
  for (let n = 0; n < 2; n++) {
    const panel = new T.Group()
    panel.position.set(n ? 0.87 : -0.84, 0, n ? 0.07 : 0.15)
    // Screen side faces the person seated behind the desk.
    panel.rotation.y = n ? 0.26 : -0.2
    table.add(panel)
    box(panel, 0, 0.069, 0, 0.49, 0.04, 0.3, night, cold)
    box(panel, 0, 0.44, 0.07, 0.08, 0.735, 0.075)
    box(panel, 0, 0.785, 0, 1.65, 0.94, 0.062, 0x090e14, 0xbcc9d4)
    box(panel, 0, 0.8, 0.043, 0.46, 0.32, 0.035, 0x151e29, slate)
    for (let j = 0; j < 16; j++)
      box(panel, -0.32 + j * 0.042, 0.418, 0.034, 0.016, 0.043, 0.006, 0x415566, 0)
    box(panel, 0, 0.71, 0.068, 0.09, 0.44, 0.043, night, cold)
    box(panel, 0.68, 0.36, 0.035, 0.074, 0.009, 0.016, burnt, 0)
    const screen = n ? code : identity.display
    screen.position.set(0, 0.785, -0.032)
    screen.rotation.y = Math.PI
    panel.add(screen)
  }
  // A compact 60% keyboard. The space, return and shift keys have their
  // own widths and each row is offset relative to the one below.
  const keys = new Map(),
    keyboard = new T.Group()
  table.add(keyboard)
  box(keyboard, 0.07, 0.064, -0.41, 1.13, 0.041, 0.36, night, cold)
  const names = [
    'ControlLeft MetaLeft AltLeft Space AltRight MetaRight ContextMenu ControlRight',
    'ShiftLeft KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight',
    'CapsLock KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Enter',
    'Tab KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash',
    'Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace',
  ].map((row) => row.split(' '))
  const rows = [
    [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
    [2.25, ...Array(10).fill(1), 2.75],
    [1.75, ...Array(11).fill(1), 2.25],
    [1.5, ...Array(12).fill(1), 1.5],
    [...Array(13).fill(1), 2],
  ]
  rows.forEach((row, r) => {
    let x = 0.61
    row.forEach((span, i) => {
      const width = span * 0.072
      const special = (r === 4 && i === 0) || (r === 2 && i === row.length - 1)
      const cap = box(
        keyboard,
        x - width * 0.5,
        0.101 + r * 0.002,
        -0.544 + r * 0.067,
        width - 0.009,
        0.031,
        0.056,
        special ? 0x9b3e17 : r % 2 ? 0x18212a : 0x1c2936,
        special ? burnt : slate,
      )
      cap.rotation.x = 0.06
      keys.set(names[r][i], {
        cap,
        y: cap.position.y,
        normal: cap.material,
        edge: cap.children[0].material,
      })
      x -= width
    })
  })
  // One atlas for the key legends, aligned to the moving keycaps.
  const legends = drawnTexture(
    (c) => {
      c.fillStyle = '#def1ff'
      c.font = 'bold 30px monospace'
      c.textBaseline = 'middle'
      c.textAlign = 'center'
      let i = 0
      const marks = {
        Backspace: '←',
        Space: '',
        Enter: '↵',
        ShiftLeft: '↑',
        ShiftRight: '↑',
        Semicolon: ';',
        BracketLeft: '[',
        BracketRight: ']',
        Quote: "'",
        Comma: ',',
        Period: '.',
        Slash: '/',
        Minus: '-',
        Equal: '=',
        Backslash: '\\',
        Backquote: '`',
        Tab: '⇥',
        CapsLock: '⇪',
      }
      for (const code of keys.keys()) {
        const text = marks[code] ?? (/^(Key|Digit)/.test(code) ? code.at(-1) : '·')
        c.fillText(text, ((i % 16) + 0.5) * 48, (Math.floor(i / 16) + 0.5) * 48)
        i++
      }
    },
    768,
    192,
  )
  const labels = new T.BufferGeometry(),
    corners = [],
    uv = []
  let idx = 0
  for (const entry of keys.values()) {
    const cap = entry.cap
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ]) {
      corners.push(
        cap.position.x - (u - 0.5) * 0.043,
        entry.y + 0.0165 - (v - 0.5) * 0.0026,
        cap.position.z + (v - 0.5) * 0.043,
      )
      uv.push(((idx % 16) + u) / 16, 1 - (Math.floor(idx / 16) + 1 - v) / 4)
    }
    idx++
  }
  labels.setAttribute('position', new T.Float32BufferAttribute(corners, 3))
  labels.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  keyboard.add(
    new T.Mesh(
      labels,
      new T.MeshBasicMaterial({
        map: legends,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    ),
  )
  // Tapered mouse shell, centre seam, wheel and pad.
  const mouse = new T.Group()
  mouse.position.set(-0.85, 0, -0.4)
  mouse.rotation.y = 0.14
  table.add(mouse)
  box(mouse, 0, 0.046, 0, 0.53, 0.01, 0.58, 0x0e151e, 0x34404d)
  const shellPoints = [
    [-0.112, 0.068, 0.039],
    [-0.087, 0.096, 0.062],
    [-0.038, 0.119, 0.07],
    [0.01, 0.117, 0.069],
    [0.094, 0.094, 0.061],
    [0.114, 0.066, 0.055],
  ]
  for (let i = 1; i < shellPoints.length; i++) {
    const [a, y, w] = shellPoints[i - 1],
      [b, Y, W] = shellPoints[i]
    const piece = box(
      mouse,
      0,
      (y + Y) * 0.5 - 0.019,
      (a + b) * 0.5,
      w + W,
      0.036,
      Math.hypot(y - Y, a - b),
      0x19242f,
      0x536272,
    )
    piece.rotation.x = Math.atan2(y - Y, b - a)
  }
  bar(mouse, [0, 0.119, 0.01], [0, 0.095, 0.094], 0.004, cold)
  box(mouse, 0, 0.117, 0.043, 0.014, 0.015, 0.039, burnt, 0)
  // Full-size headphones hanging from the stand beside the code display.
  const phones = new T.Group()
  table.add(phones)
  phones.position.set(1.941, 0.04, -0.22)
  phones.rotation.y = 0.49
  box(phones, 0, 0.018, 0, 0.322, 0.027, 0.232, night, cold)
  box(phones, 0, 0.295, 0.02, 0.029, 0.56, 0.038, 0x101620, slate)
  box(phones, 0, 0.568, 0.015, 0.135, 0.029, 0.106, 0x192634, slate)
  function curve(points, r, col, edge) {
    const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    const body = new T.Mesh(
      new T.TubeGeometry(path, 32, r, 8, false),
      new T.MeshBasicMaterial({ color: col }),
    )
    const line = new T.LineSegments(
      new T.EdgesGeometry(body.geometry, 38),
      new T.LineBasicMaterial({ color: edge }),
    )
    phones.add(body, line)
  }
  for (const z of [-0.029, 0.029]) {
    curve(
      [
        [-0.191, 0.29, z],
        [-0.19, 0.45, z],
        [-0.129, 0.557, z],
        [0, 0.601, z],
        [0.129, 0.557, z],
        [0.19, 0.45, z],
        [0.191, 0.29, z],
      ],
      0.017,
      0x121d29,
      z < 0 ? cold : slate,
    )
  }
  for (const side of [-1, 1]) {
    const cup = new T.Group()
    cup.position.set(side * 0.171, 0.254, 0)
    cup.rotation.z = 0.19 * side
    phones.add(cup)
    for (const [x, r, h, c, e] of [
      [-0.033, 0.114, 0.053, 0x111a24, slate],
      [0.006, 0.11, 0.044, 0x24323f, cold],
      [0.036, 0.085, 0.025, night, burnt],
      [0.052, 0.047, 0.01, 0x111a23, slate],
    ]) {
      const part = new T.Mesh(
        new T.CylinderGeometry(r, r, h, 24),
        new T.MeshBasicMaterial({ color: c }),
      )
      part.position.x = side * x
      part.rotation.z = Math.PI / 2
      part.scale.z = 0.82
      part.add(
        new T.LineSegments(
          new T.EdgesGeometry(part.geometry, 24),
          new T.LineBasicMaterial({ color: e }),
        ),
      )
      cup.add(part)
    }
  }
  for (let k = 0; k < 3; k++)
    box(table, -1.94, 0.074 + 0.065 * k, 0.04, 0.42, 0.066, 0.61, 0x151c26, k === 1 ? burnt : cold)
  // Shelf with books, audio equipment, and architecture drawings on the back wall.
  for (let i = 0; i < 4; i++) {
    box(room, -3.7, -1.52 + i * 0.84, -10.03, 3.57, 0.04, 0.6, 0x0d141e, slate)
    for (let j = 0; j < 12; j++) {
      const h = 0.34 + dice() * 0.33
      box(
        room,
        -5.22 + j * 0.143,
        -1.5 + i * 0.84 + h * 0.5,
        -10.04,
        0.124,
        h,
        0.43,
        0x141d2a,
        j === i * 3 ? 0xc75f28 : 0x39465a,
      )
    }
  }
  for (let i = -1; i <= 1; i++) {
    box(room, 0.22 + i * 1.54, 0.48, -10.4, 1.36, 1.94, 0.035, 0x0c121b, slate)
    for (let j = 0; j < 6; j++)
      box(
        room,
        0.22 + i * 1.54,
        0.42,
        -10.35,
        0.9 - j * 0.084,
        1.12 - j * 0.096,
        0.004,
        0x111721,
        0x2d3a48,
      ).rotation.z = 0.13 * j + i * 0.27
  }
  const chair = new T.Group()
  room.add(chair)
  chair.position.set(0, -2.19, -5.57)
  box(chair, 0, 0.62, 0, 1.16, 0.16, 1.06, night, cold)
  box(chair, 0, 0.37, 0, 0.132, 0.52, 0.132, night, cold)
  box(chair, 0, 1.19, -0.5, 1.19, 1.25, 0.115, night, slate).rotation.x = -0.12
  for (const s of [-1, 1]) {
    box(chair, s * 0.62, 0.945, 0.06, 0.07, 0.5, 0.08)
    box(chair, s * 0.62, 1.19, 0.04, 0.134, 0.053, 0.73, 0x101822, cold)
  }
  for (let k = 0; k < 5; k++) {
    const x = 0.55 * Math.cos((k * TAU) / 5),
      z = 0.55 * Math.sin((k * TAU) / 5)
    bar(chair, [0, 0.15, 0], [x, 0.08, z], 0.05, slate)
    box(chair, x, 0.045, z, 0.092, 0.092, 0.092)
  }
  // A pool of orange light projected onto the work surface below the display.
  const spill = new T.Mesh(
    new T.PlaneGeometry(2.46, 1.48),
    new T.MeshBasicMaterial({
      map: drawnTexture(
        (c) => {
          const g = c.createRadialGradient(128, 135, 0, 128, 135, 116)
          g.addColorStop(0, 'rgba(255,100,37,.72)')
          g.addColorStop(0.45, 'rgba(232,76,27,.35)')
          g.addColorStop(1, 'rgba(240,73,17,0)')
          c.fillStyle = g
          c.fillRect(0, 0, 256, 256)
        },
        256,
        256,
      ),
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  )
  spill.position.set(-0.87, 0.04, 0)
  spill.rotation.x = -Math.PI / 2
  table.add(spill)
  const support = new T.Group()
  support.position.z = -5.57
  room.add(support)
  table.position.z += 5.57
  support.add(table)
  support.rotation.y = -1.96
  const interior = new T.Group()
  for (const child of [...room.children]) interior.add(child)
  room.add(interior)
  // Batch the static linework once per moving assembly. This keeps the
  // hundreds of keys, window mullions and shelves out of the render loop.
  function bake(parent, skip) {
    parent.updateWorldMatrix(true, true)
    const inverse = parent.matrixWorld.clone().invert()
    const vertices = [[], []],
      colors = [[], []],
      retire = []
    const point = new T.Vector3()
    function collect(item) {
      if (item === skip || item === keyboard || (item === mouse && parent !== mouse)) return
      const kind =
        item.isMesh && !item.material.map && item.material.isMeshBasicMaterial
          ? 0
          : item.isLineSegments
            ? 1
            : -1
      if (kind !== -1) {
        const model = inverse.clone().multiply(item.matrixWorld)
        const geo = item.geometry,
          attr = geo.attributes.position
        const length = geo.index ? geo.index.count : attr.count
        for (let k = 0; k < length; k++) {
          const j = geo.index ? geo.index.getX(k) : k
          point.fromBufferAttribute(attr, j).applyMatrix4(model)
          vertices[kind].push(point.x, point.y, point.z)
          const c = item.material.color
          colors[kind].push(c.r, c.g, c.b)
        }
        retire.push(item)
      }
      for (const child of item.children) collect(child)
    }
    collect(parent)
    for (const item of retire) item.removeFromParent()
    for (let k = 0; k < 2; k++) {
      if (!vertices[k].length) continue
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(vertices[k], 3))
      geo.setAttribute('color', new T.Float32BufferAttribute(colors[k], 3))
      parent.add(
        k
          ? new T.LineSegments(geo, new T.LineBasicMaterial({ vertexColors: true }))
          : new T.Mesh(
              geo,
              new T.MeshBasicMaterial({
                vertexColors: true,
                polygonOffset: true,
                polygonOffsetFactor: 1,
                polygonOffsetUnits: 1,
              }),
            ),
      )
    }
  }
  bake(shell)
  bake(windowFrame)
  bake(chair)
  bake(mouse)
  bake(interior, chair)
  const rack = rackHardware(room)
  return {
    chair,
    rack,
    room,
    shell,
    keys,
    keyboard,
    mouse,
    windowView,
    beacon,
    windowFrame,
    identity,
    code,
    spill,
    support,
  }
}
