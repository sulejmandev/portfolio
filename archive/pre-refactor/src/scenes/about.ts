import { bedroom,roomLens } from '../walk'
import type { Factory, Frame } from '../scene'
import { about } from '../data'
import './about.css'

const clamp = (v:number, min:number, max:number) => Math.max(min, Math.min(v,max))
const room: Factory = host => {
  const screen = document.createElement('div')
  screen.className = 'bio-screen'
  screen.innerHTML = `
    <div class="bio-bar">
      <h2>About me</h2>
      <span aria-hidden="true">${about.map(() => '<i></i>').join('')}</span>
    </div>
    <div id="bio-story" aria-live="polite" aria-atomic="true"><h3></h3><p></p></div>`
  host.root.append(screen)
  const title = screen.querySelector('h3')!
  const body = screen.querySelector('p')!
  const dots = screen.querySelectorAll('i')
  const buttons = about.map((_,i) => {
    const button = document.createElement('button')
    button.className = 'bio-spot'
    button.type = 'button'
    button.setAttribute('aria-controls', 'bio-story')
    button.append(document.createElement('span'))
    button.onclick = () => {
      show(i)
      host.select(i)
    }
    host.root.append(button)
    return button
  })

  function show(i=0) {
    if (!about[i]) i = 0
    title.textContent = about[i][1]
    body.textContent = about[i][2]
    dots.forEach((dot,k) => dot.classList.toggle('lit', k === i))
    buttons.forEach((button,k) => button.setAttribute('aria-pressed', String(k===i)))
  }

  let size = ''
  function draw(frame:Frame) {
    bedroom(frame)
    const {w,h}=frame
    if (size === w+'x'+h) return
    size = w+'x'+h
    const compact=w/h<.98
    const l=roomLens(frame)
    const points=compact?[[224,290],[358,382],[675,416],[279,667]]:[[176,338],[368,381],[685,445],[277,667]]
    buttons.forEach((btn,i)=>{
      const [x,y]=points[i]
      const text=btn.firstElementChild as HTMLElement
      text.textContent=about[i][0]
      const edge=i===2?78:55
      const px=clamp(l.x+x*l.scale,edge,w-edge)
      const py=clamp(l.y+y*l.scale,h<500?68:86,h-(h<460?64:94))
      btn.style.left=px+'px'
      btn.style.top=py+'px'
    })
    host.root.classList.toggle('phone',compact)
  }
  show()
  return {draw,enter:show}
}

export default room
