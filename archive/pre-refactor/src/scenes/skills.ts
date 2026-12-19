import type {Factory, Frame} from '../scene'
import {projects, skills} from '../data'
import './skills.css'

// Screen centers in the original 1672 × 941 painting, in profile order.
const devices = [
  [408,414], [747,426], [1057,412], [1431,433],
  [382,600], [716,592], [1082,589], [1396,589]
]
const shortNames = ['Design','Identity','Apps','APIs','Data','Infra','Reliability','Automation']
const title = 'Engineering Workshop'

const workshop: Factory = host => {
  const heading = document.createElement('div')
  heading.className = 'workshop-heading'
  heading.innerHTML = `<h2>${title}</h2><p>Choose a device to see how I use it.</p>`
  host.root.append(heading)

  function inspect(index: number) {
    const [,name,tech,description,target,example] = skills[index]
    const [x,y] = devices[index]
    const body = document.createElement('div')
    const photo = document.createElement('div')
    photo.className = 'workshop-photo'
    photo.style.backgroundPosition = `${100*(x-135)/(1672-270)}% ${100*(y-75)/(941-150)}%`
    body.append(photo)
    for (const [tag,text] of [['h3','What I build'],['p',description],['h3','Technologies'],['p',tech],['h3','Applied in']]) {
      const part = document.createElement(tag)
      part.textContent = text
      body.append(part)
    }
    host.select(index)
    host.detail({
      kicker:title, title:name, body,
      action: {
        label:target === null ? example! : projects[target].name,
        run:() => {
          if (target !== null) host.go('projects', target)
          else if (index === 5) host.go('experience', 4)
          else host.terminal()
        }
      }
    })
  }

  const buttons = skills.map(([label,name], i) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'workshop-device'
    button.setAttribute('aria-haspopup','dialog')
    button.setAttribute('aria-label', name)
    button.innerHTML = `<span>${label}</span>`
    button.onclick = () => inspect(i)
    host.root.append(button)
    return button
  })

  let size = ''
  function draw({g,w,h,art,hero,clock}:Frame) {
    // In portrait the left two columns sit above the right two, joined at a
    // shelf edge. Keep the same scale on both axes and for the hit targets.
    const stacked = w < h*.92
    const top = w < 760 || h < 510 ? 72 : 86
    const headroom = top + (h < 510 ? 48 : Math.min(w*.08,h*.08) + 50)
    const foot = h - Math.max(80,h*.103)
    const actor = h*(h < 410 ? .12 : .14)
    const limit = foot - actor - (h < 410 ? 10 : Math.max(19,h*.025))
    const shelves = stacked ? 672 : 336
    const s = Math.min(w/(stacked ? 716 : 1480), Math.max(91, limit-headroom)/shelves)
    const left = Math.round((w - (stacked ? 716 : 1432)*s)/2)
    const start = Math.round(Math.max(top+36,Math.min(limit-shelves*s, h*.523-shelves*s/2)))
    const end = start + shelves*s
    const image = art.workshop
    g.save()
    g.fillStyle = '#081325'
    g.fillRect(0,0,w,h)
    if (image?.naturalWidth) {
      const floor = end + 97*s
      const right = left + (stacked ? 716 : 1432)*s
      // Extend the room with its doorway and shelving when height limits
      // the size of the workbench, especially on tablets.
      if (left > 0) {
        const side = Math.max(s, (floor-start+342*s)/775, left/80)
        g.drawImage(image,0,0,160,775,left-160*side,floor-775*side,160*side+1,775*side)
        g.drawImage(image,1592,0,80,775,right-1,floor-775*side,80*side+1,775*side)
      }
      if (stacked) {
        g.drawImage(image,160,0,716,678,left,start-342*s,716*s,678*s)
        g.drawImage(image,876,342,716,433,left,start+336*s,716*s,433*s)
      } else {
        g.drawImage(image,160,0,1432,775,left,start-342*s,1432*s,775*s)
      }
      // Continue the floor below the cabinets on taller displays.
      const scale = Math.max(s,w/1672,(h-floor)/166)
      g.drawImage(image,0,775,1672,166,(w-1672*scale)/2,floor-1,1672*scale,166*scale)
    }

    const shade = g.createLinearGradient(0,Math.max(0,start-342*s),0,start)
    shade.addColorStop(0,'#081325')
    shade.addColorStop(.58,'#081325b8')
    shade.addColorStop(1,'#08132500')
    g.fillStyle = shade
    g.fillRect(0,0,w,start)
    const floorShade = g.createLinearGradient(0,end,0,h)
    floorShade.addColorStop(0,'#08132500')
    floorShade.addColorStop(1,'#081325ed')
    g.fillStyle = floorShade
    g.fillRect(0,end,w,h-end)
    const rim = g.createLinearGradient(0,0,w,0)
    const inset = Math.min(.45, left/w+.06)
    rim.addColorStop(0,'#081325bb')
    rim.addColorStop(inset,'#08132500')
    rim.addColorStop(1-inset,'#08132500')
    rim.addColorStop(1,'#081325bb')
    g.fillStyle = rim
    g.fillRect(0,0,w,h)

    const resized = size !== `${w}/${h}`
    if (resized) {
      size = `${w}/${h}`
      heading.style.top = `${top+Math.max(15,(start-top)*.46)}px`
      host.root.style.setProperty('--bench-scale',String(s))
    }
    devices.forEach(([u,v],i) => {
      const lower = stacked && u > 876
      const x = left + (u-(lower ? 876 : 160))*s
      const y = start + (v-342+(lower ? 336 : 0))*s
      const edge = start + ((v<510 ? 161 : 327)+(lower ? 336 : 0))*s
      if (resized) {
        const button = buttons[i]
        button.style.left = `${x}px`
        button.style.top = `${edge}px`
        button.firstElementChild!.textContent = s < .49 ? shortNames[i] : skills[i][0]
      }
      const glow = g.createRadialGradient(x,y,0,x,y,112*s)
      glow.addColorStop(0,i===0 || i===2 ? '#77ceff' : '#cfff82')
      glow.addColorStop(1,'transparent')
      g.globalCompositeOperation = 'lighter'
      g.globalAlpha = .09 + .055*Math.sin(clock*2+i*2)
      g.fillStyle = glow
      g.fillRect(x-112*s,y-112*s,224*s,224*s)
    })
    g.restore()
    hero(w*(stacked ? .32 : .22),foot,actor,{face:'right',cat:true})
  }
  return {draw,enter(index) { if (index !== undefined && skills[index]) inspect(index) }}
}

export default workshop
