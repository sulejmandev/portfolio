import {node,print,tag,drafting,halo,pulse,seeded,tau,ink,blue,steel,ICE,MIST,DIM,NIGHT,HOT,FIRE,smooth} from './delivery-art.js'

// Synthetic data only. The animation never reads or stores a visitor's draft.
const row=['0042','Ahmad','New project','Received']
function texture(step){
  return (c,w,h)=>{
    c.fillStyle='#09131e';c.fillRect(0,0,w,h)
    c.fillStyle='#142535';c.fillRect(0,0,w,149)
    c.fillStyle='#ff8748';c.fillRect(0,0,11,149)
    c.strokeStyle='#ff914d';c.lineWidth=6
    c.strokeRect(61,49,60,52)
    c.beginPath();c.moveTo(61,68);c.lineTo(121,68);c.moveTo(84,68);c.lineTo(84,101);c.stroke()
    c.font='bold 72px monospace';c.fillStyle='#f4f2eb';c.fillText('messages',158,99)
    c.font='bold 39px monospace';c.fillStyle='#9ac7dc';c.fillText('PostgreSQL',1225,91)
    const cols=[67,321,662,1181]
    const cells=(values,y,color,size)=>{
      c.fillStyle=color;c.font='500 '+size+'px monospace'
      values.forEach((v,i)=>c.fillText(v,cols[i],y,[190,299,479,365][i]))
    }
    cells(['ID','NAME','SUBJECT','STATUS'],243,'#9cbacf',46)
    for(let j=0;j<4;j++){
      c.fillStyle='#293b4d';c.fillRect(55,282+j*112,1490,3)
    }
    cells(['0040','Lina','Hello','Received'],357,'#8faabb',53)
    cells(['0041','Omar','Collaboration','Received'],469,'#a5bac9',53)
    if(step){
      c.fillStyle='#472313';c.fillRect(28,513,w-56,110)
      c.fillStyle='#ff8041';c.fillRect(28,513,9,110)
      cells(row.slice(0,step),586,'#ffb178',55)
    }
    c.font='bold 40px monospace'
    c.fillStyle=step===4?'#ff9755':'#7495ad'
    c.fillText(step===4?'COMMIT   /   1 ROW':'INSERT INTO messages',64,715)
    c.fillStyle='#9bb1bf';c.fillText('DEMO',1432,715)
  }
}

export function records(parent){
  const root=node(parent),g=drafting(root),rand=seeded(865)
  const stack=node(root,-5.43,0,.08),disk=drafting(stack)
  const plates=[]
  for(let i=-1;i<=1;i++){
    const y=i*1.13
    disk.drum(0,y-.43,0,1.163,.85,0x122737,MIST)
    for(let j=0;j<4;j++)disk.ring(0,y-.409+j*.119,0,1.175,j?steel:HOT)
    disk.ring(0,y+.431,0,.84,steel)
    const a=drafting(stack)
    for(let j=0;j<29;j++){
      const u=tau*j/29
      a.dot(1.17*Math.cos(u),y+.155,1.17*Math.sin(u),j%3?blue:FIRE,.091)
    }
    plates.push(a.finish())
  }
  disk.finish()
  for(let j=0;j<6;j++){
    const y=-2.25-j*.164
    g.ring(-5.43,y,0,1.44+j*.142,j===0?HOT:DIM)
  }
  for(let x=-40;x<40;x+=1.1){
    g.wire([[x,-3.22,-51],[x,-3.22,12]],0x172d42)
    g.wire([[-42,-3.22,x],[42,-3.22,x]],0x172d42)
  }
  for(let j=0;j<1600;j++){
    const x=rand()*58-29,y=rand()*28-14,z=rand()*32-32
    g.dot(x,y,z,j%8?0x31516b:HOT,.032+rand()*.1)
  }
  for(let i=0;i<14;i++){
    const side=i%2?1:-1,x=side*(6.2+rand()*11),y=rand()*10-4,z=-4-rand()*16
    g.box(x,y,z,5.25,3.32,.165,ink,steel)
    g.box(x,y+1.32,z+.116,5.18,.59,.037,0x182a38,steel)
    for(let k=0;k<6;k++){
      const h=y+.69-k*.405
      g.wire([[x-2.37,h,z+.128],[x+2.37,h,z+.128]],steel)
      g.dot(x-2.29,h+.11,z+.171,k%2?blue:HOT,.115)
      for(let f=0;f<3;f++)g.box(x-1.59+f*1.45,h+.166,z+.126,.44+.55*rand(),.087,.019,0x415b71,null)
    }
    g.wire([[x,y,z],[x,.285,z],[x*.246,.285,z],[x*.246,.285,-.58]],DIM)
  }
  const panel=node(root,.51,0,0),frame=drafting(panel)
  frame.box(0,0,-.133,7.61,3.74,.209,0x07131e,MIST)
  for(const s of [-1,1]){
    frame.box(s*3.795,0,.014,.031,3.75,.06,HOT,null)
    frame.box(0,s*1.856,.013,7.59,.02,.04,steel,null)
    for(let j=0;j<4;j++)frame.dot(s*3.793,1.82-j*.094,.06,ICE,.068)
  }
  frame.finish()
  const face=print(panel,0,0,.012,7.47,3.57,texture(0),1600)
  const input=[[-5.43,.04,1.18],[-4.37,.04,1.28],[-3.95,-.11,1.18],[-3.63,-.88,.315],[-3.18,-.88,.06],[4.15,-.88,.06]]
  const packet=pulse(root,input,.035,.32)
  const mobilePacket=pulse(root,[[0,2.29,.66],[0,1.97,.46],[-2.92,1.98,.6],[-3.31,1.71,.32],[-3.31,-.88,.08],[3.71,-.88,.06]],.036,.17)
  const shine=halo(root,-3.15,-.88,.155,2)
  const ripple=drafting(panel)
  ripple.box(0,0,0,7.67,3.85,.01,null,HOT)
  const wave=ripple.finish()
  let previous=0
  g.finish()
  return {root,update(t,v){
    const step=Math.max(0,Math.min(4,Math.floor((t-8.47)/.207)+1))
    if(step!==previous){face.repaint(texture(step));previous=step}
    plates.forEach((set,i)=>set.rotation.y=(i+1)*t*.28)
    stack.position.set(v?0:-5.43,v?3.045:0,.08)
    stack.scale.setScalar(v?.546:1)
    panel.position.x=v?0:.51
    const u=smooth(9.13,10.25,t)
    wave.visible=u>0&&u<1
    wave.scale.setScalar(1+.49*u)
    wave.position.z=u*1.55
    shine.visible=!v
    shine.material.opacity=.83*Math.sin(Math.PI*u)
    mobilePacket(v?(t-7.96)/1.37:-1)
    packet(v?-1:(t-8.12)/1.14)
  }}
}
