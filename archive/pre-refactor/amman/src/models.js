import * as T from 'three'
import {ridges} from './identity.js'

export const HOT=0xff733b, FIRE=0xffae70, ICE=0xd9eeff, MIST=0x8caabf, DIM=0x42617b
export const NIGHT=0x07101b, DARK=0x101e2e, RUST=0x572413
const TAU=Math.PI*2
export function seeded(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
const colors=new Map()
function tone(c){
  if(!colors.has(c))colors.set(c,new T.Color(c))
  return colors.get(c)
}

// One mesh, one line buffer and one point buffer per independently moving
// assembly. Most details are too small to justify individual scene objects.
export function drafting(parent){
  const root=new T.Group()
  parent.add(root)
  const lines=[],inks=[],faces=[],surfaces=[],spots=[],lights=[]
  const vertex=(a,b,p,c,k=1)=>{
    const color=tone(c)
    a.push(...p);b.push(color.r*k,color.g*k,color.b*k)
  }
  function wire(pts,c=MIST){
    for(let j=1;j<pts.length;j++){
      vertex(lines,inks,pts[j-1],c);vertex(lines,inks,pts[j],c)
    }
  }
  function quad(a,b,c,d,t,k=1){
    for(const v of [a,b,c,a,c,d])vertex(faces,surfaces,v,t,k)
  }
  function box(x,y,z,w,h,d,t=DARK,c=MIST){
    const X=w/2,Y=h/2,Z=d/2
    const a=[[x-X,y-Y,z+Z],[x+X,y-Y,z+Z],[x+X,y-Y,z-Z],[x-X,y-Y,z-Z]]
    const b=a.map(p=>[p[0],y+Y,p[2]])
    if(t){quad(...a,t,.36);quad(...b,t,1.38)}
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      if(t)quad(a[i],b[i],b[j],a[j],t,[1,.54,.67,.77][i])
      if(c)wire([a[i],a[j],b[j],b[i]],c)
    }
  }
  function ring(x,y,z,r,c=MIST,from=0,to=TAU,plane='xz'){
    const n=Math.max(5,Math.ceil(Math.abs(to-from)*14)),a=[]
    for(let i=0;i<=n;i++){
      const t=from+(to-from)*i/n,u=Math.cos(t)*r,v=Math.sin(t)*r
      a.push(plane==='xz'?[x+u,y,z+v]:[x+u,y+v,z])
    }
    wire(a,c)
  }
  function drum(x,y,z,r,h,t=DARK,c=MIST){
    const n=56
    const pt=(i,Y)=>[x+r*Math.cos(i*TAU/n),Y,z+r*Math.sin(i*TAU/n)]
    for(let i=0;i<n;i++){
      const a=pt(i,y),b=pt(i+1,y),d=pt(i,y+h),e=pt(i+1,y+h)
      quad(a,b,e,d,t,.44+.62*Math.max(0,Math.sin(i*TAU/n+.7)))
      quad([x,y+h,z],d,e,[x,y+h,z],t,1.38)
      if(c&&i%14===0)wire([a,d],c)
    }
    if(c){ring(x,y,z,r,c);ring(x,y+h,z,r,c)}
  }
  function dot(x,y,z,c=FIRE,size=1){
    const v=tone(c)
    spots.push(x,y,z);lights.push(v.r,v.g,v.b,size)
  }
  function finish(){
    function geometry(pts,cols,n=3){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
      g.setAttribute(n===3?'color':'light',new T.Float32BufferAttribute(cols,n))
      return g
    }
    if(faces.length)root.add(new T.Mesh(geometry(faces,surfaces),new T.MeshBasicMaterial({
      vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1
    })))
    if(lines.length)root.add(new T.LineSegments(geometry(lines,inks),new T.LineBasicMaterial({vertexColors:true})))
    if(spots.length)root.add(new T.Points(geometry(spots,lights,4),new T.ShaderMaterial({
      uniforms:{alpha:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`attribute vec4 light; varying vec3 ink;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(light.a*610.*length(modelMatrix[0].xyz)/max(5.,-v.z),1.55,34.);
        ink=light.rgb;
      }`,
      fragmentShader:`varying vec3 ink;uniform float alpha;
      void main(){
        float r=length(gl_PointCoord-.5);
        float power=exp(-r*r*47.)+.27*exp(-r*r*11.);
        gl_FragColor=vec4(ink*power*1.6*alpha,1.);
      }`
    })))
    return root
  }
  return {root,box,wire,quad,ring,drum,dot,finish}
}

// Opaque housings stay occluded correctly at full brightness. Insets use
// emissive traces, with text and selectors kept outside WebGL.
export function intensity(group,alpha){
  group.visible=alpha>.002
  if(!group.visible||group.userData.alpha===alpha)return
  group.userData.alpha=alpha
  group.traverse(item=>{
    const m=item.material
    if(!m)return
    if(m.uniforms?.alpha){m.uniforms.alpha.value=alpha;return}
    const solid=alpha>.996
    if(m.transparent===solid){m.transparent=!solid;m.depthWrite=solid;m.needsUpdate=true}
    m.opacity=alpha
  })
}

function dial(parent,x,z,r,color=HOT){
  const d=drafting(parent)
  d.drum(0,0,0,r*.82,.27,NIGHT,DIM)
  d.ring(0,.31,0,r*.74,color)
  d.ring(0,.32,0,r*.58,DIM)
  for(const s of [0,Math.PI])d.ring(0,.25,0,r,color,s,s+2.1)
  for(let i=0;i<48;i++){
    const a=i*TAU/48,b=i%4?.89:.84
    d.wire([[r*.95*Math.sin(a),.26,r*.95*Math.cos(a)],[r*b*Math.sin(a),.26,r*b*Math.cos(a)]],i%4?DIM:ICE)
  }
  const wheel=d.finish()
  wheel.position.set(x,.18,z)
  return wheel
}

function identity(parent,animate){
  const g=drafting(parent)
  const wheel=dial(parent,0,0,6.84)
  animate.push(t=>wheel.rotation.y=t*.24)
  // Three glass layers echo the scanner on the studio monitor.
  for(let j=0;j<3;j++){
    const z=-2.52+j*1.27
    g.box(0,8,z,11.2,13.54,.105,j===0?NIGHT:null,[DIM,MIST,ICE][j])
    for(let k=0;k<12;k++)g.wire([[-5.1,2.5+.9*k,z+.1],[-4.79,2.5+.9*k,z+.1]],MIST)
  }
  for(const s of [-1,1])for(const h of [-1,1]){
    g.wire([[s*4.21,8+h*5.95,.25],[s*4.96,8+h*5.95,.25],[s*4.96,8+h*5.09,.25]],HOT)
    g.dot(s*5.6,8+h*6.76,.16,ICE,.73)
  }
  const line=ridges().attributes.position
  for(let i=0;i<line.count;i++){
    g.dot(14.25*line.getX(i),8+14.25*line.getY(i),.25+line.getZ(i)*12,line.getY(i)<-.032?HOT:ICE,.329)
  }
  const beam=drafting(parent)
  beam.box(0,0,1,12.83,.083,.05,HOT,null)
  for(let j=-52;j<=52;j++)beam.dot(j*.12,0,1,HOT,.69)
  for(const s of [-1,1])beam.dot(s*6.38,0,1.02,FIRE,2.2)
  const scan=beam.finish()
  animate.push(t=>scan.position.y=7.62+4.4*Math.sin(t*.92))
  g.finish()
}

function applications(parent,animate){
  const random=seeded(829)
  for(let k=0;k<3;k++){
    const g=drafting(parent)
    const w=[16.2,11.28,4.9][k],h=[10.3,8.5,8.45][k],a=-w/2,b=h/2
    g.box(0,0,0,w,h,.31,NIGHT,k===2?HOT:ICE)
    g.box(0,0,.17,w-.5,h-.5,.04,DARK,DIM)
    for(let i=0;i<3;i++)g.dot(a+.76+i*.43,b-.75,.26,i===0?HOT:MIST,.54)
    g.wire([[a+.31,b-1.39,.24],[-a-.31,b-1.39,.24]],MIST)
    if(k===0){
      for(let i=0;i<7;i++)g.box(a+2.36,2.81-i*.89,.23,2.2+random(),.28,.03,i===1?HOT:MIST,null)
      g.box(2.32,-.47,.23,9.8,6.9,.04,NIGHT,DIM)
      for(let i=0;i<3;i++)g.box(-.74+i*3,1.77,.28,2.67,1.26,.04,DARK,i===0?HOT:MIST)
      const graph=Array.from({length:18},(_,i)=>[-2+i*.5,-2.25+random()*1.35+i*.084,.3])
      g.wire(graph,HOT)
      for(const v of graph)g.dot(...v,FIRE,.38)
    }else if(k===1){
      for(let i=0;i<9;i++){
        const value=1+random()*2.79
        g.box(a+1.28+i*1.09,-1.65+value*.5,.24,.61,value,.13,i%3===0?HOT:MIST,null)
      }
      for(let i=0;i<2;i++)g.box(-1.17,-2.47-.57*i,.28,7.34,.16,.03,MIST,null)
    }else{
      g.ring(0,.63,.3,1.43,DIM,0,TAU,'xy')
      g.ring(0,.63,.35,1.43,HOT,0,4.7,'xy')
      g.wire([[-.64,.52,.4],[-.16,.04,.4],[.73,1.12,.4]],ICE)
      g.box(0,-1.83,.25,3.18,.65,.04,RUST,HOT)
      g.box(0,-3.51,.25,1.12,.09,.025,ICE,null)
    }
    const node=g.finish()
    node.position.set([-4.92,3.3,11.4][k],[8.74,6.15,5.16][k],-3.1+3.32*k)
    node.rotation.y=[.18,-.096,-.26][k]
    const base=node.position.y
    animate.push((t,f)=>{node.position.y=base+.23*Math.sin(t*.96+k*1.61)-(1-f)*(k+1)*.8})
  }
}


function link(g,parent,animate,pts,phase=0){
  const curve=new T.CurvePath()
  for(let i=1;i<pts.length;i++){
    curve.add(new T.LineCurve3(new T.Vector3(...pts[i-1]),new T.Vector3(...pts[i])))
  }
  g.wire(pts,MIST)
  g.wire(pts.map(([x,y,z])=>[x,y-.22,z]),DIM)
  const p=drafting(parent)
  p.box(0,0,0,.45,.45,.45,HOT,FIRE)
  p.dot(0,.22,.08,HOT,2.95)
  const node=p.finish()
  animate.push(t=>curve.getPoint((phase+t*.274)%1,node.position))
}

function services(parent,animate){
  const g=drafting(parent)
  const wheel=dial(parent,0,0,6.13)
  const core=drafting(parent)
  core.box(0,0,0,6.1,6.1,6.1,RUST,HOT)
  core.box(0,0,0,6.46,6.46,6.46,null,FIRE)
  for(let i=0;i<3;i++){
    core.wire([[-2.48,1.47-i*1.5,3.14],[1.86,1.47-i*1.5,3.14]],HOT)
    core.dot(1.89,1.47-i*1.5,3.17,FIRE,.98)
    core.box(3.12,0,-1.45+1.46*i,.035,3.84,.35,HOT,null)
  }
  const cube=core.finish()
  for(let i=0;i<6;i++){
    const side=i%2===0?1:-1,k=i>>1
    const x=side*[9,13.26,10.45][k],z=[-4.46,0,4.46][k],y=[9.59,5.31,2.17][k]
    g.box(x,.42,z,3.84,.37,3.78,DARK,MIST)
    g.wire([[x,.7,z],[x,y,z]],DIM)
    g.box(x,y,z,3.1,2.32,2.92,DARK,ICE)
    g.box(x,y+.08,z,3.17,.58,2.98,NIGHT,HOT)
    for(let j=0;j<3;j++)g.dot(x-.79+.73*j,y+.1,z+1.54,FIRE,.57)
    const path=[[0,6.54,0],[0,6.54,z],[side*5.72,6.54,z],[side*5.72,y,z],[x,y,z]]
    link(g,parent,animate,i%2?path.reverse():path,i*.161)
  }
  animate.push(t=>{
    cube.position.y=6.54+.36*Math.sin(t)
    cube.rotation.y=-.45+.14*Math.sin(t*.66)
    wheel.rotation.y=t*.29
  })
  g.finish()
}

function data(parent,animate){
  const g=drafting(parent)
  for(const i of [-1,0,1]){
    const x=10.3*i,z=i===0?-1.04:1.92,r=i===0?4.26:2.68
    const base=dial(parent,x,z,r*1.36,i===0?HOT:MIST)
    animate.push(t=>base.rotation.y=t*.26)
    const count=i===0?4:i<0?3:2
    for(let j=0;j<count;j++){
      const y=.86+j*(i===0?2.94:2.43),h=i===0?2.32:1.93
      const key=j===(i===0?2:0)
      g.drum(x,y,z,r,h,key?RUST:DARK,key?FIRE:ICE)
      g.ring(x,y+h-.31,z,r+.016,key?HOT:MIST)
      g.ring(x,y+.33,z,r+.016,key?HOT:DIM)
      for(let a=0;a<24;a++){
        const q=a*TAU/24
        g.dot(x+Math.sin(q)*(r+.07),y+.78,z+Math.cos(q)*(r+.07),a%4===0?FIRE:MIST,.49)
      }
      if(j===count-1)for(let a=0;a<3;a++)g.ring(x,y+h+.018,z,r*(.73-a*.13),a===0?HOT:DIM)
    }
    if(i!==0){
      const path=[[x,4.02,z],[6.9*i,4.02,z],[6.9*i,8.1,z],[6.9*i,8.1,-1.04],[0,8.1,-1.04]]
      link(g,parent,animate,i<0?path:path.reverse(),i<0?.14:.63)
    }
  }
  g.finish()
}

function infrastructure(parent,animate){
  const g=drafting(parent),random=seeded(842),blink=drafting(parent)
  for(let j=0;j<3;j++){
    const x=-10+j*5.56,y=.36,z=-1.15
    g.box(x,7.23,z,5.22,13.74,5.4,NIGHT,MIST)
    g.box(x,7.26,z,4.83,13.24,5.6,DARK,DIM)
    for(let i=0;i<11;i++){
      const h=y+.99+i*1.12
      g.box(x,h,1.84,4.38,.94,.48,NIGHT,i%4===0?MIST:DIM)
      for(let u=-1;u<=1;u+=2)g.box(x+u*1.98,h,2.17,.092,.52,.14,ICE,null)
      for(let u=0;u<7;u++)g.box(x-1.55+.256*u,h,2.105,.122,.52,.06,0x3c5163,null)
      for(let u=0;u<3;u++)(random()>.69?blink:g).dot(x+1.54-u*.39,h,2.14,u===0?HOT:ICE,.52)
    }
    for(const s of [-1,1])g.wire([[x+s*2.47,.9,1.79],[x+s*2.47,13.6,1.79]],j===1?HOT:MIST)
  }
  for(let j=0;j<3;j++){
    const p=drafting(parent)
    p.box(0,0,0,7.4,2.93,4.4,j===2?RUST:DARK,j===2?HOT:ICE)
    for(let k=0;k<14;k++)p.box(-3.25+k*.5,0,2.21,.144,2.37,.082,j===2?HOT:MIST,null)
    p.box(3.72,0,0,.04,2.54,3.98,null,MIST)
    const node=p.finish()
    node.position.set(9.37,2.07+3.24*j,1.36)
    if(j===2)animate.push(t=>node.position.y=10.42+.81*Math.sin(t*1.12))
  }
  const leds=blink.finish()
  animate.push(t=>leds.visible=Math.sin(7*t)>.03)
  g.finish()
}

function monitor(parent,animate){
  const g=drafting(parent)
  g.box(0,7,-2,25.7,12,.32,NIGHT,MIST)
  for(let n=0;n<23;n++)g.wire([[-11+n,2,-1.76],[-11+n,11.96,-1.76]],0x243950)
  for(let i=0;i<11;i++)g.wire([[-11,2+i,-1.76],[11,2+i,-1.76]],i===5?MIST:0x293d51)
  const pulse=x=>7+Math.sin(x*2.27)*.14+1.16*Math.exp(-Math.pow(x+1,2)*6)-
    1.92*Math.exp(-Math.pow(x+.48,2)*20)+4.91*Math.exp(-x*x*15)-
    3.84*Math.exp(-Math.pow(x-.42,2)*16)+1.52*Math.exp(-Math.pow(x-1.56,2)*3)
  const pts=Array.from({length:351},(_,i)=>{
    const x=-11+i*22/350;return [x,pulse(x-7*Math.round(x/7)),-1.42]
  })
  g.wire(pts,HOT)
  g.wire(pts.map(([x,y,z])=>[x,y+.091,z]),FIRE)
  for(let j=0;j<351;j+=2)g.dot(...pts[j],HOT,.56)
  const sweep=drafting(parent)
  sweep.dot(0,0,0,FIRE,2.54)
  const dot=sweep.finish()
  const bars=[]
  for(let j=0;j<29;j++){
    const b=drafting(parent)
    b.box(0,.5,0,.55,1,1.38,j%6===0?RUST:DARK,j%6===0?HOT:MIST)
    const node=b.finish()
    node.position.set(-11.24+.803*j,.28,3.15)
    bars.push(node)
  }
  animate.push(t=>{
    dot.position.set(...pts[Math.floor((t*.194+.5)%1*350)])
    bars.forEach((node,i)=>node.scale.y=.76+2.24*Math.pow(Math.sin(i*.43+t*.92),2)+.9*Math.sin(i*7+t)**2)
  })
  g.finish()
}

function neural(parent,animate){
  const g=drafting(parent),wheel=dial(parent,0,0,7.46)
  const random=seeded(782),sphere=drafting(parent),nodes=[]
  for(let i=0;i<162;i++){
    const a=2.399963*i,y=1-2*(i+.5)/162,r=Math.sqrt(1-y*y)
    const v=new T.Vector3(r*Math.cos(a),y,r*Math.sin(a)).multiplyScalar(6.97*(.83+.17*random()))
    nodes.push(v)
    sphere.dot(...v.toArray(),i%5===0?FIRE:ICE,i%5===0?1.87:.94)
  }
  for(const [i,a] of nodes.entries()){
    const near=nodes.filter(b=>a!==b).sort((x,y)=>a.distanceToSquared(x)-a.distanceToSquared(y))
    for(const b of near.slice(0,4))if(a.y<b.y)sphere.wire([a.toArray(),b.toArray()],i%6===0?HOT:DIM)
    if(i%7===0)sphere.wire([a.toArray(),[0,0,0]],i%2===0?MIST:HOT)
  }
  for(let i=0;i<2600;i++){
    const p=new T.Vector3(random()-.5,random()-.5,random()-.5).normalize()
    p.multiplyScalar(random()<.54?6.94:random()**2*4.51)
    sphere.dot(...p.toArray(),p.length()<4.52?HOT:MIST,.21+.21*random())
  }
  sphere.dot(0,0,0,FIRE,4)
  const net=sphere.finish()
  net.position.y=8.56
  for(const s of [-1,1]){
    const n=drafting(parent)
    n.ring(0,0,0,8.63,MIST,0,TAU*.89)
    n.ring(0,0,0,8.78,HOT,2,3.48)
    n.dot(8.63,0,0,FIRE,1.18)
    const ring=n.finish()
    ring.position.y=8.56
    ring.rotation.z=s*.54
    animate.push(t=>ring.rotation.y=s*(.21*t+.35))
  }
  animate.push(t=>{net.rotation.y=.18*t;net.rotation.x=.12*t;wheel.rotation.y=-.26*t})
  g.finish()
}

// Architecture is its own model, with a gateway, services and storage nodes.
function architecture(parent,animate){
  const g=drafting(parent)
  function module(x,y,z,r,accent){
    const tone=accent?HOT:ICE
    g.box(x,y,z,r,r,r,accent?RUST:DARK,tone)
    g.box(x,y,z,r+.35,r+.35,r+.35,null,accent?FIRE:DIM)
    for(let j=-1;j<=1;j++)g.wire([[x-r*.33,y+j*r*.19,z+r*.51],[x+r*.33,y+j*r*.19,z+r*.51]],tone)
    g.dot(x+r*.31,y+r*.31,z+r*.56,tone,.81)
  }
  module(0,12,0,4.75,true)
  for(const side of [-1,1]){
    module(8.58*side,8.1,-1.42,3.68,false)
    link(g,parent,animate,[[0,12,0],[side*8.58,12,0],[side*8.58,12,-1.42],[side*8.58,8.1,-1.42]],side<0?.05:.37)
    for(let i=0;i<2;i++){
      const x=side*(4.8+i*7.22),z=i?-1.8:2.42
      link(g,parent,animate,[[side*8.58,8.1,-1.42],[side*8.58,4.65,-1.42],[x,4.65,-1.42],[x,4.65,z],[x,2.4,z]],i*.46+(side>0?.23:0))
      for(let j=0;j<3;j++)g.drum(x,.21+j*.84,z,1.94,.67,DARK,j===1?HOT:MIST)
    }
  }
  g.finish()
}

export function model(parent,i){
  const root=new T.Group(),animate=[]
  parent.add(root)
  ;[architecture,identity,applications,services,data,infrastructure,monitor,neural][i](root,animate)
  return {root,animate}
}
