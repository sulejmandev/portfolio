import {node,tag,drafting,rotor,halo,pulse,seeded,steel,ink,blue,HOT,FIRE,ICE,MIST,DIM,NIGHT,DARK,smooth} from './delivery-art.js'

// A macro view of the selected server. Request stages are shown on the chip.
export function motherboard(parent){
  const root=node(parent),g=drafting(root),rand=seeded(192)
  const fans=[],runs=[]
  g.box(0,-.31,0,40,.58,43,0x071722,0x385777)
  function trace(coords,color){
    g.wire(coords.map(([x,z])=>[x,.023,z]),color)
  }
  for(let i=0;i<36;i++){
    const x=(i-17.5)*.123
    for(const side of [-1,1]){
      const off=side===1?-.8:1.29
      const bend=4+2.2*i/36
      const path=[[x,side*2.7],[x,side*bend],[x+off,side*(bend+Math.abs(off))],[x+off,side*14]]
      trace(path,i%4===0?0xc76937:steel)
      if(i%3===1)runs.push({entry:side===1,move:pulse(root,path.map(([x,z])=>[x,.056,z]),.044,.23)})
      const z=side*(3.41+.51*Math.sin(i*1.137))
      g.dot(x,.053,z,i%3?FIRE:blue,.108)
    }
  }
  for(const s of [-1,1]){
    for(let j=-16;j<=16;j++){
      const z=j*.145,x=s*(3+.236*Math.sin(j))
      trace([[s*2.71,z],[x,z],[x+s*.4,z+.4],[s*4.78,z+.4]],j%3===1?HOT:steel)
      g.dot(x+s*.4,.05,z+.4,ICE,.077)
    }
    for(let j=0;j<3;j++){
      const x=s*(5.18+j*.65)
      g.box(x,.28,.3,.39,.49,9.7,ink,DIM)
      g.box(x,1.28,.31,.125,1.98,9.23,0x143141,steel)
      g.box(x,2.305,.31,.171,.081,9.2,j===0?blue:steel,null)
      for(let k=-4;k<=4;k++){
        g.box(x-s*.068,1.4,.31+k,.12,1.08,.81,ink,DIM)
        for(let n=0;n<9;n++)g.box(x-s*.14,.703,.31+k+(n-4)*.084,.021,.28,.037,0xc39c67,null)
      }
      for(const end of [-1,1])g.box(x,.57,.3+4.84*end,.32,.89,.25,MIST,ICE)
    }
    for(let j=0;j<13;j++){
      const z=-6+j
      g.drum(s*4.03,.019,z,.313,.81,0x193546,MIST)
      g.ring(s*4.03,.84,z,.209,DIM)
      g.wire([[s*4.03-.2,.85,z],[s*4.03+.2,.85,z]],ICE)
    }
    for(let j=0;j<6;j++){
      const x=s*(3.9+j*1.21)
      for(const z of [-9.85,9.85]){
        g.box(x,1.35,z,1,2.65,4.9,DARK,steel)
        for(let k=-3;k<=3;k++)g.box(x+k*.128,2.79,z,.066,.36,4.76,steel,MIST)
        g.box(x,1.4,z+2.46,.061,2.07,.02,HOT,null)
      }
    }
    for(const x of [8.55,13.64]){
      g.box(s*x,.24,0,4.1,.46,4.1,NIGHT,DIM)
      fans.push(rotor(root,s*x,.534,0,1.95,'xz'))
    }
  }
  for(let i=0;i<350;i++){
    const x=rand()*35-17.5,z=rand()*38-19
    if(Math.abs(x)<7.6||Math.abs(z)<3.3)continue
    const h=.1+rand()**3*2.07
    g.box(x,h*.5,z,.32+rand()*.65,h,.34+rand()*.81,rand()>.5?ink:DARK,steel)
    g.dot(x,h+.028,z,rand()>.7?FIRE:ICE,.19)
  }
  // Controller at the end of the bus, aligned with the final traces.
  g.box(1.29,.37,-15.46,6.38,.69,3.7,ink,DIM)
  g.box(1.29,.761,-15.46,6.16,.12,3.46,steel,HOT)
  for(let j=0;j<36;j++){
    const x=1.29+(j-17.5)*.123
    g.box(x,.139,-13.61,.076,.252,.55,0xc47643,null)
    g.dot(x,.37,-13.584,j%4?FIRE:blue,.079)
  }
  tag(root,'STORAGE',1.29,.525,-13.595,1.87,.269,'#d2f3ff')
  for(let i=0;i<4;i++){
    const r=i*Math.PI/2
    for(let j=0;j<28;j++){
      const u=(j-13.5)*.175
      g.box(2.71*Math.cos(r)+u*Math.sin(r),.18,2.71*Math.sin(r)-u*Math.cos(r),i%2?.087:.41,.2,i%2?.41:.087,0xce8849,null)
    }
  }
  g.box(0,.27,0,5.36,.48,5.36,NIGHT,MIST)
  g.box(0,.57,0,5.06,.19,5.06,0x823512,HOT)
  g.box(0,.866,0,4.85,.43,4.85,0x101d28,ICE)
  g.box(0,1.09,0,4.5,.041,4.5,ink,0x51829f)
  for(let i=0;i<4;i++){
    const r=2.06-i*.064
    g.wire([[-r,1.13,-r],[r,1.13,-r],[r,1.13,r],[-r,1.13,r],[-r,1.13,-r]],i===0?HOT:steel)
  }
  const label=tag(root,'API',0,1.16,0,2.62,1.62,'#fff1db')
  label.rotation.x=-Math.PI/2
  const cap=tag(root,'POST  /messages',0,1.157,1.21,3.32,.409)
  cap.rotation.x=-Math.PI/2
  const validated=tag(root,'VALIDATED',0,1.16,0,3.52,.801,'#ffab70')
  validated.rotation.x=-Math.PI/2
  const shine=halo(root,0,1.21,0,6.32,HOT)
  for(let j=0;j<80;j++)g.dot(rand()*21-10,rand()*6,rand()*17-8,j%4===0?HOT:DIM,.021+rand()*.068)
  g.finish()
  return {root,update(t){
    fans.forEach((f,i)=>f.rotation.z=t*(i%2?2:-3))
    runs.forEach(({entry,move},i)=>{
      const n=entry?(t-4.35-i%6*.061)/1.37:(t-6.53-i%5*.037)/1.28
      move(n<0?-1:entry?1-n%1:n%1)
    })
    const ok=t>=6.63
    label.visible=!ok;validated.visible=ok
    shine.material.opacity=.11+.06*Math.cos(t*11)+.57*smooth(6.24,6.58,t)*(1-smooth(6.6,6.86,t))
  }}
}
