import * as T from 'three'
import {gsap} from 'gsap'
import {anatomy,digitalBrain} from '../src/brain.js'
import {drafting,seeded,HOT,MIST} from '../src/models.js'
import {projects,details} from './details.js'
import {scenes,views} from './scene.js'

const $=id=>document.getElementById(id),stage=$('stage'),canvas=stage.querySelector('canvas')
const test=stage.dataset.test,inline=stage.hasAttribute('data-inline')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const all=$('directory'),detail=$('detail'),num=n=>String(n).padStart(2,'0')
const part=test?.split(':')||[]
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const address=i=>i<0?'skills':projects[i].name.toLowerCase().replaceAll(' ','-')
const fromURL=()=>location.hash==='#skills'?-1:Math.max(0,projects.findIndex((p,i)=>'#'+address(i)===location.hash))
let current=test?+part[0]:inline?0:fromURL(),clock=0,anim,mouse=0,initialized=false
const buttons=[]
for(const [i,p] of projects.entries()){
  const nav=document.createElement('button')
  nav.textContent=num(i+1)
  nav.setAttribute('aria-label',p.name);nav.title=p.name
  nav.onclick=()=>go(i)
  $('numbers').append(nav)
  buttons.push(nav)
  const item=document.createElement('button')
  const tag=document.createElement('span');tag.textContent=num(i+1)
  item.append(tag,p.name);item.onclick=()=>{all.close();go(i)}
  all.querySelector('nav').append(item)
}
function title(i){
  const p=projects[i]||{name:'Skills',type:'From ideas to products',intro:'Follow a pulse from the digital brain into eight projects.'}
  $('number').textContent=i<0?'Engineering':'Project '+num(i+1)+' / 08'
  const end=document.createElement('span');end.textContent='.'
  $('title').replaceChildren(p.name,end)
  $('title').style.setProperty('--chars',Math.max(7,p.name.length))
  $('type').textContent=p.type
  $('intro').textContent=p.intro
  $('enter').firstChild.textContent=i<0?'Explore projects ':'Explore project '
  $('stamp').textContent=i<0?'Skills':views[i]?.[4]||p.kind
  $('counter').innerHTML=i<0?'Skills':'<b>'+num(i+1)+'</b> / 08'
  buttons.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)))
  if(!inline&&!test)try{history.replaceState(null,'','#'+address(i))}catch{}
}
title(current)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.2,530)
const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true})
const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  depthTest:false,depthWrite:false,uniforms:{center:{value:new T.Vector2(.71,.5)}},
  vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 p;uniform vec2 center;void main(){vec2 q=p-center;gl_FragColor=vec4(vec3(.018,.027,.047)+vec3(.042,.103,.151)*exp(-dot(q,q)*10.),1.);}'
}))
sky.renderOrder=-20;sky.frustumCulled=false;scene.add(sky)
const random=seeded(51876)
const particles=drafting(scene)
for(let j=0;j<1550;j++){
  const x=random()*151-80,y=random()*97-45,z=-random()*60-11
  particles.dot(x,y,z,random()>.88?HOT:MIST,random()*.72+.25)
}
const stars=particles.finish()
let vertical=false,width=0,height=0
function resize(){
  width=stage.clientWidth;height=stage.clientHeight
  if(!width||!height)return
  vertical=width/height<=1||width<=650&&height>480
  sky.material.uniforms.center.value.set(vertical?.5:.71,vertical?.73:.5)
  stage.style.setProperty('--half',stage.getBoundingClientRect().top+height/2+'px')
  stage.style.setProperty('--cap',height*.94+'px')
  renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(2400000/(width*height))))
  renderer.setSize(width,height,false)
  camera.aspect=width/height
  camera.position.z=35/(2*Math.tan(16*Math.PI/180))
  camera.updateProjectionMatrix()
  camera.projectionMatrix.elements[8]=vertical?0:-.423
  camera.projectionMatrix.elements[9]=vertical?-(height<695?.464:.445):-.012
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  camera.updateMatrixWorld()
  if(initialized)draw()
}
resize()
new ResizeObserver(resize).observe(stage)
let brain
const art=new Map()
function make(i){
  if(art.has(i))return art.get(i)
  const root=new T.Group()
  scene.add(root)
  let tick
  if(i===-1)tick=()=>{}
  else tick=(scenes[i]||scenes[0])(root)
  // The same screen-space dissolve is applied to all materials in the
  // assembly. Its geometry and depth remain intact as the spark passes.
  const visibility={value:1}
  if(i>=0)root.traverse(obj=>{
    const m=obj.material
    if(!m)return
    m.customProgramCacheKey=()=> 'project-fade'
    m.onBeforeCompile=shader=>{
      shader.uniforms.uReveal=visibility
      shader.fragmentShader='uniform float uReveal;\n'+shader.fragmentShader.replace(/void main\s*\(\s*\)\s*\{/,
        'void main(){ if(uReveal<1. && fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>uReveal)discard;')
    }
  })
  const state={root,tick,i,visibility}
  art.set(i,state)
  return state
}
function place(i,t,alpha=1,turn=0){
  const {root,tick,visibility}=make(i)
  visibility.value=alpha
  const [pitch,yaw,fitX,fitY]=views[i]||[.2,-.2,58,56]
  const w=fitX/((vertical?.858:.48)*camera.aspect)
  const h=fitY/(vertical?.41:.724)
  root.scale.setScalar(35/Math.max(w,h))
  root.rotation.set(pitch,yaw+Math.sin(t*.43)*.104+mouse*.19+turn,0,'XYZ')
  root.visible=alpha>.001
  if(i<0)brain?.update(alpha,3,.12,t,turn*2,canvas.height*root.scale.x)
  else tick(t)
  root.updateMatrixWorld(true)
  return root
}

// Sample the geometry in world space, including the pose of each animated part.
const count=23000,origin=new Float32Array(3*count),goal=new Float32Array(3*count)
const morph=new T.BufferGeometry()
morph.setAttribute('position',new T.BufferAttribute(origin,3))
morph.setAttribute('dest',new T.BufferAttribute(goal,3))
const progress={value:0}
const stream=new T.Points(morph,new T.ShaderMaterial({
  uniforms:{phase:progress},blending:T.AdditiveBlending,depthWrite:false,transparent:true,
  vertexShader:`attribute vec3 dest;uniform float phase;varying vec3 light;
    void main(){
      float k=fract(sin(dot(position,vec3(4.22,11.144,52.779)))*2683.155);
      float u=smoothstep(k*.19,.78+.22*k,phase);
      float wave=sin(3.14159265*u);
      vec3 p=mix(position,dest,u);
      float a=k*53.+u*5.;
      vec3 motion=vec3(cos(a)*4.8,sin(a)*6.,sin(k*43.)*12.);
      p=mix(p,vec3(p.x*.64,p.y*.44,p.z*.5),wave);
      p+=motion*(.37+k)*wave;
      p.x-=wave*(4.+sin(u*6.283)*3.8);
      p.y+=wave*cos(u*6.283)*1.4;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      gl_PointSize=1.35+1.21*k+wave*.72;
      light=mix(vec3(.53,.72,.9),vec3(1.,.31,.064),step(.57,k));
      light*=smoothstep(.0,.13,phase)*(1.-smoothstep(.82,1.,phase))*(.40+.37*k);
    }`,
  fragmentShader:`varying vec3 light;void main(){
    gl_FragColor=vec4(light*(1.-smoothstep(.056,.51,length(gl_PointCoord-.5))),1.);
  }`
}))
stream.visible=false;stream.frustumCulled=false
scene.add(stream)
// A moving front of light travels along one curve, pulling the camera
// out of the brain before the rest of the points resolve into a project.
const rayGeometry=new T.BufferGeometry()
rayGeometry.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:2160},(_,k)=>k%3===0?Math.floor(k/3)/720:random()),3))
const ray=new T.Points(rayGeometry,new T.ShaderMaterial({
  uniforms:{phase:progress},blending:T.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true,
  vertexShader:`uniform float phase;varying vec3 glow;
    void main(){
      float tail=position.x;
      float h=clamp(phase*1.15-.05-tail*.26,0.,1.);
      float crest=sin(3.14159*h);
      vec3 p=vec3(-11.*sin(6.283*h)*crest,3.-7.*crest+5.*sin(h*9.424)*crest,19.*crest);
      p+=(position.yzx-.5)*vec3(1.9,2.8,2.1)*tail;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      gl_PointSize=2.2+9.*pow(1.-tail,6.);
      glow=vec3(1.,.255,.046)*pow(1.-tail,2.)*smoothstep(.05,.18,phase)*(1.-smoothstep(.68,.91,phase));
    }`,
  fragmentShader:`varying vec3 glow;
    void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(glow*exp(-r*r*36.),1.);}`
}))
ray.frustumCulled=false;ray.visible=false;ray.renderOrder=10
scene.add(ray)
function capture(i,t,dest){
  const root=place(i,t),meshes=[]
  let sum=0
  if(i<0){
    if(brain)meshes.push({attr:brain.points,matrix:root.matrixWorld,end:sum=brain.points.count})
  }else root.traverse(obj=>{
    if(!obj.geometry||obj.userData.skip||obj.isMesh&&obj.geometry.attributes.position.count>18000)return
    const attr=obj.geometry.attributes.position
    if(obj.isMesh&&root===art.get(0)?.root)return
    sum+=attr.count*(obj.isLineSegments?.45:1)
    meshes.push({attr,matrix:obj.matrixWorld,end:sum})
  })
  const v=new T.Vector3(),other=new T.Vector3()
  let meshIndex=0
  for(let k=0;k<count;k++){
    while(meshIndex<meshes.length-1&&k/count*sum>=meshes[meshIndex].end)meshIndex++
    const item=meshes[meshIndex]
    if(!item)continue
    const {attr,matrix}=item
    const j=Math.floor(random()*attr.count)
    v.fromBufferAttribute(attr,j)
    if(!attr.isInterleavedBufferAttribute&&j+1<attr.count&&attr.count<9500&&i!==0&&i!==-1){
      const a=j%2===0?j+1:j-1
      v.lerp(other.fromBufferAttribute(attr,a),random())
    }
    v.applyMatrix4(matrix).toArray(dest,k*3)
  }
  root.visible=false
}
let transit
const copy=stage.querySelector('.copy')
function draw(){
  for(const s of art.values())s.root.visible=false
  stream.visible=ray.visible=false
  camera.position.set(0,0,35/(2*Math.tan(16*Math.PI/180)))
  let light=1
  if(transit){
    const {a,b,u,time}=transit
    const wave=Math.sin(Math.PI*u)
    camera.position.z-=wave*(a<0?10:4.5)
    camera.position.x-=wave*(vertical?1.8:7.6)
    camera.position.y=wave*Math.cos(u*6.28)*2.
    ray.visible=a<0
    if(u<.34)place(a,time,1-smooth(.012,.34,u),u*.32)
    if(u>.64)place(b,time,smooth(.64,1,u),(u-1)*.4)
    light=1-smooth(.01,.31,u)+smooth(.63,.97,u)
    stream.visible=true
    progress.value=u
    if(current!==b&&u>.46){current=b;title(b)}
  }else{
    place(current,clock)
  }
  copy.style.opacity=light
  stars.rotation.z=clock*.006
  renderer.render(scene,camera)
}
function stop(){
  anim?.kill();anim=undefined;transit=undefined
}
function go(i,instant=false){
  if(i>7)i=0
  if(i< -1)i=7
  if(!initialized||i<0&&!brain)return
  stop()
  if(instant||reduce.matches||current===i){
    current=i;title(i);draw();return
  }
  const a=current,b=i
  capture(a,clock,origin);capture(b,clock,goal)
  morph.attributes.position.needsUpdate=true;morph.attributes.dest.needsUpdate=true
  transit={a,b,u:0,time:clock}
  anim=gsap.to(transit,{u:1,duration:a<0?2.36:1.25,ease:'sine.inOut',onUpdate:draw,onComplete(){
    transit=null;anim=null;draw()
  }})
}
function play(){
  if(!brain||!initialized)return
  stop();current=-1;title(current);draw()
  if(!reduce.matches)anim=gsap.delayedCall(.82,()=>go(0))
}
$('replay').onclick=play
stage.querySelector('.brand').onclick=()=>go(-1,true)
$('prev').onclick=()=>go(current-1)
$('next').onclick=()=>go(current+1)
$('list').onclick=()=>{stop();draw();all.showModal()}
$('enter').onclick=()=>{if(current<0){go(0);return}stop();draw();details(current)}
$('more').onclick=()=>{detail.close();go(current+1)}
for(const d of [all,detail]){
  for(const b of d.querySelectorAll('.close'))b.onclick=()=>d.close()
  d.addEventListener('click',e=>{
    const r=d.getBoundingClientRect()
    if(e.target===d&&(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))d.close()
  })
}
window.addEventListener('keydown',e=>{
  if(all.open||detail.open||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.key==='Escape'){stop();draw();return}
  const key=['ArrowDown','ArrowRight','PageDown'].includes(e.key)?1:['ArrowUp','ArrowLeft','PageUp'].includes(e.key)?-1:0
  if(key&&!e.repeat){e.preventDefault();go(current+key)}
  if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?-1:7,true)}
})
let wheel=0,last=0,down
stage.addEventListener('wheel',e=>{
  if(e.ctrlKey||all.open||detail.open)return
  const d=e.deltaY
  if(!d||(inline&&((current===-1&&d<0)||(current===7&&d>0))))return
  e.preventDefault()
  const now=performance.now()
  if(now-last>250||d*wheel<0)wheel=0
  last=now
  if(transit)return
  wheel+=d*(e.deltaMode===1?18:1)
  if(Math.abs(wheel)>=48){go(current+Math.sign(wheel));wheel=0}
},{passive:false})
stage.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'&&!reduce.matches)mouse=clamp((e.clientX-stage.getBoundingClientRect().left)/width)*2-1
})
stage.addEventListener('pointerleave',()=>mouse=0)
stage.addEventListener('touchstart',e=>{down=e.touches.length===1?e.touches[0]:undefined},{passive:true})
stage.addEventListener('touchmove',e=>{
  if(!down||all.open||detail.open)return
  const dx=down.clientX-e.touches[0].clientX,dy=down.clientY-e.touches[0].clientY,d=Math.abs(dx)>Math.abs(dy)?dx:dy
  if(Math.abs(d)>10)e.preventDefault()
  if(Math.abs(d)>55){down=null;go(current+Math.sign(d))}
},{passive:false})
let stamp=0
function init(){
  initialized=true;clock=Number(part[1])||0;draw()
  if(part[2]==='open')details(current)
  if(!test)gsap.ticker.add((t,dt)=>{
    if(document.hidden||all.open||detail.open||transit||reduce.matches||t-stamp<.022)return
    clock+=Math.min(.07,t-stamp);stamp=t
    draw()
  })
}
if(current>=0)init()
anatomy().then(data=>{
  brain=digitalBrain(make(-1).root,data)
  if(!initialized)init()
  else if(current!==-1)art.get(-1).root.visible=false
  if(part[2]==='burst'){
    const target=current
    current=-1;capture(-1,0,origin);capture(target,0,goal)
    morph.attributes.position.needsUpdate=true;morph.attributes.dest.needsUpdate=true
    transit={a:-1,b:target,u:Number(part[1]),time:0}
    draw()
  }
})
