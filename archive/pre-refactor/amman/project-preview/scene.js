import * as T from 'three'
import {drafting,seeded,HOT,ICE,DIM,MIST,NIGHT,DARK,RUST,FIRE} from '../src/models.js'
import {ridges} from '../src/identity.js'
import {athlete} from './athlete.js'
const TAU=Math.PI*2

function running(parent){
  const update=athlete(parent)
  const track=drafting(parent),sparks=drafting(parent),rand=seeded(92)
  for(let i=-4;i<=4;i++){
    const z=i*3.7
    track.wire([[-28,-11.74,z],[22,-11.74,z]],i===1?HOT:0x294259)
    for(let j=-30;j<37;j+=3)track.wire([[j,-11.76,z],[j,-11.76,z+.57]],i===1?FIRE:DIM)
  }
  for(let i=0;i<260;i++){
    const x=rand()*49-27,z=rand()*20-10
    sparks.dot(x,-11.65,z,rand()<.5?HOT:ICE,rand()*.51+.23)
  }
  for(let i=0;i<480;i++){
    const x=-rand()*18,y=rand()*18-10,z=rand()*6-3
    track.dot(x,y,z,rand()<.32?HOT:DIM,.23+rand()*.32)
    if(i%13===0)track.wire([[x-1-rand()*6,y,z],[x,y,z]],i%3===0?0xa64522:0x30495d)
  }
  track.finish().children.forEach(n=>n.userData.skip=true)
  const moving=sparks.finish();moving.children.forEach(n=>n.userData.skip=true)
  return t=>{update(t);moving.position.x=-(t*41%10)}
}


function at(parent,x,y,z){
  const n=new T.Group()
  parent.add(n);n.position.set(x,y,z);return n
}

function identity(parent){
  const g=drafting(parent),locks=[],rand=seeded(784)
  for(let i=0;i<5;i++){
    const r=9.4+.45*i
    g.ring(0,0,-2,r,i===1?HOT:DIM,.06+i*.38,TAU-.33+i*.38,'xy')
  }
  for(let j=0;j<101;j++){
    const a=j*TAU/101,r=j%10?10.1:9.79
    g.wire([[r*Math.cos(a),r*Math.sin(a),-1.9],[10.48*Math.cos(a),10.48*Math.sin(a),-1.9]],j%10?DIM:ICE)
  }
  const p=ridges().attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)*21,y=p.getY(i)*21
    g.dot(x,y,p.getZ(i)*27,y<0?HOT:ICE,.36)
  }
  for(let j=0;j<290;j++){
    const a=rand()*TAU,r=10+rand()*3
    g.dot(r*Math.cos(a),r*Math.sin(a),rand()*3-3,j%10?MIST:FIRE,.28)
  }
  for(let i=0;i<4;i++){
    const a=(i+.5)*TAU/4,x=10.92*Math.cos(a),y=10.92*Math.sin(a)
    const lock=at(parent,x,y,0),body=drafting(lock),loop=drafting(lock)
    body.box(0,-.3,0,3.7,2.8,1.4,DARK,ICE)
    body.box(0,-.32,.724,3.33,2.47,.03,NIGHT,DIM)
    body.ring(0,.02,.8,.35,FIRE,0,TAU,'xy')
    body.box(0,-.5,.84,.23,.6,.04,HOT,null);body.dot(0,-.35,.91,HOT,1.5)
    for(let k=0;k<4;k++){
      const r=1.12-k*.09
      loop.ring(0,2,0,r,k===0?ICE:HOT,0,Math.PI,'xy')
      for(const s of [-1,1])loop.wire([[r*s,2,0],[r*s,.83,0]],k===0?ICE:HOT)
    }
    body.finish();locks.push(loop.finish())
  }
  const beam=drafting(parent)
  for(let i=-54;i<=54;i++)beam.dot(i*.14,0,.99,HOT,.93)
  const sweep=beam.finish()
  g.finish()
  return t=>{
    sweep.position.y=Math.sin(t*1.37)*7.4
    locks.forEach((r,i)=>{
      const f=T.MathUtils.smoothstep(Math.sin(t*1.37-i*.62),-.52,.58)
      r.position.y=f*.5;r.rotation.z=.55*f;r.position.x=f*.78
    })
  }
}

function commerce(parent){
  const g=drafting(parent),boxes=[]
  for(const z of [-3.42,3.42]){
    g.box(0,-3.84,z,27,.88,.29,DARK,MIST)
    g.box(0,-3.75,z,.05,.07,.1,HOT,HOT)
    for(let i=-12;i<=12;i+=6)g.box(i,-5.76,z,.38,3.29,.38,DARK,DIM)
  }
  for(let i=-13;i<=13;i++){
    g.box(i,-3.64,0,.85,.36,6.53,0x192c3c,DIM)
    g.dot(i,-3.81,3.65,i%4?DIM:HOT,.52)
  }
  for(const x of [-3.4,3.4]){
    for(const s of [-1,1])g.box(x,.76,s*3.63,.41,9.24,.44,DARK,ICE)
    g.box(x,5.45,0,.45,.45,7.6,NIGHT,HOT)
    for(let k=-6;k<=6;k++)g.dot(x,5.35,k*.5,HOT,.81)
  }
  for(let k=0;k<4;k++){
    const b=drafting(parent)
    const h=[4.41,5.89,3.72,4.04][k],y=-3.42+h/2
    b.box(0,y,0,5.38,h,4.93,k===1?RUST:DARK,k===1?HOT:ICE)
    b.box(0,y,0,.97,h+.07,5,HOT,MIST)
    b.box(1.6,y+.5,2.48,1.29,1.46,.056,MIST,ICE)
    for(let j=0;j<7;j++)b.box(1.07+.16*j,y+.54,2.53,.055,.88,.035,NIGHT,null)
    for(let j=0;j<2;j++)b.wire([[-2.06+j*.61,y+.45,2.52],[-2.06+j*.61,y-.65,2.52]],ICE)
    boxes.push(b.finish())
  }
  g.finish()
  const curtain=new T.Mesh(new T.PlaneGeometry(7,8.56),new T.MeshBasicMaterial({transparent:true,color:HOT,opacity:.145,side:T.DoubleSide,depthWrite:false}))
  curtain.rotation.y=Math.PI/2;curtain.position.y=.92;parent.add(curtain)
  return t=>{
    curtain.position.x=Math.sin(t*1.46)*3.18
    boxes.forEach((b,i)=>{
      const x=(t*2.19+7*i+3.5)%28-14
      b.position.x=x
      b.scale.setScalar(1-T.MathUtils.smoothstep(Math.abs(x),10.76,14))
    })
  }
}

function card(parent,rank,suit){
  const mesh=at(parent,0,0,0)
  const c=document.createElement('canvas');c.width=256;c.height=368
  const ctx=c.getContext('2d'),warm=suit==='♦'||suit==='♥'
  ctx.fillStyle='#050d17';ctx.fillRect(0,0,256,368)
  ctx.lineWidth=4;ctx.fillStyle=ctx.strokeStyle=warm?'#ff793d':'#d8edff'
  ctx.strokeRect(2,2,252,364)
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='154px serif';ctx.fillText(suit,128,185)
  for(let i=0;i<2;i++){
    ctx.font='bold 50px monospace';ctx.fillText(rank,39,40)
    ctx.font='40px serif';ctx.fillText(suit,39,83)
    ctx.translate(256,368);ctx.rotate(Math.PI)
  }
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace
  const paper=new T.Mesh(new T.PlaneGeometry(3.7,5.35),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}))
  mesh.add(paper)
  const frame=drafting(mesh)
  frame.box(0,0,0,3.73,5.36,.06,null,warm?HOT:ICE)
  frame.finish()
  return mesh
}
function baloot(parent){
  const g=drafting(parent),cards=[]
  for(const [r,y,col] of [[11,-3.4,DIM],[12.36,-2.94,ICE],[12,-2.84,HOT],[10.74,-2.8,MIST]]){
    g.ring(0,y,0,r,col)
  }
  g.drum(0,-4.23,0,12.23,1.25,NIGHT,MIST)
  for(let i=0;i<4;i++){
    const phi=i*Math.PI/2
    const pile=at(parent,0,0,0);pile.rotation.y=phi
    const backs=drafting(pile)
    for(let n=-2;n<=2;n++)backs.box(n*.69,-2.71+.076*n,8.76,2.13,.063,3.1,DARK,n===2?HOT:MIST)
    backs.finish()
    for(let j=-2;j<=2;j++)g.dot(Math.sin(phi+j*.05)*11.42,-2.76,Math.cos(phi+j*.05)*11.42,HOT,.74)
    cards.push(card(parent,['A','10','K','J'][i],['♠','♥','♣','♦'][i]))
  }
  g.finish()
  return t=>cards.forEach((node,i)=>{
    const k=(t*.204)%1
    const f=T.MathUtils.smoothstep(k,.18+i*.056,.46+i*.056)*(1-T.MathUtils.smoothstep(k,.78,1))
    const a=i*Math.PI/2
    node.position.set((i-1.5)*4.14*(1-f)+8.65*Math.sin(a)*f,
      3.14-.64*Math.abs(i-1.5)*(1-f)-5.08*f+2.63*Math.sin(f*Math.PI),
      (i-1.5)*.39*(1-f)+8.65*Math.cos(a)*f)
    node.rotation.set(-.455-1.115*f,.03+(i%2===1?Math.sin(a)*1.57:0)*f,(1.5-i)*.26*(1-f),'YXZ')
    node.scale.setScalar(1.35-.61*f)
  })
}

function concert(parent){
  const band=drafting(parent),crowd=drafting(parent),rand=seeded(7048),beams=[]
  band.box(0,-4,-2,25,1.22,10,DARK,ICE)
  band.box(0,-3.74,3.1,24.6,.24,.1,HOT,null)
  band.box(0,-.53,-.72,6.25,1.9,2.1,NIGHT,MIST)
  for(const x of [-11.65,11.65]){
    for(const dx of [-.38,.38])band.wire([[x+dx,-3.4,-5],[x+dx,9,-5]],ICE)
    for(let j=-3;j<9;j++)band.wire([[x-.38,j,-5],[x+.38,j+.5,-5],[x-.38,j+1,-5]],MIST)
    for(let j=0;j<5;j++){
      band.box(x*.78,-2.27+2*j,-2,2.35,1.85,1.64,DARK,DIM)
      band.ring(x*.78,-2.27+j*2,-1.16,.69,j%2?HOT:MIST,0,TAU,'xy')
    }
  }
  band.box(0,8.72,-5,24.62,.61,.68,NIGHT,ICE)
  band.box(0,2.47,-5,14.46,10,.2,NIGHT,DIM)
  for(let i=0;i<29;i++){
    const y=-1.68+i*.294,dx=Math.sqrt(Math.max(0,4.25**2-(y-2.48)**2))
    band.box(0,y,-4.85,dx*2,.187,.05,i>16?FIRE:HOT,null)
  }
  for(let i=0;i<7;i++){
    const x=(i-3)*3.58
    band.box(x,8.19,-4.97,.76,.65,1,DARK,MIST)
    band.dot(x,7.94,-4.34,i%2?ICE:HOT,2.83)
    const holder=at(parent,x,7.93,-4.31)
    const beam=new T.Mesh(new T.ConeGeometry(2.38,16.4,18,1,true),new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      uniforms:{ink:{value:new T.Color(i%2?0xaddeff:0xff6828)}},
      vertexShader:'varying float strength; void main(){strength=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'uniform vec3 ink;varying float strength;void main(){gl_FragColor=vec4(ink*(.06+.29*strength)*smoothstep(0.,.28,strength),1.);}'
    }))
    beam.position.y=-8.2;holder.add(beam);beams.push(holder)
  }
  for(let i=0;i<920;i++){
    const x=(rand()-.5)*28,z=3.1+rand()*11,y=-5.75+rand()*.82
    const c=rand()<.15?HOT:MIST
    crowd.dot(x,y,z,c,.32+rand()*.35)
    crowd.wire([[x,y-.35,z],[x,y-1.13,z]],DIM)
    if(rand()>.49){
      crowd.wire([[x,y-.6,z],[x+.4,y+.47,z]],c)
      crowd.dot(x+.4,y+.47,z,c,.96)
    }
  }
  for(let j=0;j<625;j++)band.dot(rand()*24-12,rand()*15-6,rand()*11-6,j%4?MIST:FIRE,.24)
  const fans=crowd.finish()
  band.finish()
  return t=>{
    fans.position.y=Math.sin(4.91*t)*.14
    beams.forEach((b,i)=>b.rotation.set(-.48-.38*Math.sin(t*.96+i*.34),0,.63*Math.sin(t*1.09+i)))
  }
}

function fan(parent,x,y,z,r){
  const holder=at(parent,x,y,z)
  const casework=drafting(holder)
  casework.box(0,0,0,2.09*r,2.09*r,.38,NIGHT,MIST)
  for(const [size,c] of [[1,ICE],[.92,HOT],[.86,FIRE],[.3,ICE],[.23,HOT]])casework.ring(0,0,.24,r*size,c,0,TAU,'xy')
  const blades=drafting(holder)
  for(let i=0;i<9;i++){
    const a=i*TAU/9
    for(let n=0;n<5;n++){
      const p=[]
      for(let j=0;j<=9;j++){
        const phi=a+j*.065+n*.061
        p.push([Math.cos(phi)*r*(.292+.057*j),Math.sin(phi)*r*(.292+.057*j),.27])
      }
      blades.wire(p,n===0?ICE:DIM)
    }
    casework.dot(r*.91*Math.cos(a),r*.91*Math.sin(a),.3,HOT,.54)
  }
  casework.finish()
  return blades.finish()
}

function parts(parent){
  const chassis=drafting(parent),board=at(parent,0,0,0),mb=drafting(board),rotors=[],rand=seeded(12)
  const pane=at(parent,0,0,0),glass=drafting(pane)
  // Case rails, separate tinted door and a stack of intake fans.
  for(const side of [-1,1]){
    for(const z of [-4,4])chassis.box(6.8*side,0,z,.34,18,.35,DARK,ICE)
    for(const y of [-8.9,8.9])chassis.box(side*6.8,y,0,.42,.35,8.14,DARK,MIST)
    for(const z of [-4,4])chassis.box(0,8.92*side,z,13.69,.34,.36,DARK,ICE)
  }
  for(let j=-5;j<=5;j++)chassis.wire([[j,9.17,-3.38],[j,9.17,3.38]],DIM)
  chassis.box(0,-7.59,0,13.56,2.42,7.96,NIGHT,MIST)
  chassis.box(-2.1,-7.34,4.03,7.96,.14,.04,HOT,null)
  for(let i=0;i<20;i++)chassis.wire([[1.45+.24*i,-8.31,4.06],[1.45+.24*i,-7.21,4.06]],DIM)
  for(let i=0;i<3;i++){
    const rotor=fan(parent,7,5.94-i*4.89,0,2.31)
    rotor.parent.rotation.y=Math.PI/2
    rotors.push(rotor)
  }
  for(const x of [-5.96,5.96])chassis.box(x,-9.37,0,.96,.6,7,NIGHT,MIST)
  glass.box(0,0,0,13.38,17.3,.12,null,MIST)
  for(const x of [-6.18,6.18])for(const y of [-8,8])glass.dot(x,y,.1,ICE,.63)
  glass.wire([[-6.47,-8.29,.1],[-6.47,8.29,.1]],HOT)
  glass.finish();chassis.finish()
  mb.box(0,1,0,11.73,13.76,.31,DARK,ICE)
  for(let i=0;i<104;i++){
    const x=rand()*10-5.5,y=rand()*12-5.6
    mb.box(x,y,.27,.28+rand()*.44,rand()*.62+.11,.23,NIGHT,i%13?DIM:HOT)
    mb.wire([[x,y,.18],[x+.41,y+.4,.18],[x+1.24,y+.4,.18]],DIM)
  }
  for(let i=0;i<4;i++)mb.box(2.11+i*.82,3.67,.54,.46,5.03,.83,NIGHT,i%2?MIST:HOT)
  mb.box(-1.58,3.16,.69,4.62,4.62,.91,NIGHT,ICE)
  const cooler=fan(board,-1.58,3.16,1.58,2.12)
  rotors.push(cooler)
  for(let i=0;i<2;i++)mb.box(-1.16,-3.58-i*.94,.55,7.24,.39,.47,NIGHT,MIST)
  mb.finish()
  const gpu=at(parent,0,0,0),panel=drafting(gpu)
  panel.box(0,0,0,12.27,4.18,1.13,DARK,ICE)
  panel.box(0,2.03,.67,11.44,.17,.07,HOT,null)
  for(let j=0;j<30;j++)panel.box(-4.91+j*.24,-2.28,0,.17,.43,.34,FIRE,null)
  for(let j=-1;j<=1;j++)rotors.push(fan(gpu,j*3.89,0,.7,1.71))
  panel.finish()
  return t=>{
    const q=.5+.5*Math.cos(t*1.11)
    board.position.set(-q*3.7,0,-2.51+q*4.7)
    gpu.position.set(-6*q,-2.17-q,2.24+q*4.59)
    gpu.rotation.set(-.16*q,.47*q,.02)
    pane.position.set(0,0,4.16+6.14*q)
    rotors.forEach((r,i)=>r.rotation.z=(i%2?-1:1)*t*1.94)
  }
}

function water(parent){
  const yard=drafting(parent)
  for(let i=-12;i<=12;i+=2)yard.wire([[i,-6.61,-8],[i,-6.61,9]],0x293f53)
  for(let i=-8;i<10;i+=2)yard.wire([[-15,-6.6,i],[15,-6.6,i]],0x293f53)
  yard.drum(-6.6,-6.45,-3,4.5,13,DARK,ICE)
  for(let i=0;i<15;i++)yard.ring(-6.6,5.94-i*.85,-3,4.53,i%4===0?HOT:DIM)
  yard.drum(-6.6,6.56,-3,3.96,.8,DARK,ICE);yard.drum(-6.6,7.5,-3,1.65,.6,DARK,HOT)
  for(const x of [-9.1,-8.38])yard.box(x,.9,.98,.094,12,.074,DARK,ICE)
  for(let i=0;i<14;i++)yard.wire([[-9.1,-4.8+i*.84,.98],[-8.38,-4.8+i*.84,.98]],ICE)
  for(let j=0;j<2;j++)yard.wire([[-5,5.39+j*.35,-3],[2,5.39+j*.35,-3],[2,5.39+j*.35,4],[2,2.48,4]],j?HOT:ICE)
  yard.finish()
  const truck=at(parent,3,0,3.51),d=drafting(truck)
  d.box(.28,-4.25,0,15.14,.92,5.8,DARK,ICE)
  d.box(5.36,-2.02,0,4.72,4.71,5.53,DARK,ICE)
  d.box(5.74,-.74,0,3.57,1.85,5.61,NIGHT,MIST)
  d.box(7.74,-.75,0,.14,1.8,5.04,NIGHT,MIST)
  d.box(7.84,-2.91,0,.33,1.22,5.66,DARK,HOT)
  for(const z of [-2.34,2.34]){
    d.dot(8.05,-2.77,z,FIRE,2.32)
    d.box(-2.05,-2.29,z*1.16,9.52,.28,.15,HOT,null)
  }
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const x=-6.01+i*1.84,z=-1.75+1.75*j
    d.drum(x,-3.7,z,.77,2.51,0x12324a,MIST)
    d.drum(x,-1.17,z,.43,.37,DARK,ICE)
    d.drum(x,-.79,z,.23,.47,DARK,HOT)
    d.ring(x,-2.93,z,.8,ICE)
  }
  for(const x of [-4.47,5.59])for(const z of [-2.94,2.94]){
    for(const [r,c] of [[1.38,ICE],[1.17,MIST],[.63,HOT],[.49,ICE]])d.ring(x,-5.16,z,r,c,0,TAU,'xy')
    d.dot(x,-5.16,z,HOT,.8)
  }
  d.finish()
  const drops=[]
  for(let i=0;i<6;i++){
    const g=drafting(parent);g.dot(0,0,0,ICE,1.34);drops.push(g.finish())
  }
  return t=>{
    truck.position.x=2.65+1.28*Math.sin(.93*t)
    drops.forEach((n,i)=>n.position.set(2,5.3-5*((i/6+.66*t)%1),4))
  }
}

function lounge(parent){
  const consoles=[],d=drafting(parent),random=seeded(8814)
  d.box(0,-5.42,0,25,.55,10.6,NIGHT,ICE)
  d.box(0,-5.58,5.32,24.75,.097,.08,HOT,null)
  for(let k=0;k<3;k++){
    const screen=at(parent,(k-1)*7.95,2,k===1?-1.6:.05)
    screen.rotation.y=(1-k)*.29
    const b=drafting(screen)
    b.box(0,1,0,7.68,4.83,.47,DARK,ICE)
    b.box(0,1,.28,7.24,4.29,.06,NIGHT,k===1?HOT:DIM)
    b.box(0,-2.21,0,.46,1.86,.46,DARK,MIST);b.box(0,-3.13,0,4.72,.15,2.14,DARK,MIST)
    for(let j=0;j<6;j++){
      const y=-.88+j*.39
      b.wire([[-3.5,y,.371],[0,y+.71,.37],[3.5,y,.37]],j===0?HOT:0x3c536b)
    }
    for(let j=0;j<11;j++){
      const x=j*.62-3.1,h=random()*1.91+.54
      b.box(x,h/2+.05,.33,.55,h,.025,DARK,j%4?DIM:MIST)
    }
    b.ring(.66,1.51,.45,.95,k===1?HOT:ICE,0,TAU,'xy')
    b.finish()
    const unit=drafting(parent)
    unit.box((k-1)*8,-3.26,.2,6.47,3.33,4.53,DARK,MIST)
    for(let j=0;j<8;j++)unit.box((k-1)*8-1.93+.55*j,-3.14,2.51,.24,1.28,.05,NIGHT,DIM)
    unit.box((k-1)*8,-2.04,2.49,5.94,.12,.04,HOT,null)
    unit.finish()
    const led=drafting(parent)
    led.dot((k-1)*8+2.3,-3.86,2.66,HOT,1.3)
    led.ring((k-1)*8,.41,2.04,1.96,HOT,.3,2.44,'xy')
    consoles.push(led.finish())
  }
  // A hand-held controller floats in front of the console row.
  const pad=at(parent,0,-1.58,7.05)
  pad.rotation.x=-.32
  const base=drafting(pad)
  base.box(0,.3,0,7.41,2.37,1.47,DARK,ICE)
  for(const s of [-1,1]){
    base.ring(2.94*s,.26,.89,1.41,MIST,0,TAU,'xy')
    base.ring(1.32*s,-.22,.85,.63,HOT,0,TAU,'xy')
    const handle=at(pad,s*3.18,-.77,0);handle.rotation.z=s*.35
    const grip=drafting(handle)
    grip.box(0,0,0,1.74,3.47,1.37,DARK,MIST);grip.finish()
  }
  base.box(-2.91,.36,.85,.49,1.68,.17,NIGHT,ICE);base.box(-2.91,.36,.86,1.68,.49,.17,NIGHT,ICE)
  for(let j=0;j<4;j++)base.ring(2.96+.68*Math.cos(j*TAU/4),.31+.68*Math.sin(j*TAU/4),.98,.24,j%2?ICE:HOT,0,TAU,'xy')
  base.finish();d.finish()
  return t=>{
    pad.position.y=-1.56+Math.sin(t*1.45)*.38
    pad.rotation.y=.25*Math.sin(.82*t)
    consoles.forEach((l,i)=>l.visible=Math.sin(t*2+i)>-.24)
  }
}

export const scenes=[running,identity,commerce,baloot,concert,parts,water,lounge]
export const views=[
  [.085,-.28,27,25,'Training'],[.05,-.31,30,28,'Shared identity'],
  [.37,-.54,32,23,'Storefronts'],[.56,-.18,30,26,'Four players'],
  [.19,-.26,33,26,'Live events'],[.25,-.67,30,27,'PC components'],
  [.28,-.47,32,24,'Delivery route'],[.24,-.32,32,22,'Lounge POS']
]
