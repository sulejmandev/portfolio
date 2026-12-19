import * as T from 'three'
import {gsap} from 'gsap'
import {chapters,actionSteps} from './route.js'
import {anatomy} from '../src/brain.js'
import {createStreet,moments,nearest,END,travelSequence,travelEase} from './street.js'
const START=7.66,lerp=T.MathUtils.lerp,ease=(a,b,v)=>T.MathUtils.smoothstep(v,a,b)
const $=id=>document.getElementById(id)
const stage=$('stage'),canvas=document.querySelector('canvas'),menu=$('menu')
const test=stage.dataset.test,inline=stage.hasAttribute('data-inline')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const linked=()=>chapters.find(c=>c[1]===location.hash.slice(1))?.[0]
let p=test?+test.split(':')[0]:(inline?START:linked()??START),goal=p,ready=false,clock=test?+(test.split(':')[1]||0):0
let tween,playing=false,render,width,height,phone,active,dirty=true
function label(){
  const m=nearest(p),key=m[0]
  if(active!==m){
    active=m
    const current=chapters.findLastIndex(c=>key>=c[0]||m[2]===c[2])
    menu.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-current',String(i===current)))
    const end=document.createElement('span')
    end.textContent='.'
    $('name').replaceChildren(m[2],end)
    $('tag').textContent=m[3]
    $('caption').textContent=m[4]
  }
  if(!playing)idlePlayLabel()
  const i=moments.indexOf(m)
  const gap=Math.min(key-(moments[i-1]?.[0]??0),(moments[i+1]?.[0]??(END+1))-key)
  const opacity=key===0?0:1-ease(.05,Math.min(.32,gap*.5),Math.abs(p-key))
  const card=$('name').parentElement
  card.style.opacity=opacity
  card.style.transform='translateY('+((1-opacity)*11)+'px)'
  $('book').hidden=Math.abs(p-2)>.071
  const next=moments.findIndex(m=>p<m[0]-.065)
  $('next').querySelector('span').textContent=next<0?moments.at(-1)[5]:moments[Math.max(0,next-1)][5]
}
function idlePlayLabel(){
  const text=reduced.matches?'From start':p>=END-.065?'Replay journey':'Play from here'
  const label=$('play').querySelector('span')
  if(label.textContent!==text)label.textContent=text
}
function stop(){
  tween?.kill();tween=null;goal=p;playing=false
  idlePlayLabel()
  $('play').querySelector('path').setAttribute('d','M4 2v14l12-7Z')
}
function jump(end,fast=false){
  stop()
  if(!ready||reduced.matches||fast){
    p=goal=end;render?.();return
  }
  const s={p},walk=Math.min(p,end)>=1.99&&Math.max(p,end)<=4.01
  tween=gsap.to(s,{p:end,duration:Math.min(7.4,Math.max(.58,Math.abs(end-p)*(walk?5.46:4.45))),ease:walk?travelEase:'sine.inOut',
    onUpdate(){p=goal=s.p;dirty=true},onComplete(){p=goal=end;tween=null;dirty=true}})
}
function play(full=false){
  if(playing&&!full){
    const paused=!tween.paused()
    tween.paused(paused)
    $('play').querySelector('span').textContent=paused?'Resume':'Pause'
    $('play').querySelector('path').setAttribute('d',paused?'M4 2v14l12-7Z':'M4 2h3v14H4ZM11 2h3v14h-3Z')
    return
  }
  if(reduced.matches){jump(0,true);return}
  const start=full||p>=END-.065?0:p
  stop();playing=true;p=goal=start;dirty=true
  $('play').querySelector('span').textContent='Pause'
  $('play').querySelector('path').setAttribute('d','M4 2h3v14H4ZM11 2h3v14h-3Z')
  const s={p:start}
  tween=gsap.timeline({onUpdate(){p=goal=s.p;dirty=true},onComplete(){p=goal=END;dirty=true;stop()}})
  const sequence=travelSequence()
  let prior=0
  for(const [end,duration,ease,hold] of sequence){
    if(end>start+.001){
      const remaining=Math.min(1,(end-start)/(end-prior))
      tween.to(s,{p:end,duration:Math.max(.22,duration*remaining),ease},'+='+(prior<=start?.6:hold))
    }
    prior=end
  }
}
function advance(dir){
  const m=dir>0?moments.find(v=>v[0]>p+.065):[...moments].reverse().find(v=>v[0]<p-.065)
  if(!m&&dir>0)play()
  else jump(m?.[0]??0)
}
function visit(index){
  const [at,slug]=chapters[index]
  if(!inline&&!test&&location.hash!=='#'+slug){
    try{history.replaceState(null,'','#'+slug)}catch{/* Some local file viewers block history changes. */}
  }
  jump(at,true)
  if(!reduced.matches&&!test)canvas.animate([{opacity:.72},{opacity:1}],{duration:210,easing:'ease-out'})
}
if(!inline)window.addEventListener('hashchange',()=>jump(linked()??START,true))
$('home').onclick=()=>visit(0)
$('play').onclick=()=>play()
$('full').onclick=()=>{menu.close();play(true)}
$('screen-action').onclick=()=>{
  const step=actionSteps.find(([at])=>Math.abs(at-p)<.065)
  if(step)jump(step[2]??moments.find(m=>m[0]>step[0])[0])
}
reduced.addEventListener('change',()=>{stop();$('full').hidden=reduced.matches;dirty=true})
$('prev').onclick=()=>advance(-1)
$('next').onclick=()=>advance(1)
$('book').onclick=()=>jump(3.14)
$('chapters').onclick=()=>{stop();menu.showModal()}
$('close').onclick=()=>menu.close()
menu.onclick=e=>{
  const r=menu.getBoundingClientRect()
  if(e.target===menu&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))menu.close()
}
chapters.forEach(([t,slug,text],i)=>{
  const b=document.createElement('button'),num=document.createElement('span')
  num.textContent=i?String(i).padStart(2,'0'):'↑'
  b.append(num,text)
  b.onclick=()=>{menu.close();visit(i)}
  menu.querySelector('nav').append(b)
})
window.addEventListener('keydown',e=>{
  if(menu.open||e.metaKey||e.ctrlKey||e.altKey)return
  const k=e.key
  if(['ArrowRight','ArrowDown','PageDown','ArrowLeft','ArrowUp','PageUp','Home','End','Escape'].includes(k)){
    e.preventDefault();if(e.repeat)return
    if(k==='Escape')stop()
    else if(k==='Home'||k==='End')jump(k==='Home'?0:END,true)
    else advance(['ArrowRight','ArrowDown','PageDown'].includes(k)?1:-1)
  }
})
stage.addEventListener('wheel',e=>{
  if(menu.open||e.ctrlKey||!e.deltaY)return
  if(tween)stop()
  if(inline&&(e.deltaY<0&&goal<=0||e.deltaY>0&&goal>=END))return
  e.preventDefault()
  goal=T.MathUtils.clamp(goal+e.deltaY*(e.deltaMode===1?17:1)/835,0,END)
},{passive:false})
let finger
stage.addEventListener('touchstart',e=>{
  if(menu.open||e.touches.length!==1)return
  finger={y:e.touches[0].clientY,v:p}
},{passive:true})
stage.addEventListener('touchmove',e=>{
  if(!finger||menu.open||e.touches.length!==1)return
  const dy=finger.y-e.touches[0].clientY
  if(Math.abs(dy)<5)return
  if(tween)stop()
  const v=finger.v+dy/422
  if(v>=0&&v<=END||goal>0&&goal<END)e.preventDefault()
  goal=T.MathUtils.clamp(v,0,END)
},{passive:false})

const timer=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Amman',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'})
function tick(){ $('clock').textContent=timer.format(new Date()) }
tick();setInterval(tick,1000)

async function boot(){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  renderer.setClearColor(0x050912)
  const [data]=await Promise.all([anatomy(),document.fonts.load('700 20px Space')])
  const draw=createStreet(renderer,data,$('screen-action'),IRBID_STREET)
  function layout(){
    width=stage.clientWidth;height=stage.clientHeight
    phone=width/height<.91
    if(!width||!height)return
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,Math.sqrt(2400000/(width*height))))
    renderer.setSize(width,height,false)
    stage.style.setProperty('--half',stage.getBoundingClientRect().top+height/2+'px')
    stage.style.setProperty('--cap',height*.919+'px')
    dirty=true
    if(ready)render()
  }
  layout()
  new ResizeObserver(layout).observe(stage)
  render=()=>{
    draw(p,clock,width,height)
    label()
    dirty=false
  }
  stop()
  $('full').hidden=reduced.matches
  ready=true
  $('status').hidden=true
  render()
  let last=0
  if(!test)gsap.ticker.add((t,dt)=>{
    if(document.hidden||menu.open)return
    const elapsed=Math.min(.074,t-last)
    const moving=Math.abs(goal-p)>.00001
    if(!dirty&&!moving&&(reduced.matches||elapsed<.033))return
    last=t
    if(!reduced.matches)clock+=elapsed
    if(moving){
      p=lerp(p,goal,reduced.matches?1:1-Math.exp(-dt/86))
      if(Math.abs(p-goal)<.0001)p=goal
    }
    render()
  })
}
boot().catch(e=>{console.error(e);$('status').textContent='Enable WebGL 2 to open the street.'})
