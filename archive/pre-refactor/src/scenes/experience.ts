import type { Factory, Frame } from '../scene'
import { stations } from '../data'
import './experience.css'

import { paintBase,lens,finish,threshold,drawRoad } from '../walk'
import { traveler,tabby,ease,piece,mix } from '../walker'

// The window nearest the passenger and its three smaller neighbors all
// belong to one wall. Leave a few pixels of the original bevel on each side.
const windows=new Path2D([
  'M485 478Q485 462 499 460L587 441Q599 438 599 450L599 542L581 542 566 540 545 541 530 543 500 543 485 545Z',
  'M662 448Q662 437 677 433L779 412Q792 409 792 425L792 529 664 529Z',
  'M864 415Q864 396 882 393L1034 363Q1058 359 1058 380V505L1012 509 994 514 977 507 865 505Z',
  'M1173 365Q1173 340 1196 334L1570 255Q1597 250 1597 280V574Q1596 597 1571 599L1194 590Q1173 590 1173 569Z'
].join(' '))
const views: [string, number, number, number, number][] = [
  ['rail',96,106,1294,396],
  ['hills',0,2,1254,309],['views',838,2,832,465],
  ['hills',0,630,1254,307],['views',838,473,832,466]
]
function outside({g,art}:Frame,position:number){
  if(position===0)return
  g.save()
  g.clip(windows)
  const a=Math.floor(position)
  const passage=Math.sin((position-a)*Math.PI)
  for(let i=a;i<=Math.ceil(position);i++){
    const [key,x,y,w,h]=views[i]
    const dx=(i-position)*1140
    // Fade in the separate landscape without moving the window frames.
    g.globalAlpha=Math.min(1,position*9)
    const full=key!=='views'
    if(full)g.drawImage(art[key],x,y,w,h,470+dx,240,1141,371)
    else{
      // Keep the flag in the large pane even on narrow screens. The far
      // windows look through to the hillside on the other side of the pole.
      g.drawImage(art[key],x+320,y+60,505,274,470+dx,240,657,371)
      const cut=i===4?0:279
      g.drawImage(art[key],x+cut,y,486,370,1126+dx,240,485,371)
    }
    if(position!==i&&i>a){
      g.fillStyle='#0a1531';g.fillRect(455+dx,240,31,370)
      g.fillStyle='#405c84';g.fillRect(460+dx,240,4,370)
    }
  }
  if(passage>0){
    g.globalAlpha=passage*.91
    for(let i=0;i<3;i++){
      const x=470+((i+1-(position%1))*380)
      g.fillStyle='#06142b';g.fillRect(x,240,13,370)
      g.fillStyle='#587693';g.fillRect(x+2,240,3,370)
    }
  }
  const tint=g.createLinearGradient(0,246,0,608)
  tint.addColorStop(0,'#0715384d');tint.addColorStop(.65,'#3b7dd905');tint.addColorStop(1,'#07153855')
  g.globalAlpha=Math.min(position*2,1)
  g.fillStyle=tint;g.fillRect(460,225,1160,390)
  g.restore()
}
const sitDown='M1038 425H1300V855H1044V757L1050 717L1036 711Z'
function carriage(frame:Frame,position:number){
  const {g,art,w,h,clock,walk}=frame
  const time=walk??17
  const tall=w<=h
  const scale=tall?Math.min(.83,Math.max(.6,1.44*w/h)):1
  const cam=lens(frame,tall?1210:1040,1+.065*(1-ease(time,14.8,16.28)),545,.5,scale)
  cam.y=Math.min(cam.y,Math.max(h-941*cam.scale,h-84-839*cam.scale))
  if(tall)cam.y=h-Math.max(22,75-100*cam.scale)-941*cam.scale
  paintBase(frame,cam,time<16.04?'emptyseat':'seated')
  if(time<16.04){
    const down=ease(time,14.76,15.43)
    if(down<1){
      traveler(frame,1132+34*(1-down),846,422,{sit:down,lean:.48*Math.sin(Math.PI*down),pack:0})
    }else piece(g,art.greeting,sitDown)
    const leap=ease(time,15.36,15.97)
    const catX=mix(868,1004,leap), catY=mix(866,721,leap)-99*Math.sin(Math.PI*leap)
    tabby(frame,catX,catY,110,time*1.2)
  }
  outside(frame,position)
  // Small reflected light on the sill when a station passes.
  const brightness=Math.abs(Math.sin(Math.PI*position))
  g.fillStyle='#adceff'
  g.globalAlpha=.04+.19*brightness+.018*Math.sin(clock*2.3)
  g.fillRect(1308,611,257,3)
  g.globalAlpha=1
  finish(frame,cam)
  if(tall&&cam.y>0){
    g.fillStyle='#091328';g.fillRect(0,cam.y+941*cam.scale-1,w,h)
  }
}
const number = (index: number) => String(index + 1).padStart(2, '0')
const arrow = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M4 1h3v2h2v2h2v2h2v2h-2v2H9v2H7v2H4v-3h2v-2h2V6H6V4H4z"/></svg>'

const experience: Factory = host => {
  const board = document.createElement('div')
  board.className = 'rail-sign'
  board.innerHTML = `
    <div class="rail-info" aria-live="polite" aria-atomic="true">
      <div class="rail-line">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M5 2h14v2h2v14h-3v2h2v2h-4v-2H8v2H4v-2h2v-2H3V4h2zm2 2v1h10V4zm-1 3v5h12V7zm0 7v2h3v-2zm9 0v2h3v-2z"/></svg>
        Experience <span></span>
      </div>
      <h2></h2>
      <p></p>
      <small>Sample employer and role</small>
    </div>
    <div class="rail-stops" role="group" aria-label="Choose a station">
      <button class="rail-prev" aria-label="Previous station" title="Previous station">${arrow}</button>
      ${stations.map((station, i) => `<button class="rail-stop" aria-label="Station ${i+1}, ${station.company}" title="${station.company}">${number(i)}</button>`).join('')}
      <button class="rail-next" aria-label="Next station" title="Next station">${arrow}</button>
    </div>
    <button class="primary" aria-haspopup="dialog">View role details</button>`
  host.root.append(board)
  const stops = board.querySelectorAll<HTMLButtonElement>('.rail-stop')
  const prev = board.querySelector<HTMLButtonElement>('.rail-prev')!
  const next = board.querySelector<HTMLButtonElement>('.rail-next')!
  let current = 0, position = 0, origin = 0
  let start: number | undefined

  function show(index: number, travel: boolean) {
    current = index
    if (!travel) position = current
    origin = position
    start = undefined
    const station = stations[current]
    board.querySelector('span')!.textContent = `Stop ${number(current)} / ${number(stations.length-1)}`
    board.querySelector('h2')!.textContent = station.company
    board.querySelector('p')!.textContent = station.role
    board.querySelector('small')!.hidden = !station.sample
    board.style.setProperty('--traveled', `${100 * current / (stations.length - 1)}%`)
    stops.forEach((button,i) => button.setAttribute('aria-current', i === current ? 'step' : 'false'))
    prev.disabled = current === 0
    next.disabled = current === stations.length - 1
    if (travel) host.select(current)
    host.invalidate()
  }

  prev.onclick = () => show(current - 1, true)
  next.onclick = () => show(current + 1, true)
  stops.forEach((stop, i) => stop.onclick = () => show(i, true))
  board.querySelector('button.primary')!.addEventListener('click', () => {
    const station = stations[current]
    const body = document.createElement('div')
    const area = document.createElement('h3')
    area.textContent = station.area
    const summary = document.createElement('p')
    summary.textContent = station.summary
    body.append(area, summary)
    host.detail({
      kicker: [station.company, station.period, station.sample && 'Sample employer and role'].filter(Boolean).join(' · '),
      title: station.role, body
    })
  })

  show(0, false)
  return {
    enter(index = 0) { show(stations[index] ? index : 0, false) },
    draw(frame) {
      if (position !== current) {
        start ??= frame.clock
        const duration = .68 + Math.abs(current - origin) * .15
        const t = frame.reduced ? 1 : Math.min(1, (frame.clock - start) / duration)
        position = t === 1 ? current : origin + (current - origin) * t * t * (3 - 2 * t)
      }
      if(frame.walk!==undefined&&frame.walk<15.11){
        const t=frame.walk
        threshold(frame,ease(t,14.66,15.1),()=>drawRoad(frame,t),()=>carriage(frame,position),'#456493',true)
      }else carriage(frame,position)
    }
  }
}

export default experience
