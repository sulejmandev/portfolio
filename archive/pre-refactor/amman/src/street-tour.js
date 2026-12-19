import * as T from 'three'
import {smooth} from './city.js'
import {avenueOrigin,streetExit} from '../street-preview/irbid.js'
import {DISSOLVE,streetTime,streetStops,CITY_END} from './skills.js'
import {walkTime,travelEase,moments,nearest,createStreet,END as last,travelSequence} from '../street-preview/street.js'
import {actionSteps,chapters} from '../street-preview/route.js'

const $=id=>document.getElementById(id)
const streetX=t=>Math.max(0,Math.min(last,2*(t-DISSOLVE)))
export {travelEase}
export const crossingDuration=(a,b)=>walkTime(streetX(a),streetX(b))

export function travelLabel(t){
  const n=streetStops.findLastIndex(at=>t>=at-.023)
  return n===moments.length-1?'Back to the studio':moments[Math.max(0,n)][5]
}

export function program(timeline,state){
  const from=streetX(state.v)
  let prior=0
  for(const [end,duration,ease,hold] of travelSequence()){
    if(end>from+.001){
      const remaining=Math.min(1,(end-from)/(end-prior))
      timeline.to(state,{v:streetTime(end),duration:Math.max(.22,duration*remaining),ease},'+='+(prior<=from?.6:hold))
    }
    prior=end
  }
}

// The storefronts and the city have different detail levels. Lift from
// the café, then match the pose of the original Irbid window approach.
function studioApproach(renderer,camera,height){
  const {x,z,centre}=avenueOrigin
  const ground=height(x,z)
  const localCamera=new T.PerspectiveCamera()
  const localRotation=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI/2)
  const pt=([south,up,west])=>new T.Vector3(x+centre-west,ground+up,z+south)
  function approach(u,look){
    const portrait=camera.aspect<.91
    const [eye,focus,fov]=streetExit(portrait)
    const v=smooth(0,1,u)
    camera.position.lerp(pt(eye),1-v)
    camera.position.y+=117*Math.sin(Math.PI*v)
    camera.lookAt(pt(focus).lerp(look,smooth(.086,.98,u)))
    camera.fov=T.MathUtils.lerp(fov,camera.fov,v)
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[9]=portrait?-.115*(1-v):0
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    camera.updateMatrixWorld()
    // Invert the map transform to render the same camera in street metres.
    localCamera.copy(camera,false)
    const pos=camera.position
    localCamera.position.set(pos.z-z,pos.y-ground,x+centre-pos.x)
    localCamera.quaternion.premultiply(localRotation)
    localCamera.updateMatrixWorld()
  }

  // Overlap the two aligned views at roof height, without a black cut.
  const composite=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const surface=new T.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false})
  composite.add(new T.Mesh(new T.PlaneGeometry(2,2),surface))
  let target
  function blend(u,render){
    const {width,height}=renderer.domElement
    if(!target){
      target=new T.WebGLRenderTarget(width,height,{colorSpace:T.SRGBColorSpace})
      surface.map=target.texture
    }
    target.setSize(width,height)
    renderer.setRenderTarget(target)
    render(localCamera)
    renderer.setRenderTarget(null)
    surface.opacity=1-smooth(.22,.74,u)
    renderer.autoClear=false
    renderer.render(composite,screen)
    renderer.autoClear=true
  }
  function release(){
    if(!target)return
    target.dispose()
    target=surface.map=null
  }
  return {approach,blend,release}
}

export function walkThrough(renderer,studioTour,jump,quick,data,camera){
  const {approach,blend,release}=studioApproach(renderer,camera,data.height)
  const btn=$('screen-action'),ticket=$('ticket'),copy=$('street-info')
  let draw,step,active
  ticket.onclick=()=>jump(streetTime(3.14))
  btn.onclick=()=>{
    if(step)jump(streetTime(step[2]??moments.find(m=>m[0]>step[0])[0]))
  }
  chapters.slice(1).forEach(([at,slug,title],i)=>{
    const el=document.createElement('button')
    const n=document.createElement('span')
    n.textContent=String(i+1).padStart(2,'0')
    el.append(n,title)
    el.onclick=()=>quick(streetTime(at))
    $('project-list').append(el)
  })
  function present(t,clock,w,h,back){
    const p=streetX(t)
    const blending=back>0&&back<.74
    if(!blending)release()
    if(!draw&&t>=DISSOLVE-.88&&back<.74)draw=createStreet(renderer,null,btn,data.street,studioTour)
    const visible=t>=DISSOLVE&&back<.74
    if(!visible){
      btn.hidden=ticket.hidden=true
      copy.style.opacity=0
      copy.inert=true
      return
    }
    if(blending)blend(back,local=>draw(p,clock,w,h,local))
    else draw(p,clock,w,h)
    step=actionSteps.find(([at])=>Math.abs(at-p)<.065)
    ticket.hidden=Math.abs(p-2)>.071
    const m=nearest(p),i=moments.indexOf(m)
    if(m!==active){
      active=m
      const dot=document.createElement('span')
      dot.className='period'
      dot.textContent='.'
      $('street-name').replaceChildren(m[2],dot)
      $('street-tag').textContent=m[3]
      $('street-copy').textContent=m[4]
    }
    const gap=Math.min(m[0]-(moments[i-1]?.[0]??0),(moments[i+1]?.[0]??(last+1))-m[0])
    const opacity=i?(1-smooth(.05,Math.min(.32,gap*.5),Math.abs(p-m[0])))*(1-smooth(0,.16,back)):0
    copy.style.opacity=opacity
    copy.inert=opacity<.15
  }
  return {approach,draw:present}
}
