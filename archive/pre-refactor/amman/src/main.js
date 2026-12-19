import * as T from 'three'
import {gsap} from 'gsap'
import {city,geography,smooth} from './city.js'
import {anatomy} from './brain.js'
import {studio} from './office.js'
import {jobs,MAP,GLASS,towns,DEPART,ARRIVE,LAST,crossingAt,places,district} from './experience.js'
import {buildSkills,skills,selection,SKILLS,levels,AI,END,stops,routes,PROJECTS,DISSOLVE,CITY_END,LANDING} from './skills.js'
import {contactDesk} from './contact.js'
import {walkThrough,program,travelLabel,travelEase,crossingDuration} from './street-tour.js'

const $=id=>document.getElementById(id)
const frame=$('frame'),lens=$('lens'),canvas=$('world'),menu=$('directory')
const inline=frame.hasAttribute('data-inline'), sample=frame.hasAttribute('data-sample')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const pin=$('pin'), travel=$('travel'),profile=$('profile')
const num=(v,places=0)=>v.toFixed(places)
const bound=n=>Math.max(0,Math.min(1,n))
const limit=n=>Math.max(0,Math.min(END,n))
const timeFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Amman',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'})
function displayTime(){ $('time').textContent=timeFormat.format(new Date()) }
displayTime();setInterval(displayTime,1000)
let ambient,bus,soundOn=false
$('sound').onclick=async()=>{
  if(!ambient){
    ambient=new AudioContext()
    bus=ambient.createGain();bus.gain.value=0;bus.connect(ambient.destination)
    // Slow beating fifths and a filtered air layer, opt-in only.
    for(const [i,hz] of [55,82.4069,110.08,164.81,220,246.94,329.628].entries()){
      const osc=ambient.createOscillator(),amp=ambient.createGain()
      osc.frequency.value=hz
      const mod=ambient.createOscillator(),amount=ambient.createGain()
      amp.gain.value=(i<3?.06:.022)/(1+i*.2)
      mod.frequency.value=.041+i*.015;amount.gain.value=amp.gain.value*.84
      mod.connect(amount).connect(amp.gain);osc.connect(amp).connect(bus)
      mod.start();osc.start()
    }
  }
  await ambient.resume()
  soundOn=!soundOn
  bus.gain.setTargetAtTime(soundOn?.54:0,ambient.currentTime,.21)
  $('sound').setAttribute('aria-pressed',String(soundOn))
  document.querySelector('.sound-label').textContent=soundOn?'Sound on':'Sound off'
}
history.scrollRestoration='manual'
const route=()=>location.hash==='#delivery'?END:location.hash==='#layers'?SKILLS:location.hash==='#the-city'?PROJECTS:stops[routes.indexOf(location.hash.slice(1))]??0
const nearest=t=>stops.reduce((best,x)=>Math.abs(x-t)<Math.abs(best-t)?x:best,0)
function next(t,d){
  if(shortcut&&t>shortcut.start&&t<shortcut.end)return d===1?shortcut.end:shortcut.start
  return d===1?stops.find(x=>x>t+.023)??END:[...stops].reverse().find(x=>x<t-.023)??0
}
const number=i=>String(i+1).padStart(2,'0')
const markers=[],tabs=[]
const map=$('experience-map'),work=$('work')
for(const [i,job] of jobs.entries()){
  const button=document.createElement('button')
  button.className=i?'leg':'marker'
  button.dataset.place=places[i]
  button.setAttribute('aria-label',number(i)+' '+job.place+' '+job.company+(job.sample?' (sample)':''))
  const tag=document.createElement('b')
  tag.textContent=number(i)+'  '+job.place
  button.append(tag)
  $(i?'amman-stops':'markers').append(button)
  markers.push(button)
  const tab=document.createElement('button')
  tab.textContent=number(i)
  tab.setAttribute('aria-label',job.company)
  tab.dataset.place=places[i]
  document.querySelector('.stops').append(tab)
  tabs.push(tab)
}
const townLabels=towns.map(([label])=>{
  const el=document.createElement('span')
  el.textContent=label
  $('towns').append(el)
  return el
})
const expertise=$('expertise')
let discipline=-1,hint=-1
const brainView=$('brain-view')
function pointAt(i){
  hint=i
  for(const list of [$('areas'),$('cortex')]){
    Array.from(list.children).forEach((el,k)=>el.classList.toggle('pointed',k===i))
  }
  invalidate?.()
}
let invalidate
const selectors=skills.map(([route,label],i)=>{
  for(const list of [$('areas'),$('cortex')]){
    const b=document.createElement('button')
    b.dataset.place=levels[i]
    b.title=label
    b.setAttribute('aria-label',label)
    const num=document.createElement('b')
    num.textContent=number(i)
    b.append(num)
    if(list.id==='areas')b.append(label)
    else b.tabIndex=-1
    b.onpointerenter=b.onfocus=()=>pointAt(i)
    b.onpointerleave=b.onblur=()=>pointAt(-1)
    list.append(b)
  }
  const el=document.createElement('button')
  el.textContent=number(i)
  el.title=label
  el.setAttribute('aria-label',label)
  el.dataset.place=levels[i]
  $('level-list').append(el)
  return el
})
function updateSkills(t){
  const {index,copy,overview}=selection(t,shortcut)
  frame.style.setProperty('--cortex',overview)
  if(brainView.inert!==(overview<.68))brainView.inert=overview<.68
  if(hint>=0&&brainView.inert)pointAt(-1)
  frame.style.setProperty('--skills',Math.max(overview,copy))
  frame.style.setProperty('--copy',copy)
  frame.style.setProperty('--three',bound((t-MAP)/(SKILLS-MAP)))
  frame.style.setProperty('--four',bound((t-SKILLS)/(PROJECTS-SKILLS)))
  frame.classList.toggle('engineering',crossingAt(t)>.66&&t<AI+.38)
  frame.classList.toggle('showcase',t>=AI+.38)
  frame.classList.toggle('street-title',Math.abs(t-PROJECTS)<.10)
  frame.classList.toggle('onstreet',t>=DISSOLVE+.20&&t<=CITY_END)
  frame.classList.toggle('closing',t>CITY_END)
  frame.style.setProperty('--five',bound((t-PROJECTS)/(END-PROJECTS)))
  $('autoplay').hidden=reduce.matches||t<PROJECTS-.01||t>=CITY_END-.002
  if(expertise.inert!==(copy<.65))expertise.inert=copy<.65
  if(index===discipline)return
  discipline=index
  const [,short,name,technologies,explanation]=skills[index]
  $('level-name').textContent='Skills'
  $('level-no').textContent=number(index)+' / 08'
  const title=short
  const stop=document.createElement('span')
  stop.className='period';stop.textContent='.'
  $('discipline').replaceChildren(title,stop)
  $('discipline').style.textTransform=short==='APIs'?'none':'uppercase'
  $('discipline').style.setProperty('--letters',title.length)
  $('field').textContent=name
  $('ability').textContent=explanation
  $('stack').replaceChildren(...technologies.split(', ').map(tool=>{
    const el=document.createElement('span');el.textContent=tool;return el
  }))
  selectors.forEach((el,i)=>el.setAttribute('aria-current',String(i===index)))
}
let p=sample?Number(frame.dataset.sample):inline?Number(frame.dataset.start??0):route(),target=p
let shortcut,shown=-1
let tween,drag,ready=false,renderOnce, intro=(p||inline||reduce.matches)?1:0
const extent=()=>Math.max(1,document.documentElement.scrollHeight-innerHeight)
const seek=n=>{
  p=target=limit(n)
  if(!inline)scrollTo(0,Math.round(p/END*extent()))
  renderOnce?.()
}
function cancel(){
  tween?.kill();tween=undefined
  $('autoplay').textContent='▶ Play from here'
  $('cut').style.opacity='0'
}

// Chapter shortcuts never scrub intermediate scenes. Commit the camera,
// native scroll offset and URL together at the darkest point of the dip.
function quick(n){
  cancel()
  if(menu.open)menu.close()
  shortcut=null
  target=p
  intro=1
  if(!ready||reduce.matches||Math.abs(n-p)<.001){seek(n);return}
  const curtain=$('cut')
  tween=gsap.timeline({onComplete:()=>{tween=undefined}})
    .to(curtain,{opacity:.82,duration:.09,ease:'power1.in'})
    .call(()=>seek(n))
    .to(curtain,{opacity:0,duration:.155,ease:'power1.out'})
}
function jump(n){
  cancel()
  if(menu.open)menu.close()
  intro=1
  if(!ready||reduce.matches){shortcut=null;seek(n);return}
  const state={v:p}
  const from=nearest(p),a=Math.min(n,from),b=Math.max(n,from)
  // Map and brain selectors skip intermediate stops, preserving the
  // selected camera arc if the visitor interrupts and reverses it.
  if(a>=SKILLS&&b<=AI&&b-a>.57&&Math.abs(p-from)<.13){
    shortcut={brain:true,a:levels.indexOf(a),b:levels.indexOf(b),start:Math.min(p,n),end:Math.max(p,n),limit:Math.max(p,n)}
  }else if(b<=LAST&&a>=MAP&&places.indexOf(Math.min(b,LAST))-places.indexOf(a)>1&&Math.abs(p-from)<.105){
    shortcut={a:places.indexOf(a),b:places.indexOf(Math.min(b,LAST)),
      start:Math.min(p,n),end:Math.min(Math.max(p,n),LAST),limit:Math.max(p,n)}
  }else if(shortcut&&n>shortcut.start&&n<shortcut.end){
    // A new choice within a skipped interval must resolve to its own building.
    shortcut=null
  }
  const span=Math.abs(n-p)
  const duration=a>=CITY_END?span*5.35:a>=PROJECTS&&b<=CITY_END?crossingDuration(p,n):a>=PROJECTS?span*9.25:shortcut?.brain?(a===SKILLS?3.35:4.15):a>=LAST?Math.min(8.3,span*6.15):shortcut&&a>=MAP?(a<=DEPART&&b>=ARRIVE?9.4:3.5):Math.min(9.4,span*(a>=MAP?7.6:8.8))
  tween=gsap.to(state,{v:n,duration:Math.max(.36,duration),ease:a>=PROJECTS&&b<=CITY_END?travelEase:'none',
    onUpdate:()=>seek(state.v),onComplete:()=>{tween=undefined;seek(n)}})
}
document.querySelectorAll('[data-place]').forEach(a=>a.onclick=e=>{
  e.preventDefault()
  const n=+a.dataset.place
  if(a.matches('a'))quick(n)
  else jump(n)
})
$('autoplay').onclick=()=>{
  if(tween?.data==='street'){
    const paused=!tween.paused()
    tween.paused(paused)
    $('autoplay').textContent=paused?'▶ Resume':'Ⅱ Pause'
    return
  }
  cancel()
  const state={v:p}
  $('autoplay').textContent='Ⅱ Pause'
  tween=gsap.timeline({data:'street',onUpdate:()=>seek(state.v),onComplete(){cancel();seek(CITY_END)}})
  program(tween,state)
}
travel.onclick=()=>{
  const t=reduce.matches?nearest(p):p
  if(t>=END-.035)quick(0)
  else jump(t>.94&&t<1?MAP:next(t,1))
}
$('menu').onclick=()=>{cancel();target=p;menu.showModal()}
$('close').onclick=()=>menu.close()
const projectsToggle=$('projects-toggle')
function toggleProjects(expanded){
  projectsToggle.setAttribute('aria-expanded',String(expanded))
  $('project-list').hidden=!expanded
  menu.classList.toggle('picking',expanded)
  projectsToggle.textContent=expanded?'← All sections':'All 8'
}
projectsToggle.onclick=()=>toggleProjects($('project-list').hidden)
menu.addEventListener('close',()=>toggleProjects(false))
menu.addEventListener('click',e=>{
  const r=menu.getBoundingClientRect()
  if(e.target===menu&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))menu.close()
})
window.addEventListener('hashchange',()=>{if(!inline)quick(route())})
window.addEventListener('keydown',e=>{
  if(frame.classList.contains('flying')||e.ctrlKey||e.altKey||e.metaKey||menu.open||e.target.closest?.('input,textarea,select,form'))return
  if(e.key==='Escape'){cancel();return}
  const d=['ArrowRight','ArrowDown','PageDown','End'].includes(e.key)?1:['ArrowLeft','ArrowUp','PageUp','Home'].includes(e.key)?0:-1
  if(d!==-1){
    e.preventDefault()
    if(e.repeat)return
    if(e.key==='Home'||e.key==='End')quick(e.key==='Home'?0:END)
    else jump(next(reduce.matches?nearest(p):p,d?1:-1))
  }
})
if(!inline){
  scrollTo(0,extent()*p/END)
  window.addEventListener('scroll',()=>{
    if(tween||menu.open)return
    const n=END*bound(scrollY/extent())
    if(Math.abs(n-p)/END*extent()>.75)target=n
  },{passive:true})
}
lens.addEventListener('wheel',e=>{
  if(menu.open||e.ctrlKey||e.target.closest('#compose'))return
  if(frame.classList.contains('flying')&&inline)return
  cancel()
  if(inline){
    if(target<=0&&e.deltaY<0||target>=END&&e.deltaY>0)return
    e.preventDefault()
    target=limit(target+e.deltaY/1900)
  }
},{passive:!inline})
lens.addEventListener('touchstart',e=>{
  drag=null
  if(frame.classList.contains("flying")||menu.open||e.touches.length!==1||e.target.closest('#compose'))return
  cancel()
  drag={y:e.touches[0].clientY,p:target}
},{passive:true})
if(inline)lens.addEventListener('touchmove',e=>{
  if(!drag||e.touches.length!==1)return
  const n=drag.p+(drag.y-e.touches[0].clientY)/820
  if(n>=0&&n<=END||target>0&&target<END){e.preventDefault();target=limit(n)}
},{passive:false})

function updateNavigation(t,{id,mapFade,detail}){
  updateSkills(t)
  if(shortcut&&(t<=shortcut.start||t>=shortcut.limit))shortcut=null
  frame.style.setProperty('--map',mapFade)
  frame.style.setProperty('--detail',detail)
  frame.style.setProperty('--portal',smooth(1,1.16,t)*(1-smooth(1.52,1.74,t)))
  frame.style.setProperty('--one',bound(t))
  frame.style.setProperty('--two',bound((t-1)/(MAP-1)))
  frame.classList.toggle('inside',t>.94&&t<1.56)
  frame.classList.toggle('tour',t>=1.56)
  frame.classList.toggle('end',t>=END-.035)
  if(map.inert!==(mapFade<.68))map.inert=mapFade<.68
  if(work.inert!==(detail<.66))work.inert=detail<.66
  if(id!==shown&&id>=0){
    const job=jobs[id]
    $('count').textContent=number(id)+' / '+number(jobs.length-1)
    $('district').textContent=job.place
    const words=job.company.split(' ')
    if(words.length===1)$('employer').textContent=job.company
    else $('employer').replaceChildren(words.slice(0,-1).join(' '),document.createTextNode(' '),document.createElement('br'),words.at(-1))
    const period=document.createElement('span')
    period.className='period';period.textContent='.'
    $('employer').append(period)
    $('demo').hidden=!job.sample&&!job.landmark
    $('demo').textContent=job.landmark?'Location':'Sample'
    $('position').textContent=[job.role,job.period].filter(Boolean).join(' · ')
    $('summary').textContent=job.summary
    tabs.forEach((el,i)=>el.setAttribute('aria-current',String(i===id)))
    shown=id
  }
  const label=t>=END-.035?'Back to start':t>=LANDING-.09?'Get in touch':t>=PROJECTS-.023?travelLabel(t):t>=AI-.023?'Into the city':
    t>=levels[0]-.023?'Next skill':t>=SKILLS-.023?'First skill':t>=LAST-.023?'Explore skills':
    (t>=DEPART-.023&&t<ARRIVE-.023)?'Fly to Amman':t>=places[0]-.023?'Next stop':t>=MAP-.023?'First stop':
    t>.94?'Explore experience':t>.592?'Take a seat':t>.08?'Continue to studio':'Scroll to explore'
  if(travel.getAttribute('aria-label')!==label){
    $('travelLabel').textContent=label
    travel.setAttribute('aria-label',label)
  }
  if(!inline&&!shortcut){
    const n=nearest(t)
    if(Math.abs(t-n)<.022){
      const hash=n===END&&frame.classList.contains('flying')?'#delivery':'#'+routes[stops.indexOf(n)]
      if(location.hash!==hash){
        try{history.replaceState(null,'',hash)}catch{ /* file viewers may restrict history */ }
      }
    }
  }
}

const V=(...args)=>new T.Vector3(...args)
async function start(){
  const [data,cortex]=await Promise.all([geography(),anatomy()])
  const compact=lens.clientWidth<680||navigator.hardwareConcurrency<=4
  const eastMetres=111320*Math.cos(data.origin[0]*Math.PI/180)
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
  renderer.setClearColor(0x070a0f,1)
  const scene=new T.Scene()
  scene.fog=new T.Fog(0x05070b,3,80)
  const camera=new T.PerspectiveCamera(49,1,.45,5100)
  const world=city(data,compact,jobs)
  const set=studio(world,renderer)
  scene.add(world.group)
  const print=set.identity.uniforms
  const experience=district(scene,camera,world,set.identity)
  const studioTour=buildSkills(camera,data,cortex)
  const street=walkThrough(renderer,studioTour,jump,quick,data,camera)
  world.group.updateMatrixWorld(true)
  // Resizing during the city build must not sample the tower's animated scale.
  const studioBase=world.local.matrixWorld.clone()
  const deskBase=set.support.matrixWorld.clone()
  const local=(...v)=>V(...v).applyMatrix4(studioBase)
  const desk=(...v)=>V(...v).applyMatrix4(deskBase)
  let path,aim,small,vertical,w,h,clock=0,dirty=true

  invalidate=()=>{dirty=true}
  const mail=contactDesk({set,scene,world,camera,desk,local,reduce,invalidate})
  const first=local(0,0,.1)
  function layout(){
    w=lens.clientWidth;h=lens.clientHeight
    if(!w||!h)return
    small=(w<=640&&h>=480)||w/h<.8
    vertical=small||w/h<.97
    if(inline)frame.style.setProperty('--middle',lens.getBoundingClientRect().top+h/2+'px')
    frame.classList.toggle('vertical',vertical)
    frame.classList.toggle('low',h<=440&&w>h)
    frame.classList.toggle('short',h<705)
    camera.aspect=w/h
    renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2740000/(w*h))))
    renderer.setSize(w,h,false)
    print.resolution.value=canvas.height
    const narrow=w/h<1.2
    const ratio=w/h
    const framing=Math.min(1.98,Math.max(1,ratio))
    const focusX=-.84+.372*framing
    const eye=vertical?desk(-.54,-.37,-.32):desk(focusX,-.27,-.10)
    const monitor=vertical?desk(-.84,-.887,1.36):desk(focusX,-.494,1.36)
    path=new T.CatmullRomCurve3([
      vertical?local(257,214,246):local(316,211,271),
      local(269,165,241),local(174,97,188),local(108,57,89),
      local(38,28,64),local(-3,4,44),local(-2,-1.4,17),
      local(.16,-.13,5.7),local(.75,-.12,.22),
      local(1.55,.12,-1.78),desk(1.52,.255,-1.82),
      desk(.52,.34,-1.29),desk(.02,.28,-.72),
      vertical?desk(-.33,-.07,-.35):desk(-.015,-.07,-.29),eye
    ])
    aim=new T.CatmullRomCurve3([
      vertical?local(-61,62,-38):local(narrow?-195:-265,-46,3),
      local(-126,-34,-79),local(-92,-17,-62),local(-37,-7,-21),
      local(0,-4,0),local(0,-1,0),local(0,-.5,0),
      local(.45,-.15,-1),local(-.38,-.63,-5.42),
      desk(0,-.74,.67),desk(.02,-.67,1.01),
      desk(0,-.71,1.09),vertical?desk(-.58,-.66,1.12):desk(-.12,-.66,1.06),
      vertical?desk(-.83,-.813,1.29):desk(-.14,-.614,1.23),monitor
    ])
    if(!inline)scrollTo(0,Math.round(p/END*extent()))
    dirty=true
  }
  layout()
  new ResizeObserver(layout).observe(lens)
  reduce.addEventListener('change',()=>{cancel();intro=1;dirty=true})
  const proj=V(),look=V()
  const overview=$('overview')
  const mapPins=jobs.map((job,i)=>{
    const pin=document.createElement('div')
    pin.className='waypoint'
    const label=document.createElement('span')
    const index=document.createElement('b')
    index.textContent=number(i)
    label.append(index,job.place)
    const leader=document.createElementNS('http://www.w3.org/2000/svg','path')
    overview.querySelector('svg').append(leader)
    overview.append(pin,label)
    return {pin,label,leader}
  })
  function recap(u){
    const alpha=smooth(.337,.37,u)*(1-smooth(.515,.586,u))
    overview.style.opacity=alpha
    if(!alpha)return
    const pinSize=Math.max(6,Math.min(10,w*.019,h*.017)),lineHeight=Math.min(31,Math.max(21,h*.043))
    const points=jobs.map(job=>{
      const v=proj.set(job.x,data.height(job.x,job.z)*3.2+70,job.z).project(camera)
      return [(1+v.x)*.5*w,(1-v.y)*.5*h]
    })
    const [ix,iy]=points[0]
    const amman=points.slice(1)
    const cx=amman.reduce((s,t)=>s+t[0],0)/4
    const cy=amman.reduce((s,t)=>s+t[1],0)/4
    const edge=Math.max(128,Math.min(cx-(vertical?.24:.122)*w,w*.603))
    const top=Math.min(cy-lineHeight*1.6,h*.815-lineHeight*3)
    const north=Math.min(w-(vertical?153:196),ix+Math.max(25,.08*w))
    function position(el,x,y){
      el.style.left=x+'px'
      el.style.top=y+'px'
    }
    position($('capital'),edge,top-lineHeight*1.22)
    position($('irbid'),north,iy-lineHeight*.39)
    // Show callouts at readable spacing while leaving all five anchors
    // at their projected coordinates on the map.
    const order=[1,2,3,4].sort((a,b)=>points[a][1]-points[b][1])
    mapPins.forEach(({label,pin,leader},i)=>{
      const [x,y]=points[i]
      const right=i===0
      const py=right?iy+lineHeight*.82:top+lineHeight*order.indexOf(i)
      const px=right?north:edge
      position(pin,x,y)
      pin.style.width=pin.style.height=pinSize+'px'
      position(label,px,py)
      const end=px+(right?-5:5)
      const elbow=right?end-(end-x)*.44:end+(x-end)*.47
      leader.setAttribute('d','M'+x+' '+y+' L'+elbow+' '+py+' H'+end)
    })
  }
  function paint(){
    if(!w||!h)return
    const t=reduce.matches?nearest(p):p
    const returning=t>CITY_END
    const atStreet=t>=DISSOLVE&&!returning
    const fraction=returning?bound(t-LANDING):bound(t)
    const back=bound((t-CITY_END)/(LANDING-CITY_END))
    const flight=smooth(0,1,fraction)

    const home=returning?0:(1-smooth(.015,.205,fraction))*smooth(.38,.94,intro)
    // Keep the original city timing, then arc over the backrest and settle at eye level.
    const u=Math.max(0,2*fraction-1)
    const passage=(fraction<.5?flight*12:6+9*u-u**9)/14
    const seated=smooth(.815,.99,fraction)
    const bio=returning?0:smooth(.878,.988,fraction)*(1-smooth(1.04,1.185,t))
    const pos=camera.position
    path.getPoint(passage,pos)
    aim.getPoint(passage,look)
    const still=1-smooth(0,.15,fraction)
    const sway=reduce.matches||sample?0:1
    pos.x+=Math.sin(clock*.18)*sway*still*6
    pos.y+=still*(1-intro)**2*270+Math.sin(clock*.22)*sway*still*3
    pos.z+=still*(1-intro)**2*140
    camera.near=.62-.598*smooth(.2,.64,flight)
    camera.far=5100-5040*smooth(.69,.8,flight)
    const lensAngle=vertical?Math.max(65,2*Math.atan(.31/camera.aspect)*180/Math.PI):55
    camera.fov=49+6*Math.sin(Math.PI*flight)+(lensAngle-49)*seated+8*Math.sin(Math.PI*smooth(.62,.97,fraction))
    camera.updateProjectionMatrix()
    camera.lookAt(look)
    camera.rotateZ(.046*Math.sin(5.8*flight)*Math.sin(Math.PI*flight))
    camera.updateMatrixWorld()
    world.clock.value=reduce.matches?0:clock
    world.scan.value=reduce.matches?-100:intro<1?(-120+2820*smooth(.3,1,intro)):2700-2790*smooth(.01,.39,fraction)
    world.assembly.value=smooth(.02,.87,intro)
    for(const item of world.group.children)if(item!==world.local)item.visible=flight<.684||!returning&&t>=GLASS
    const high=smooth(.14,.78,intro)
    world.local.scale.y=Math.max(.00001,high)
    world.local.position.y=world.focus.y-28.9*(1-high)
    set.room.visible=flight>.39
    set.shell.visible=flight<.72
    set.windowFrame.visible=flight<.72
    set.beacon.visible=flight<.58
    const distance=pos.distanceTo(first)
    set.beacon.scale.setScalar(Math.min(140,distance*.16))
    set.beacon.material.opacity=smooth(.45,.95,intro)*(1-smooth(.22,.585,flight))*(.79+.16*Math.sin(clock*2))
    set.chair.rotation.y=set.support.rotation.y+.28*(1-smooth(.64,.815,fraction))
    scene.fog.near=1.45
    scene.fog.far=1050*(1-smooth(.37,.59,flight))+90-76*smooth(.7,.98,flight)
    const form=smooth(.724,.96,fraction)
    print.time.value=reduce.matches?0:clock
    print.power.value=smooth(.67,.81,fraction)
    set.identity.message(returning)
    print.form.value=returning?0:form
    print.scan.value=.39-.45*form+.16*Math.sin(print.time.value*.86)*smooth(.94,1,form)
    set.spill.material.opacity=print.power.value*(.22+.19*form)
    set.code.material.color.setScalar(.85-.837*smooth(.77,.912,fraction))
    const view=experience.draw(returning?fraction:Math.min(t,DISSOLVE),vertical,shortcut?.brain?null:shortcut)
    if(returning&&t<LANDING)street.approach(back,look)
    if(t>LAST&&!returning){
      view.detail=studioTour.draw(Math.min(t,DISSOLVE),vertical,view,world.clock.value,shortcut,hint,canvas.height)
      view.size=0
    }
    if(view.mapFade>0)markers.forEach((node,i)=>{
      if(i!==0)return
      const point=experience.project(jobs[i])
      node.style.left=(point.x+1)*.5*w+'px'
      node.style.top=(1-point.y)*.5*h+'px'
    })
    mail.render(w,h,fraction,returning)
    const passageToSkills=returning?0:crossingAt(t)
    recap(passageToSkills)
    frame.classList.toggle('abstract',passageToSkills>.52)
    const northern=pos.z<-50000
    const cityName=t>=AI+.38?'Irbid, Jordan':passageToSkills>.23?'Jordan':northern?'Irbid, Jordan':pos.z<-9400?'Northern Jordan':'Amman, Jordan'
    if($('cityName').textContent!==cityName)$('cityName').textContent=cityName
    frame.style.setProperty('--air',String(view.north||0))
    if(view.north>0){
      $('air-height').textContent='ALT '+num(view.altitude/1000,1)+' km'
      towns.forEach(([,x,z],i)=>{
        const point=proj.set(x,data.height(x,z)*(1+2.2*world.tour.air.value)+60,z).project(camera)
        const u=.5+.5*point.x,v=.5-.5*point.y
        const el=townLabels[i]
        el.style.opacity=point.z>1||point.z<0?0:Math.min(smooth(.06,.18,u),1-smooth(.84,.94,u),smooth(.14,.24,v),1-smooth(.72,.86,v))
        el.style.left=u*w+'px';el.style.top=v*h+'px'
      })
    }
    const landmark=$('landmark')
    const place=view.id===0?[-4046,-63336,'Hayat Irbid Circle']:view.id===4?[-1926,-231,'Manaseer']:null
    let alpha=0
    if(place&&view.size<2300){
      const [x,z,name]=place
      const pt=proj.set(x,data.height(x,z)+2,z).project(camera)
      const u=(pt.x+1)*.5,v=(1-pt.y)*.5
      alpha=smooth(.06,.13,u)*(1-smooth(.86,.95,u))*smooth(.15,.245,v)*(1-smooth(.73,.865,v))*
        (1-smooth(800,2200,view.size))*smooth(vertical?132:98,vertical?211:162,view.size)
      if(alpha>0){
        const label=landmark.firstElementChild
        if(label.textContent!==name)label.textContent=name
        landmark.classList.toggle('left',u>.52)
        landmark.style.left=u*w+'px';landmark.style.top=v*h+'px'
      }
    }
    landmark.style.opacity=alpha
    proj.copy(first).project(camera)
    const px=(proj.x+1)*.5*w,py=(1-proj.y)*.5*h
    pin.classList.toggle('flipped',px>w-164)
    pin.style.left=px+'px';pin.style.top=py+'px'
    frame.style.setProperty('--mark',String((1-smooth(.1,.21,flight))*smooth(.72,.96,intro)*(returning?smooth(.83,.974,back):1)))
    frame.style.setProperty('--home',String(home))
    frame.style.setProperty('--bio',String(bio))
    updateNavigation(t,view)
    frame.style.setProperty('--alt',String(.12+.78*(1-Math.min(1,Math.max(0,(pos.y-world.focus.y+29)/350)))))
    $('height').textContent=num(Math.max(0,pos.y-data.height(pos.x,pos.z)))
    $('coord').textContent=num(data.origin[0]-pos.z/111100,4)+'° N  /  '+num(data.origin[1]+pos.x/eastMetres,4)+'° E'
    if(profile.inert!==(bio<.7))profile.inert=bio<.7
    $('opening').setAttribute('aria-hidden',String(home<.2))
    if(!atStreet)studioTour.render(renderer,scene,returning?0:t)
    street.draw(t,world.clock.value,w,h,back)
    dirty=false
  }
  ready=true;renderOnce=paint
  const started=performance.now()
  paint()
  let last=0
  if(!sample)gsap.ticker.add((_,dt)=>{
    if(document.hidden||menu.open)return
    const now=performance.now()
    if(!reduce.matches)clock+=Math.min(60,dt)/1000
    const moving=Math.abs(target-p)>.000001
    if(!dirty&&(tween&&!tween.paused()||(!moving&&intro===1&&(reduce.matches||now-last<32))))return
    last=now
    if(intro!==1)intro=bound((now-started)/2150)
    if(moving){
      p+=(target-p)*(reduce.matches?1:1-Math.exp(-Math.min(dt,50)/80))
      if(Math.abs(p-target)<.0003)p=target
    }
    paint()
  })
}
start().catch(err=>{
  console.error(err)
  frame.classList.add('flat')
  const read=()=>{
    const t=nearest(p)
    profile.inert=t!==1
    frame.style.setProperty('--home',t===0?'1':'0')
    frame.style.setProperty('--bio',t===1?'1':'0')
    updateNavigation(t,{id:places.indexOf(t),mapFade:t===MAP?1:0,detail:t>MAP&&t<=LAST?1:0})
  }
  renderOnce=read
  read()
  window.addEventListener('scroll',()=>{p=END*bound(window.scrollY/extent());read()})
  $('notice').hidden=false
  $('notice').textContent='Enable WebGL 2 for the 3D tour.'
})
