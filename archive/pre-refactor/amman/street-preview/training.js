import {storefront} from './fronts.js'
import {T,node,panel,picture,sign,screen,monitor,drafting,HOT,ICE,FIRE,MIST,DIM,DARK,NIGHT,blue,ink,edge,room,palm,ease,lerp} from './block.js'
import {cast} from './people.js'
import {ridges} from '../src/identity.js'

function gym(scene){
  const root=room(scene,52,'KAHOUL','C A L I S T H E N I C S',HOT,6)
  const g=drafting(root)
  const barHeight=2.34
  function rack(x,z,height){
    for(const side of [-1,1]){
      const u=x+side*1.05
      g.box(u,.056,z,.37,.11,.86,DARK,MIST)
      g.box(u,height*.5,z,.092,height+.14,.092,ink,ICE)
      g.box(u,height,z,.158,.177,.155,HOT,null)
      for(let i=0;i<10;i++)g.dot(u,.32+i*.181,z+.049,MIST,.018)
      g.box(u,height-.37,z,.095,.075,.095,HOT,null)
      g.box(x+side*.30,height,z,.258,.05,.05,HOT,FIRE)
    }
    g.box(x,height,z,2.13,.038,.038,ICE,MIST)
  }
  rack(0,-1.97,barHeight)
  rack(-5.36,-5.74,2.56)
  rack(5.36,-5.74,2.56)
  // Hanging rings, parallel bars, and wall ladders.
  for(const side of [-1,1]){
    const u=-5.36+.347*side
    g.box(u,2.142,-5.74,.043,.834,.027,ink,ICE)
    for(const radius of [.129,.148])g.ring(u,1.592,-5.74,radius,FIRE,0,Math.PI*2,'xy')
    for(const x of [-3.45,5.4]){
      const a=x+.331*side
      for(const z of [-2.79,-1.23]){
        g.box(a,.616,z,.06,1.21,.06,DARK,MIST)
        g.box(a,.061,z,.356,.122,.22,edge,ICE)
      }
      g.box(a,1.24,-2.02,.059,.06,1.944,HOT,FIRE)
    }
    for(let n=0;n<4;n++){
      const x=side*(4.16+n*.78)
      g.box(x,1.651,-9.42,.082,3.29,.073,DARK,ICE)
      if(n<3)for(let i=1;i<=11;i++)g.box(x+side*.39,.288*i,-9.42,.78,.035,.056,MIST,DIM)
    }
  }
  for(const x of [-3.45,0,5.4])g.box(x,.021,-1.995,2.32,.038,2.27,ink,edge)
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const x=side*(3.28+j*.18)
      g.wire([[x,0,-9.67],[x-side*.91,1.52,-9.67],[x,3.05,-9.67]],j===0?FIRE:edge)
    }
  }
  g.box(2.59,.54,-2.49,.118,1.086,.16,DARK,DIM)
  g.box(2.59,.053,-2.35,.82,.066,.61,NIGHT,DIM)
  const training=monitor(root,2.59,1.764,-2.34,2.033,1.355,[
    screen('KAHOUL   /   CALISTHENICS','Week 02',[['Day 01','Push strength'],['Day 02','Bar skills'],['Day 03','Mobility']],'Open day 02    →'),
    screen('KAHOUL   /   DAY 02','Round 01',[['Pull-ups','6 reps'],['Muscle-ups','3 reps'],['Parallel bar dips','8 reps']],'Assigned to athlete')
  ],-.17,'workout')
  const trainer=cast(root,4.18,-2.20,-2.22)
  g.finish()
  const athlete=cast(scene,30,-4.68,0)
  // Turn onto the marked crossing beyond the stopped truck.
  const path=new T.CatmullRomCurve3([[27.2,0,-4.63],[35.6,0,-4.02],[39.27,0,-3.84],[41.37,0,-1.64],[41.55,-.136,.05],[41.55,-.136,9.68],[41.71,0,11.17],[44.39,0,13.11],[49.46,0,13.22],[51.72,0,15.04],[52,0,17.97]].map(a=>new T.Vector3(...a)))
  const length=path.getLength()
  let start
  return (p,t)=>{
    const f=T.MathUtils.clamp((p-6.44)/1.08,0,1)
    const pos=path.getPointAt(f),dir=path.getTangentAt(f)
    athlete.body.visible=p>6.41&&p<9.42
    athlete.body.position.copy(pos)
    athlete.body.rotation.y=lerp(Math.atan2(-dir.z,dir.x),Math.PI/2,ease(7.48,7.598,p))
    if(f===1){
      if(start===undefined)start=p>=7.66?t-1.48:t
      const grab=ease(7.576,7.66,p)
      if(!grab)start=t
      athlete.calisthenics(t-start,grab,barHeight)
    }else{
      start=undefined
      athlete.run(.832+f*length/2.59)
    }
    trainer.pose(t,false,.22,.145*ease(8,8.44,p))
    training(p<8.373?0:1)
  }
}

// The plaza terminal uses an illustrative library account. It does not
// process credentials or claim that other portfolio projects share accounts.
function plaza(scene){
  const root=storefront(scene,68),g=drafting(root)
  g.box(0,-.12,-7,16.1,.222,15.62,NIGHT,DIM)
  for(let j=-8;j<9;j++)g.wire([[j,-.003,-14],[j,-.003,.42]],edge)
  for(let j=1;j<=14;j++)g.wire([[-8,-.003,-j],[8,-.003,-j]],edge)
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const z=.68-1.96*j
      g.box(3.4*s,2.4,z,.136,4.8,.18,ink,MIST)
      g.box(3.24*s,2.4,z,.035,4.8,.19,j%2?blue:FIRE,null)
      if(s===1)g.box(0,4.76,z,6.74,.12,.18,j%2?blue:HOT,null)
    }
    palm(g,s*5.16,-1.82,121+s)
    palm(g,s*5.16,-7.82,238+s)
    for(let j=0;j<3;j++){
      g.box(4.8*s,.36,-3.61-j,.85,.07,.87,DARK,MIST)
      g.box(4.8*s,.17,-3.61-j,.18,.34,.18,DARK,DIM)
    }
  }
  g.box(0,3.962,.85,6.32,1.15,.14,NIGHT,MIST)
  sign(root,'OAUTH',0,3.96,.938,4.61,1.07,'#e0efff').userData.lettering=true
  g.box(0,1.41,.2,2.68,2.84,.67,ink,DIM)
  g.box(0,.21,.2,3.06,.42,1.03,DARK,ICE)
  for(const s of [-1,1])g.box(1.286*s,1.428,.572,.025,2.71,.038,HOT,null)
  const gate=monitor(root,0,1.69,.582,2.21,1.47,[
    screen('OAUTH   /   SINGLE SIGN-ON','Library',[['Account','Reader 01'],['Access','Books'],['Second app','Audio library']],'Continue with same account'),
    screen('OAUTH   /   SINGLE SIGN-ON','Audio library',[['Account','Reader 01'],['Session','Active'],['Access','Audiobooks']],'Signed in    ✓','#a5e6ea')
  ],0,'account')
  const mark=drafting(root),dots=ridges().attributes.position
  for(let j=0;j<dots.count;j+=3)mark.dot(dots.getX(j)*.83,.628+dots.getY(j)*.498,.576,HOT,.009)
  mark.finish()
  const reader=cast(root,-1.138,1.37,.78,.94)
  const halo=drafting(root)
  for(let i=0;i<3;i++)halo.ring(-1.138,.028,1.37,.5+i*.19,i===0?HOT:DIM)
  halo.finish()
  g.finish()
  return (p,t)=>{
    const tap=ease(9.38,9.66,p)*(1-ease(9.68,9.93,p))
    reader.pose(t,false,.345,tap*.215)
    reader.limbs[1].arm.rotation.z+=tap*.51
    gate(p<9.66?0:1)
  }
}
export function training(scene){
  const run=gym(scene),signIn=plaza(scene)
  return (p,t)=>{
    signIn(p,t)
    run(p,t)
  }
}
