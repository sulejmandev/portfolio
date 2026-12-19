import type { Factory, Frame } from '../scene'
import './contact.css'

const address = 'hello@sulejman.dev'

function draw({ g, art, w, h, clock }: Frame) {
  const room = art.mailroom
  if (!room?.naturalWidth) return

  // On narrow screens the window sits above the paper. Keep the sill and the
  // entire cat (1188, 367 through 1302, 538) in view, even on short phones.
  const stacked = w <= h
  const sill = h - 84 - Math.min(h - 170, 610, Math.max(300, .54 * h)) - 12
  const scale = stacked ? Math.max(w / 1080, sill / 556) : Math.max(w / 1672, h / 941)
  const x = Math.min(0, Math.max(w - 1672 * scale, w * (stacked ? .55 : .78) - 1246 * scale))
  const y = Math.min(0, stacked ? sill - 538 * scale : h * .48 - 452 * scale)
  g.save()
  g.translate(x, y)
  g.scale(scale, scale)
  g.drawImage(room, 0, 0)

  // Amber lamplight and a few pinpoints of light in the city.
  const glow = g.createRadialGradient(1018, 189, 12, 1018, 189, 151)
  glow.addColorStop(0, '#fff5a6')
  glow.addColorStop(1, '#f8953300')
  g.globalAlpha = .16 + .045 * Math.sin(clock * 2.2) + .025 * Math.sin(clock * 4.7)
  g.fillStyle = glow
  g.fillRect(860, 34, 316, 312)
  g.fillStyle = '#fff2ac'
  for (const [i, [u, v]] of lights.entries()) {
    g.globalAlpha = (.5 + .5 * Math.sin(clock * 1.4 + i * 3.8)) ** 3
    g.fillRect(u, v, 3, 4)
  }
  g.restore()
  if (stacked) {
    g.save()
    const shade = g.createLinearGradient(0, sill, 0, y + 938 * scale)
    shade.addColorStop(0, '#08132500')
    shade.addColorStop(1, '#081325')
    g.fillStyle = shade
    g.fillRect(0, sill, w, h - sill)
    g.restore()
  }
}

const lights = [[1381, 402], [1284, 332], [1342, 476], [1490, 449], [1202, 361], [1569, 407]]

// A little perforated stamp of the same hill as the view out of the window.
const stamp = `<svg class="post-stamp" aria-hidden="true" viewBox="0 0 76 60">
  <path fill="#fff9e9" stroke="#cabca3" stroke-dasharray="2 2" d="M29 1h46v56H29z"/>
  <path fill="#253864" d="M33 5h38v48H33z"/>
  <path fill="#596c9a" d="M33 28h38v24H33z"/>
  <path fill="#ffdf98" d="M59 10h6v2h2v6h-2v2h-6v-2h-2v-6h2zM40 22h15v2H40zm1 3h2v10h-2zm5 0h2v10h-2zm5 0h2v10h-2zM38 35h18v2h5v2H38z"/>
  <path fill="#192a4a" d="M33 38h6v-2h13v2h7v2h5v3h7v10H33z"/>
  <path fill="#ffe1a6" d="M46 42h2v2h-2zm7 2h2v2h-2zm9 3h2v2h-2zM40 47h2v2h-2z"/>
  <g fill="none" stroke="#9d4535" stroke-width="1.4" opacity=".78">
    <circle cx="24" cy="40" r="15"/><circle cx="24" cy="40" r="12"/>
    <path d="M1 37h46M1 41h46M1 45h46"/>
  </g>
</svg>`

const contact: Factory = ({ root }) => {
  root.innerHTML = `
    <form class="postcard" aria-labelledby="post-title">
      <div class="post-heading">
        ${stamp}
        <div class="post-office">Amman Post Office</div>
        <h2 id="post-title">Write to me</h2>
        <div class="recipient">To <span>${address}</span></div>
      </div>
      <label for="note">Your message <span class="post-count">0 / 1200</span></label>
      <textarea id="note" dir="auto" rows="3" placeholder="Hi Sulejman, I’d like to talk about…" maxlength="1200" required></textarea>
      <div class="actions">
        <button class="primary" type="submit">
          <svg aria-hidden="true" viewBox="0 0 24 20"><path fill-rule="evenodd" d="M1 2h22v16H1zM4 4l8 6 8-6zm-1 2v10h18V6l-9 7z"/></svg>
          Open email app
        </button>
        <button class="minor" type="button">Copy email</button>
      </div>
      <div class="post-status" role="status">Review and send the draft in your email app.</div>
      <div class="post-links">
        <a href="https://github.com/sulejmandev" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
        <a href="https://www.linkedin.com/in/sulejmandev/" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
        <a href="Sulejman-CV.pdf" download>Download CV <span aria-hidden="true">↓</span></a>
      </div>
    </form>`

  const form = root.querySelector('form')!
  const note = form.querySelector('textarea')!
  const count = form.querySelector('.post-count')!
  const status = form.querySelector('.post-status')!
  const hint = status.textContent
  const copy = form.querySelector<HTMLButtonElement>('.minor')!

  note.oninput = () => {
    note.setCustomValidity(note.value && !note.value.trim() ? 'Please write a message.' : '')
    count.textContent = `${note.value.length} / ${note.maxLength}`
    status.textContent = hint
  }
  form.onsubmit = event => {
    event.preventDefault()
    const body = encodeURIComponent(note.value.replace(/\n/g, '\r\n'))
    status.textContent = 'If no app opens, copy my email address.'
    window.location.href = `mailto:${address}?subject=Hello%20Sulejman&body=${body}`
  }
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(address)
    } catch {
      // Keep the address visibly selected if the browser also blocks legacy copy.
      const range = document.createRange()
      range.selectNodeContents(form.querySelector('.recipient span')!)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      let copied = false
      try { copied = !!selection && document.execCommand('copy') } catch { /* manual copy */ }
      if (!copied) {
        status.textContent = 'Use Copy on the selected email address.'
        return
      }
      selection?.removeAllRanges()
    }
    status.textContent = 'Email address copied.'
  }
  return { draw }
}

export default contact
