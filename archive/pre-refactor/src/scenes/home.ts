import type { Factory, Frame } from '../scene'
import './home.css'

// Coordinates in each painting, including the front edge of the roof.
const wide = {
  width: 1672, height: 941, seat: [1110, 793],
  stars: [[167, 90], [249, 25], [875, 44], [944, 70], [1175, 152], [1341, 114], [764, 233], [91, 339], [1037, 266]],
  lamps: [[1525, 102], [1557, 117], [1592, 123], [1626, 114], [1657, 93], [1600, 480]],
  windows: [[302, 822], [408, 704], [566, 792], [688, 854], [844, 894], [923, 840], [1237, 710], [1519, 655]],
}
const tall = {
  width: 898, height: 1751, seat: [435, 1557],
  stars: [[139, 37], [604, 46], [157, 187], [80, 267], [676, 246], [759, 443], [87, 523], [780, 657], [128, 850], [342, 924]],
  lamps: [[707, 1078], [699, 1123], [726, 1127], [753, 1119], [782, 1109], [812, 1090], [840, 1062]],
  windows: [[147, 1474], [146, 1732], [429, 1472], [597, 1481], [638, 1444], [650, 1443]],
}

function nightLights({ g, clock }: Frame, plate: typeof wide) {
  g.fillStyle = '#fffbe9'
  plate.stars.forEach(([x, y], i) => {
    const pulse = (.5 + .5 * Math.sin(clock * (1.4 + i * .075) + i * 4)) ** 4
    g.globalAlpha = .3 + pulse * .7
    g.fillRect(x - 1, y - 1, 2, 2)
    if (pulse > .35) {
      const r = pulse > .8 ? 5 : 3
      g.fillRect(x - r, y - 1, r * 2, 2)
      g.fillRect(x - 1, y - r, 2, r * 2)
    }
  })
  g.fillStyle = '#ffde8e'
  plate.windows.forEach(([x, y], i) => {
    g.globalAlpha = .18 + .17 * Math.sin(clock * .85 + i * 2.8)
    g.fillRect(x - 2, y - 3, 4, 6)
  })
  plate.lamps.forEach(([x, y], i) => {
    g.globalAlpha = .22 + .09 * Math.sin(clock * 2.1 + i * .75)
    const light = g.createRadialGradient(x, y, 2, x, y, 29)
    light.addColorStop(0, '#ffda73')
    light.addColorStop(1, '#ffac4000')
    g.fillStyle = light
    g.fillRect(x - 29, y - 29, 58, 58)
  })
}

function draw(frame: Frame) {
  const { g, art, w, h, portrait } = frame
  const plate = portrait ? tall : wide
  const image = portrait ? art['roof-phone'] : art.roof
  const height = h * (portrait ? .17 : .185)
  // Crop a little extra sky on phones so the shoes clear the chapter controls.
  const clearance = Math.min(76, h * .093) + height * .18
  const wideScreen = w / h > 2
  const scale = Math.max(Math.min(w, 2*h) / plate.width, h / plate.height, portrait ? clearance / (plate.height - plate.seat[1]) : 0)
  const x = (w - plate.width * scale) * (wideScreen ? 1 : portrait ? .5 : .61)
  // Keep the ledge in view when the screen crops the sky on wide displays.
  const y = Math.max(h - plate.height * scale, h * (portrait ? .86 : .84) - plate.seat[1] * scale)
  g.save()
  g.translate(x, y)
  g.scale(scale, scale)
  if (image?.naturalWidth) {
    if (wideScreen) {
      // Keep the moon round and clear of the header on wider monitors.
      // Only the distant hillside under the title needs to extend.
      const extra = x / scale
      g.drawImage(image, 0, 0, 660, plate.height, -extra, 0, 661 + extra, plate.height)
      g.drawImage(image, 660, 0, 1012, plate.height, 660, 0, 1012, plate.height)
    } else g.drawImage(image, 0, 0)
    nightLights(frame, plate)
  }
  g.restore()

  frame.hero(x + plate.seat[0] * scale, y + plate.seat[1] * scale + height * .18, height, { pose: 'sit', face: 'left' })
}

const home: Factory = ({ root, go }) => {
  root.innerHTML = `
    <div class="roof-copy">
      <h1><span>The Life of a</span> <strong>Developer</strong></h1>
      <p>Software Engineer
        <span>
          <svg viewBox="0 0 16 18" aria-hidden="true"><path fill-rule="evenodd" d="M5 1h6v1h2v2h1v6h-1v2h-2v2h-1v1H9v2H7v-2H6v-1H5v-2H3v-2H2V4h1V2h2zm1 4v4h4V5z"/></svg>
          Amman, Jordan
        </span>
      </p>
      <button type="button">Explore my world
        <svg viewBox="0 0 16 14" aria-hidden="true"><path d="M7 0h3v2h2v2h2v2h2v2h-2v2h-2v2h-2v2H7v-2h2v-2h2V8H0V6h11V4H9V2H7z"/></svg>
      </button>
    </div>`
  root.querySelector('button')!.onclick = () => go('about')
  return { draw }
}

export default home
