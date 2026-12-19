import type { Factory, Frame } from '../scene'
import { projects } from '../data'
import './projects.css'

// Sign centres in the original 1672 × 941 painting. The final shop occupies
// the unmarked rooftop in the foreground, just below the water station.
const signs = [
  [461, 191], [868, 137], [796, 375], [430, 405],
  [1196, 324], [615, 616], [1072, 577], [895, 828],
]

function interior(i: number) {
  const p = projects[i]
  const body = document.createElement('div')
  const picture = document.createElement('div')
  picture.className = 'district-room'
  picture.setAttribute('role', 'img')
  picture.setAttribute('aria-label', i === 4 ? 'An open-air concert in Amman' : p.kind)
  if (i === 4) {
    picture.classList.add('district-theater')
  } else {
    picture.style.backgroundImage = i < 4 ? 'url(/assets/insideA.webp)' : 'url(/assets/insideB.webp)'
    picture.style.backgroundPosition = (i % 2 ? '100%' : '0') + (i % 4 >= 2 ? ' 100%' : ' 0')
  }
  const type = document.createElement('h3')
  type.textContent = p.type
  const description = document.createElement('p')
  description.textContent = p.detail
  const example = document.createElement('details')
  const action = document.createElement('summary')
  action.textContent = p.action
  const explanation = document.createElement('p')
  explanation.textContent = p.example
  example.append(action, explanation)
  body.append(picture, type, description, example)
  return body
}

function gamepad(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(signs[7][0], signs[7][1])
  g.transform(1, -.08, 0, 1, 0, 0)
  g.fillStyle = '#070e20'
  g.fillRect(-56, -35, 112, 70)
  g.fillStyle = '#25293b'
  g.fillRect(-53, -32, 106, 63)
  g.fillStyle = '#cfff82'
  g.shadowColor = '#bcff67'
  g.shadowBlur = 8
  g.fillRect(-29, -13, 58, 23)
  for (const side of [-1, 1]) {
    g.fillRect(side * 23 - 9, -17, 18, 34)
    g.fillRect(side * 32 - 5, -8, 10, 27)
  }
  g.shadowBlur = 0
  g.fillStyle = '#25293b'
  g.fillRect(-26, -4, 14, 5)
  g.fillRect(-21, -9, 5, 15)
  g.fillRect(13, -1, 6, 6)
  g.fillRect(22, -8, 6, 6)
  g.restore()
}

function lights({ g, clock }: Frame, active: number) {
  g.save()
  g.globalCompositeOperation = 'lighter'
  signs.forEach(([x, y], i) => {
    const halo = g.createRadialGradient(x, y, 4, x, y, i === active ? 142 : 62)
    const color = [1, 3, 6].includes(i) ? '#8fdcff' : '#cfff82'
    halo.addColorStop(0, color)
    halo.addColorStop(1, color + '00')
    g.globalAlpha = i === active ? .48 : .09 + .045 * Math.cos(clock * 2 + i * 4)
    g.fillStyle = halo
    g.fillRect(x - 142, y - 142, 284, 284)
  })
  // Headlights rounding the bend outside the market.
  for (const offset of [0, .54]) {
    const t = (clock * .064 + offset) % 1
    const x = 594 + 266 * t
    const y = 515 + 47 * Math.sin(t * 2.7) + 26 * t
    g.globalAlpha = Math.sin(t * Math.PI)
    g.fillStyle = '#ffe9ab'
    g.shadowBlur = 7
    g.shadowColor = '#ffbd57'
    g.fillRect(x, y, 4, 3)
    g.fillRect(x, y + 9, 4, 3)
  }
  g.restore()
}

const district: Factory = host => {
  const title = document.createElement('div')
  title.className = 'district-title'
  title.innerHTML = '<h2>Project District</h2><p>Pick a building to step inside.</p>'
  const map = document.createElement('div')
  map.className = 'district-map'
  host.root.append(title, map)

  let active = -1
  function highlight(index: number) {
    active = index
    host.invalidate()
  }
  function open(i: number) {
    const project = projects[i]
    if (!project) return
    host.select(i)
    host.detail({ kicker: project.kind, title: project.name, body: interior(i) })
  }
  projects.forEach(({ name }, i) => {
    const [x, y] = signs[i]
    const pin = document.createElement('button')
    pin.type = 'button'
    pin.style.left = x / 1672 * 100 + '%'
    pin.style.top = (y - 36) / 941 * 100 + '%'
    pin.setAttribute('aria-haspopup', 'dialog')
    const label = document.createElement('span')
    label.textContent = name
    pin.append(label)
    pin.onclick = () => open(i)
    pin.onpointerenter = pin.onfocus = () => highlight(i)
    pin.onpointerleave = pin.onblur = () => highlight(-1)
    map.append(pin)
  })

  let lastWidth = 0, lastHeight = 0
  return {
    enter(i) {
      highlight(-1)
      if (i !== undefined) open(i)
    },
    draw(frame) {
      const { g, w, h, art } = frame
      const short = h < 500
      const aside = (short && w > h * 1.3) || w > h * 2.05
      const top = w < 700 || short ? 74 : 88
      const header = aside ? 0 : short ? 36 : Math.min(124, Math.max(80, h * .116))
      const area = h - top - header - 76
      const margin = short ? 35 : 51
      const mapSpace = aside ? w * .72 : w
      const height = Math.min(mapSpace * .97, Math.max(137, (area - margin) / .78))
      const width = Math.min(mapSpace * 1.31, Math.max(mapSpace, height * 1.78), height * 2.08)
      const slack = Math.max(0, area - height * .78 - margin)
      const x = (mapSpace - width) * .49 + w - mapSpace
      const y = top + header + slack * .56 + margin - height * .107
      if (lastWidth !== w || lastHeight !== h) {
        lastWidth = w
        lastHeight = h
        title.classList.toggle('district-aside', aside)
        title.style.top = (aside ? h / 2 : top + slack * .28) + 'px'
        Object.assign(map.style, { left: x+'px', top: y+'px', width: width+'px', height: height+'px' })
      }
      g.save()
      g.fillStyle = '#081325'
      g.fillRect(0, 0, w, h)
      if (w < h && y > 120) {
        // Carry the distant hills above the aerial map on tall screens.
        const hillScale = Math.max(w / 832, y / 464)
        g.save()
        g.globalAlpha = .74
        g.drawImage(art.views, 2, 473, 832, 464, (w-832*hillScale)/2, 0, 832*hillScale, 464*hillScale)
        const fog = g.createLinearGradient(0,0,0,y)
        fog.addColorStop(0, '#08132592')
        fog.addColorStop(.56, '#08132568')
        fog.addColorStop(1, '#081325')
        g.globalAlpha = 1
        g.fillStyle = fog
        g.fillRect(0,0,w,y+2)
        g.restore()
      }
      g.translate(x, y)
      g.scale(width / 1672, height / 941)
      if (art.atlas?.naturalWidth) g.drawImage(art.atlas, 0, 0, 1672, 941)
      gamepad(g)
      lights(frame, active)
      const shade = g.createLinearGradient(0, 0, 0, 941)
      shade.addColorStop(0, '#081325')
      shade.addColorStop(.16, '#08132518')
      shade.addColorStop(.75, '#08132500')
      shade.addColorStop(.9, '#08132544')
      shade.addColorStop(1, '#081325')
      g.fillStyle = shade
      g.fillRect(0, 0, 1672, 941)
      if (x > 0) {
        const sides = g.createLinearGradient(0, 0, 1672, 0)
        sides.addColorStop(0, '#081325')
        sides.addColorStop(.15, '#08132500')
        sides.addColorStop(.85, '#08132500')
        sides.addColorStop(1, '#081325')
        g.fillStyle = sides
        g.fillRect(0, 0, 1672, 941)
      }
      g.restore()
      if (height > 380) frame.hero(x + width * .424, y + height * .837, height * .043, { face: 'left' })
    }
  }
}
export default district
