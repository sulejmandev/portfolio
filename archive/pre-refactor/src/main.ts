import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {ids, type Art, type Chapter, type SceneHost, type Frame} from './scene'
import {address, camera, clamp, exposure, images, last, resolveRoute, stepFrom, titles, transition} from './journey'
import {drawRoad} from './walk'
import {atTime, walkStart, walkEnd, walkingTime, walkTime, walkLink, stageName, project, unproject, trackLength} from './journey'
import {ease} from './walker'
import {cast} from './character'
import {Sound} from './sound'
import home from './scenes/home'
import about from './scenes/about'
import experience from './scenes/experience'
import skills from './scenes/skills'
import projects from './scenes/projects'
import contact from './scenes/contact'
import './terminal.js'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ignoreMobileResize:true})
history.scrollRestoration='manual'
const get=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T
const stage=get('stage'), way=get('way'), status=get('status')
const menu=get<HTMLDialogElement>('atlas-menu'), detail=get<HTMLDialogElement>('detail')
const shutter=get('shutter'), reduced=matchMedia('(prefers-reduced-motion: reduce)')
const isModal=()=>!!document.querySelector('dialog[open]')
const sound=new Sound(get<HTMLButtonElement>('audio'))
const art:Art={}
let ready=false, dirty=true, clock=0, frameTime=0, position=0, current=-1
let trip:gsap.core.Animation|undefined, destination:number|undefined
let steering=0,held='',wasAt=0,backward=false,request:number|undefined
let walking=false
const onRoad=()=>position>walkStart&&position<walkEnd&&!reduced.matches
const selected=new Map<Chapter,number|undefined>()
const invalidate=()=>{dirty=true}
const chapters={home,about,experience,skills,projects,contact}
const layers=ids.map(id=>{
  const root=get(id)
  root.inert=true
  const scene=chapters[id]({
    root,go,detail:showDetail,terminal:()=>get('ask').click(),invalidate,
    select(index){
      // A visitor may click a fully revealed control in the last few
      // milliseconds of travel. Keep that choice on arrival.
      if(trip&&ids[current]===id)interrupt()
      selected.set(id,index)
      if(ids[current]===id)updateHash()
    }
  })
  const canvas=document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  canvas.width=canvas.height=1
  root.prepend(canvas)
  const g=canvas.getContext('2d',{alpha:false})!
  return {root,scene,canvas,g,hero:cast(g),visible:false,opacity:1}
})

function showDetail({kicker,title,body,action}:Parameters<SceneHost['detail']>[0]){
  get('detail-kind').textContent=kicker
  get('detail-title').textContent=title
  detail.querySelector('.detail-body')!.replaceChildren(body)
  const button=document.createElement('button')
  button.className='primary'
  button.textContent=action?.label??(ids[current]==='projects'?'Back to map':'Back to my seat')
  button.onclick=()=>{
    detail.close()
    clearDetail()
    action?.run()
  }
  get('detail-actions').replaceChildren(button)
  detail.showModal()
  detail.scrollTop=0
}
function clearDetail(){
  const chapter=ids[current]
  if(!detail.open&&(chapter==='projects'||chapter==='skills')){
    selected.delete(chapter)
    updateHash()
  }
}
detail.addEventListener('close',clearDetail)
for(const dialog of [menu,detail]){
  dialog.querySelector<HTMLButtonElement>('.dismiss')!.onclick=()=>dialog.close()
  dialog.onclick=e=>{
    if(e.target!==dialog)return
    const {left,right,top,bottom}=dialog.getBoundingClientRect()
    if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)dialog.close()
  }
}
get('chapters').onclick=()=>{interrupt();menu.showModal()}
get('assistant').addEventListener('beforetoggle',interrupt)
get('ask').addEventListener('click',interrupt)
const markers=way.querySelector<HTMLElement>('.markers')!
const buttons=ids.map((id,i)=>{
  const dot=document.createElement('button')
  const chapter=document.createElement('button')
  chapter.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span>'+titles[i]
  dot.title=titles[i]
  dot.setAttribute('aria-label',titles[i])
  dot.onclick=()=>go(id)
  chapter.onclick=()=>{menu.close();go(id)}
  get('directory').append(chapter)
  markers.append(dot)
  return [dot,chapter]
})
for(const btn of document.querySelectorAll<HTMLElement>('[data-go]')){
  btn.onclick=()=>go(btn.dataset.go as Chapter)
}
const prev=get('prev'),next=get('next')
let previousIndex=-1,nextIndex=-1
prev.onclick=()=>go(ids[previousIndex],selected.get(ids[previousIndex]),true)
next.onclick=()=>{
  if(walking){interrupt();invalidate();return}
  go(ids[nextIndex]??'home',selected.get(ids[nextIndex]),true)
}
const guide=document.createElement('span')
guide.className='walk-guide'
guide.textContent='Hold ← → or scroll'
way.append(guide)
document.addEventListener('portfolio:project',e=>go('projects',(e as CustomEvent<number>).detail))
document.addEventListener('portfolio:scene',e=>navigate((e as CustomEvent<string>).detail))
window.addEventListener('hashchange',()=>navigate(location.hash))

function updateHash(){
  const id=ids[current]
  const hash='#'+(onRoad()?stageName(walkTime(position)):address(id,selected.get(id)))
  if(location.hash!==hash)history.replaceState(null,'',hash)
}
function navigation(i:number,back:number,ahead:number){
  if(previousIndex!==back||nextIndex!==ahead){
    previousIndex=back
    nextIndex=ahead
    const start=back<0
    prev.hidden=next.hidden=markers.hidden=start
    way.querySelector<HTMLElement>('.explore')!.hidden=!start
    way.querySelector<HTMLElement>('.lives')!.hidden=!start
    prev.querySelector('span')!.textContent=titles[back]??''
    next.querySelector('span')!.textContent=titles[ahead]??'Back to rooftop'
  }
  const road=onRoad()
  way.classList.toggle('walking',road)
  guide.hidden=!road
  markers.hidden=road||back<0
  const label=road?(walking?'Pause':walkTime(position)<8?'To station':walkTime(position)<12?'Board train':'Take my seat'):ahead===2?'Walk to the station':titles[ahead]??'Back to rooftop'
  if(next.querySelector('span')!.textContent!==label)next.querySelector('span')!.textContent=label
  if(current===i){updateHash();return}
  if(current!==-1)sound.tick()
  current=i
  buttons.forEach((pair,k)=>pair.forEach(b=>b.setAttribute('aria-current',k===i?'page':'false')))
  document.querySelector<HTMLMetaElement>('meta[name=scene]')!.content=ids[i]
  get('announcer').textContent=titles[i]
  updateHash()
}

// One backing surface at rest and two during a transition. The same transform
// applies to a painting and its buttons so that the targets stay registered.
const edge=get('art')
edge.append(document.createElement('i'),document.createElement('i'))
function frameEdge(a:number,p:number){
  if(p<=0||p>=1||a===1||a>=3){
    edge.hidden=true
    return
  }
  edge.hidden=false
  edge.className='seam-'+a
  edge.style.setProperty('--seam',100*(1-p)+'%')
  edge.style.opacity=String(clamp(Math.min(p,1-p)*10))
}
function render(){
  const w=stage.clientWidth,h=stage.clientHeight
  if(!w||!h)return
  const density=Math.min(devicePixelRatio,1920/Math.max(w,h),Math.sqrt(2304000/(w*h)))
  const width=Math.round(w*density),height=Math.round(h*density)
  const {a,b,p,current:index}=camera(position,reduced.matches)
  const moving=p>0 && p<1
  if(!resizing&&Math.abs(project(position)-project(wasAt))>.002)backward=position<wasAt
  wasAt=position
  const road=moving&&a===1
  const t=road?p*walkingTime:undefined
  const style=moving&&!road?transition(a,p):null
  navigation(index,moving?a:index-1,moving?b:index+1)
  frameEdge(a,p)
  layers.forEach((layer,i)=>{
    const {root,canvas,g,hero,scene}=layer
    const visible=t!==undefined?i===(t<14.66?a:b):moving?i===a||i===b:i===index
    if(!visible){
      if(layer.visible){
        layer.visible=false
        root.inert=true
        root.style.visibility='hidden'
        canvas.width=canvas.height=1
      }
      return
    }
    const opacity=t!==undefined?1-ease(t,0,.28)+ease(t,16.04,16.4):moving?exposure(p,i===b):1
    const draw=road||!layer.visible||!moving||canvas.width!==width||canvas.height!==height||dirty||layer.opacity!==opacity
    if(layer.opacity!==opacity){
      root.style.setProperty('--copy',String(opacity))
      layer.opacity=opacity
    }
    layer.visible=true
    root.style.visibility='visible'
    root.inert=i!==index||moving
    root.style.transformOrigin=moving&&a===0?(i===a?'center bottom':'center top'):''
    root.style.transform=style?(i===a?style.out:style.into):''
    root.style.clipPath=style&&i===b?style.mask:''
    if(!draw)return
    if(canvas.width!==width||canvas.height!==height){
      canvas.width=width
      canvas.height=height
    }
    g.setTransform(width/w,0,0,height/h,0,0)
    g.save()
    const drawFrame=road&&i===a?((f:Frame)=>drawRoad(f,t!)):scene.draw
    drawFrame({g,w,h,art,portrait:w/h<=.9,clock,reduced:reduced.matches,walk:t,backward,
      hero:(x,y,h,opts)=>{if(opacity)hero(x,y,h,{...opts,alpha:(opts?.alpha??1)*opacity})}
    })
    g.restore()
  })
  dirty=false
}
function tick(_:number,dt:number){
  if(document.hidden||!ready||isModal())return
  if(!reduced.matches)clock+=Math.min(dt,66)*.001
  if(steering){
    const elapsed=walkTime(position)+steering*Math.min(dt,48)*.00128
    if(elapsed<=0||elapsed>=walkingTime){
      steering=0
      align(elapsed<=0?1:2)
    }else align(atTime(elapsed))
    return
  }
  if(request!==undefined){
    const delta=project(request)-project(position)
    const exact=Math.abs(delta)<.003
    position=exact?request:unproject(project(position)+delta*(1-Math.exp(-Math.min(dt,40)/36)))
    if(exact)request=undefined
    render()
    return
  }
  if(!dirty && (trip||reduced.matches||clock-frameTime<1/32||onRoad()))return
  frameTime=clock
  render()
}

let rail:ScrollTrigger
const maxScroll=()=>document.documentElement.scrollHeight-innerHeight
function align(n:number){
  position=clamp(n,last)
  window.scrollTo(0,Math.round(project(position)/trackLength*maxScroll()))
  render()
}
function interrupt(){
  if(walking)invalidate()
  walking=false
  steering=0
  held=''
  trip?.kill()
  trip=destination=undefined
  shutter.hidden=true
}
function navigate(hash:string){
  const route=walkLink(hash)
  if(route!==undefined&&!reduced.matches){
    interrupt()
    request=undefined
    document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach(d=>d.close())
    wasAt=route
    backward=false
    align(route)
    return
  }
  const {id,index}=resolveRoute(hash)
  go(id,index)
}
function step(direction:number){
  const target=stepFrom(destination??position,direction,reduced.matches)
  const chapter=ids[target]
  go(chapter,selected.get(chapter),true)
}
const strips=Array.from({length:20},()=>shutter.appendChild(document.createElement('i')))
function go(id:Chapter,index?:number,follow=false){
  const target=ids.indexOf(id)
  if(!ready||target===-1)return
  document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach(d=>d.close())
  interrupt()
  request=undefined
  const distance=Math.abs(target-position)
  if(id==='about'||id==='experience'){
    selected.set(id,index)
    layers[target].scene.enter?.(index)
  }
  const enter=()=>{
    selected.set(id,index)
    dirty=true
    align(target)
    updateHash()
    if(id==='skills'||id==='projects')layers[target].scene.enter?.(index)
  }
  if(reduced.matches||distance<.005){
    enter()
    return
  }
  destination=target
  const takesRoad=(target===2&&position>=.74&&position<walkEnd)||(target===1&&position<=2.26&&position>walkStart)
  if(takesRoad&&follow){
    const from=walkTime(position),to=target===2?walkingTime:0
    const state={seconds:from}
    walking=true
    trip=gsap.to(state,{seconds:to,duration:Math.max(.14,Math.abs(to-from)/1.3),ease:'none',
      onUpdate:()=>align(atTime(state.seconds)),
      onComplete:()=>{interrupt();enter()}
    })
  }else if(distance>1.25||takesRoad||onRoad()){
    shutter.hidden=false
    trip=gsap.timeline({onComplete:interrupt})
      .fromTo(strips,{scaleY:0,transformOrigin:'bottom'},{scaleY:1,duration:.18,stagger:.007,ease:'power2.in'})
      .call(enter)
      .set(strips,{transformOrigin:'top'})
      .to(strips,{scaleY:0,duration:.19,stagger:.007,ease:'power2.out'})
  }else{
    const state={n:position}
    trip=gsap.to(state,{n:target,duration:.22+distance*.77,ease:'sine.inOut',
      onUpdate:()=>align(state.n),
      onComplete:()=>{interrupt();enter()}
    })
  }
}

let resizing=false
function resize(){
  if(!ready)return
  request=undefined
  resizing=true
  rail.refresh()
  dirty=true
  align(position)
  resizing=false
}
function bind(){
  get('rail').style.height='calc(100dvh + '+Math.round(trackLength*100)+'svh)'
  rail=ScrollTrigger.create({
    trigger:'#rail',start:'top top',end:'bottom bottom',invalidateOnRefresh:true,
    onUpdate:trigger=>{
      if(!ready||resizing||trip||steering||isModal())return
      const requested=unproject(trigger.progress*trackLength)
      if(Math.abs(project(requested)-project(position))*maxScroll()/trackLength<.7)return
      if(!reduced.matches&&(onRoad()||requested>walkStart&&requested<walkEnd)){
        request=requested
        return
      }
      request=undefined
      position=requested
      render()
    }
  })
  window.addEventListener('resize',resize)
  reduced.addEventListener('change',()=>{
    interrupt()
    request=undefined
    align(Math.round(position))
  })
  window.addEventListener('keyup',e=>{
    if(e.key.toLowerCase()===held){steering=0;held=''}
  })
  window.addEventListener('blur',()=>{steering=0;held=''})
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)interrupt()
  })
  window.addEventListener('wheel',e=>{
    if(e.ctrlKey||isModal())return
    if((e.target as Element).closest('textarea,input')) {
      const input=e.target as HTMLTextAreaElement
      if(input.scrollHeight<=input.clientHeight)e.preventDefault()
      return
    }
    interrupt()
  },{passive:false})

  // Drag in real distance. Calling preventDefault only on the scene keeps
  // editable text, system pinch zoom and native scrolling in dialogs intact.
  let touch:{y:number;start:number;dragging:boolean}|undefined
  window.addEventListener('touchstart',e=>{
    touch=undefined
    if(isModal()||e.touches.length!==1||(e.target as Element).closest('textarea,input'))return
    // Wait for movement on controls so tapping Pause cannot restart travel.
    const control=(e.target as Element).closest('button,a')
    if(!control){interrupt();request=undefined}
    touch={y:e.touches[0].clientY,start:project(position),dragging:!control}
  },{passive:true})
  window.addEventListener('touchmove',e=>{
    if(!touch||isModal()||e.touches.length!==1)return
    const dy=touch.y-e.touches[0].clientY
    if(!touch.dragging){
      if(Math.abs(dy)<5)return
      interrupt()
      request=undefined
      touch.dragging=true
      touch.start=project(position)
    }
    e.preventDefault()
    align(unproject(touch.start+dy/(.5*stage.clientHeight)))
  },{passive:false})
  window.addEventListener('touchend',()=>{touch=undefined})
  window.addEventListener('touchcancel',()=>{touch=undefined})
  window.addEventListener('keydown',e=>{
    if(isModal()||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||(e.target as Element).closest('input,textarea,[contenteditable]'))return
    const key=e.key.toLowerCase()
    const dir=['arrowright','arrowdown','d','pagedown'].includes(key)?1:['arrowleft','arrowup','a','pageup'].includes(key)?-1:0
    if(!dir&&!['home','end','escape'].includes(key))return
    e.preventDefault()
    if(e.repeat&&(trip||held||key==="escape"))return
    const within=onRoad()||dir>0&&current===1&&position<=walkStart&&position>=.74||dir<0&&current===2&&position>=walkEnd&&position<=2.26
    if(dir&&within&&!reduced.matches&&!key.startsWith('page')){
      interrupt()
      request=undefined
      held=key
      steering=dir
      const offset=.125*dir
      const first=walkTime(position)+offset
      align(first<=0?1:first>=walkingTime?2:atTime(first))
      return
    }
    if(key==='escape')interrupt()
    else if(dir)step(dir)
    else go(key==='home'?'home':'contact')
  })
  gsap.ticker.add(tick)
}

async function start(){
  const meter=status.querySelector<HTMLElement>('.load-meter')!
  let completed=0
  const progress=()=>{
    const value=Math.round(++completed/(images.length+2)*100)
    meter.style.setProperty('--amount',value+'%')
    meter.setAttribute('aria-valuenow',String(value))
    get('load-percent').textContent=value+'%'
  }
  const fonts=['Jersey','Pixel','Text','Mono'].map(font=>document.fonts.load('16px '+font))
  const startTime=performance.now()
  await Promise.all([
    ...images.map(async key=>{
      const image=new Image()
      image.src='/assets/'+key+'.webp'
      await image.decode()
      art[key]=image
      progress()
    }),
    Promise.all(fonts).then(progress)
  ])
  bind()
  const initialHash=location.hash
  const {id,index}=resolveRoute(initialHash)
  position=(!reduced.matches?walkLink(initialHash):undefined)??ids.indexOf(id)
  selected.set(id,index)
  if(id==='about'||id==='experience')layers[ids.indexOf(id)].scene.enter?.(index)
  align(position)
  progress()
  await new Promise(resolve=>setTimeout(resolve,Math.max(0,580-(performance.now()-startTime))))
  status.hidden=true
  stage.setAttribute('aria-busy','false')
  way.inert=get('chapters-stage').inert=false
  ready=true
  navigate(initialHash)
}
start().catch(error=>{
  console.error(error)
  get('load-label').textContent='Could not load the scene'
  get('retry').hidden=false
  get('retry').onclick=()=>location.reload()
})
