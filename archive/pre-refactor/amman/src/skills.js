import * as T from 'three'
import {smooth} from './city.js'
import {SKILLS,crossingAt,cityStops,cityRoutes} from './experience.js'
import {buildCrossing,mapScale} from './crossing.js'
import {model,drafting,intensity,seeded,HOT,ICE,MIST,DIM} from './models.js'
import {digitalBrain} from './brain.js'
import {moments} from '../street-preview/street.js'
import {chapters} from '../street-preview/route.js'

export const skills=[
  ['architecture','Architecture','System Architecture','Microservices, Multi-Tenancy, API Gateway','I define which service owns each part of a request and where a seller’s permissions are checked.'],
  ['identity','Identity','Identity & Access Management','OAuth, SSO, JWT, RBAC','I separate account verification from application permissions so several apps can share sign-in.'],
  ['applications','Applications','Application Engineering','TypeScript, React, Next.js, TanStack','I build tools that let a calisthenics coach plan a training week and adjust individual exercises in each round.'],
  ['apis','APIs','API & Service Development','Node.js, NestJS, Python, C++, Golang','I build services that handle operations like opening a session or checking access to a shared account.'],
  ['data','Data','Data Engineering & Storage','PostgreSQL, MongoDB, Redis, MinIO','I model connected records so a delivery, a returned bottle and a payment stay traceable.'],
  ['infrastructure','Infrastructure','Infrastructure & Deployment','Docker, Linux, Coolify, CI/CD','I run containerized services, verify their health endpoints and check connections between them.'],
  ['reliability','Reliability','Performance & Reliability','Caching, Logging, Error Handling, Optimization','I trace failures through the logs and batch database writes when several records can be saved together.'],
  ['automation','Automation','AI Integration & Automation','AI APIs, Automated Workflows, AI Agents','I connect assistants to focused tasks, from routing a question to looking up the right information.']
]
export {SKILLS}
const GAP=.56
export const levels=skills.map((_,i)=>+(SKILLS+(i+1)*GAP).toFixed(2))
export const AI=levels.at(-1),DISSOLVE=+(AI+.94).toFixed(2)
export const streetTime=x=>+(DISSOLVE+x*.5).toFixed(4)
export const streetStops=moments.map(([x])=>streetTime(x))
// Fade directly through the brain. The Projects link lands above the avenue.
export const PROJECTS=streetStops[1]
export const CITY_END=streetStops.at(-1),LANDING=21.48,END=LANDING+1
export const stops=[...cityStops,SKILLS,...levels,...streetStops.slice(1),END]
export const routes=[...cityRoutes,'skills',...skills.map(s=>s[0]),'projects',
  ...moments.slice(2).map(([x,title])=>chapters.find(([at])=>x===at)?.[1]??title.toLowerCase().replaceAll(' ','-')),'contact']
const lerp=T.MathUtils.lerp

// Each leg leaves one area, reveals the whole brain and enters the next.
// A shortcut substitutes its two endpoints for the normal adjacent pair.
export function selection(t,shortcut){
  const at=Math.max(0,Math.min(8,(t-SKILLS)/GAP))
  let a=Math.floor(at)-1,b=Math.min(7,a+1),f=at-Math.floor(at)
  if(shortcut?.brain&&t>shortcut.start&&t<shortcut.end){
    a=shortcut.a;b=shortcut.b;f=(t-shortcut.start)/(shortcut.end-shortcut.start)
  }
  const outgoing=t>=AI
  const index=outgoing?7:(a<0||f>=.5?b:a)
  const leg=outgoing?1-(t-AI)/.38:a<0?f:Math.abs(f-.5)*2
  const heat=smooth(.025,.36,leg)
  const zoom=smooth(.224,.91,leg)
  const inside=smooth(.425,.87,zoom)
  const presence=smooth(.861,.976,crossingAt(t))*(1-smooth(AI+.21,AI+.388,t))
  const overview=presence*(1-smooth(.03,.245,a<0?f:at))
  const copy=presence*smooth(.49,.821,leg)
  return {index,zoom,heat,inside,presence,copy,overview}
}

function backdrop(scene){
  const veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:false,
    uniforms:{fade:{value:0}},
    vertexShader:`varying vec2 p;
    void main(){p=position.xy; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 p; uniform float fade;
    void main(){
      float bloom=exp(-2.1*dot(p-vec2(.43,.05),p-vec2(.43,.05)));
      gl_FragColor=vec4(vec3(.016,.026,.043)+bloom*vec3(.027,.055,.082),fade);
    }`
  }))
  veil.frustumCulled=false
  veil.renderOrder=-1000
  scene.add(veil)
  return veil.material.uniforms.fade
}

// A sparse field of small neurons stays behind the selected object.
function signals(parent){
  const cloud=drafting(parent),rand=seeded(4889)
  for(let i=0;i<1400;i++){
    const a=rand()*Math.PI*2,d=14+rand()*96
    cloud.dot(d*Math.cos(a),d*Math.sin(a),-rand()*80,rand()>.88?HOT:MIST,.19+rand()*.33)
  }
  for(let j=0;j<48;j++){
    const a=j*2.39996,r=22+rand()*43,x=Math.cos(a)*r,y=Math.sin(a)*r,z=-17-rand()*61
    cloud.dot(x,y,z,j%5?ICE:HOT,1.12+rand()*1.4)
    for(let k=0;k<5;k++){
      const theta=a+rand()*5.6
      const pt=[x+Math.cos(theta)*9,y+Math.sin(theta)*9,z+rand()*15]
      cloud.wire([[x,y,z],pt,[pt[0]+Math.cos(theta+.45)*7,pt[1]+Math.sin(theta+.45)*7,z+6]],k===0?DIM:0x283f54)
      cloud.dot(...pt,k===0?HOT:MIST,.58)
    }
  }
  return cloud.finish()
}

export function buildSkills(mapCamera,data,anatomy){
  const camera=new T.PerspectiveCamera(32,1,.16,2000)
  const layer=new T.Scene(),sky=new T.Scene(),base=new T.Group(),fade=backdrop(sky)
  layer.add(base)
  const brain=digitalBrain(base,anatomy)
  const crossing=buildCrossing(layer,data,brain.points)
  const field=signals(layer)
  const rig=new T.Group()
  layer.add(rig)
  const objects=skills.map((_,i)=>model(rig,i))
  const target=new T.Vector3(),dir=new T.Vector3(),point=new T.Vector3()
  const widths=[31,20,31,34,32,33,32,23]
  const offsets=[-.28,-.21,.14,-.34,.32,-.27,.19,-.28]
  const centers=[7.12,7.61,7.73,6.1,6.48,7.02,6.86,8.24]
  const pins=[...document.querySelectorAll('#cortex button')]

  function draw(t,vertical,view,clock,shortcut,hint,resolution){
    const state=selection(t,shortcut)
    const {index,heat,zoom,inside,overview}=state
    const u=crossingAt(t)
    const detail=view.detail*(1-smooth(.018,.098,u))
    crossing(u,clock)
    fade.value=smooth(.478,.65,u)
    if(u<=.43)return detail
    const aspect=camera.aspect=mapCamera.aspect
    const formation=smooth(.727,.942,u)
    const departure=smooth(AI+.278,DISSOLVE-.051,t)
    const transition=smooth(.13,.89,departure)
    const pulse=smooth(AI+.206,AI+.657,t)
    const open=smooth(.559,.936,u)
    const angle0=lerp(view.yaw,-.217,smooth(.554,.958,u))
    const focal=brain.foci[index]
    const aim=smooth(.035,.88,zoom+.2*heat)
    const yaw=Math.atan2(focal.x,Math.max(focal.z,7))*.72
    const elevation=Math.atan2(focal.y,Math.hypot(focal.x,focal.z))*.69
    const movement=.145*Math.sin(clock*.29)+.28*Math.sin(Math.PI*formation)
    let angle=lerp(angle0+movement*open,yaw,aim)
    let pitch=lerp(lerp(view.pitch,.213+.063*Math.sin(.25*clock)*open,open),elevation,aim)
    const wide=Math.max(vertical?129:70,54/(aspect*(vertical?.835:.449)))
    const size=lerp(view.size*mapScale,wide,open)
    const dx=lerp(view.dx,vertical?0:.215,open)*(1-transition)
    const dy=lerp(view.dy,vertical?.204:0,open)*(1-transition)
    target.copy(focal).multiplyScalar(smooth(0,.65,zoom))
    camera.rotation.set(-pitch,angle,0,'YXZ')
    camera.near=.08
    camera.fov=lerp(mapCamera.fov,32,open)
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[8]=-2*dx
    camera.projectionMatrix.elements[9]=-2*dy
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    const lens=2*Math.tan(camera.fov*Math.PI/360)
    const outer=size/lens
    const distance=Math.exp(lerp(Math.log(outer),Math.log(4.7),zoom))
    dir.set(0,0,1).applyQuaternion(camera.quaternion)
    camera.position.copy(target).addScaledVector(dir,distance)
    camera.updateMatrixWorld()

    const alpha=formation*(1-smooth(.42,.81,zoom))
    brain.update(alpha,hint>=0&&overview>.35?hint:index,Math.max(heat,hint>=0&&overview>.35?.88:0),clock,pulse,resolution)
    if(overview>.001){
      pins.forEach((pin,i)=>{
        point.copy(brain.foci[i]).project(camera)
        pin.style.left=(point.x+1)*50+'%'
        pin.style.top=(1-point.y)*50+'%'
      })
    }
    // Each graphic sits behind the selected point, on the axis of entry.
    const width=Math.max(vertical?54:27.5,widths[index]/(aspect*(vertical?.815:.433)))
    rig.position.copy(focal).addScaledVector(dir,-10)
    rig.quaternion.copy(camera.quaternion)
    rig.rotateX(.264+.065*(1-zoom))
    rig.rotateY(offsets[index]+(1-zoom)*.87+Math.sin(clock*.34)*.076)
    rig.scale.setScalar(lens*14.7/width)
    rig.visible=inside>.001
    objects.forEach(({root,animate},i)=>{
      intensity(root,i===index?inside:0)
      if(root.visible){
        root.position.y=-centers[i]
        for(const tick of animate)tick(clock,inside)
      }
    })
    field.position.copy(target)
    field.quaternion.copy(camera.quaternion)
    field.rotateZ(clock*.009)
    intensity(field,formation*(.39+.61*inside)*(1-transition))
    return detail
  }
  function render(renderer,scene,t){
    if(crossingAt(t)<=.43){renderer.render(scene,mapCamera);return}
    if(fade.value<1)renderer.render(scene,mapCamera)
    else renderer.clear()
    renderer.autoClear=false
    renderer.render(sky,camera)
    renderer.clearDepth()
    renderer.render(layer,camera)
    renderer.autoClear=true
  }
  return {draw,render,base,layer,brain,camera}
}
