import {risePose,turnPose,type Point} from './rise.ts'
import {clamp,mix,smooth,stairPosition} from './path.ts'
type G=CanvasRenderingContext2D
const frac=(x:number)=>x-Math.floor(x)
const pi=Math.PI
function shadow(g:G,x:number,y:number,width:number){
  g.fillStyle='#03091a85';g.beginPath();g.ellipse(x,y+1,width,width*.136,0,0,2*pi);g.fill()
}
// A heel stays at the same world coordinate for the whole support phase.
// The other foot passes under the hips before swinging out for the next strike.
export function stride(cycles:number,side:number){
  const p=frac(cycles+.5*side), q=clamp((p-.5)*2)
  return {x:27-108*p+108*smooth(q),y:-14*Math.sin(q*pi),toe:Math.sin(q*2*pi)*.36}
}
function knee(a:Point,b:Point):Point{
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.max(.1,Math.hypot(dx,dy))
  const bend=Math.sqrt(Math.max(0,41*41-d*d*.25))
  return [a[0]+dx*.5+dy*bend/d,a[1]+dy*.5-dx*bend/d]
}

type Parts=Record<string,HTMLImageElement>
// Attachment points overlap inside the opaque portions of the sprite.
const atlas=[
  [55,80,235,475],[505,68,180,575],[898,68,267,574],[1352,66,208,565],[1738,440,380,193]
]
function bone(g:G,img:HTMLImageElement,id:number,a:Point,b:Point,width:number,start:number,end:number){
  const [x,y,w,h]=atlas[id]
  const dx=b[0]-a[0],dy=b[1]-a[1]
  g.save()
  g.translate(...a);g.rotate(-Math.atan2(dx,dy))
  g.drawImage(img,x,y,w,h,-width*.5,-start,width,Math.hypot(dx,dy)+start+end)
  g.restore()
}
function leg(g:G,rig:Parts,hip:Point,foot:Point,near:boolean,toe:number,bend=1){
  const k=knee(hip,foot)
  k[0]=mix((hip[0]+foot[0])*.5,k[0],bend)
  g.save()
  if(!near)g.filter='brightness(.67)'
  bone(g,rig.limbs,3,k,foot,17,9,3)
  bone(g,rig.limbs,2,hip,k,22,8,8)
  g.translate(...foot);g.rotate(toe)
  g.drawImage(rig.limbs,1739,439,381,191,-9,-6,30,15)
  g.restore()
}
function arm(g:G,rig:Parts,hip:number,swing:number,near:boolean,reach:number){
  const shoulder:Point=[-2,hip-49]
  const elbow:Point=[swing*13-4,hip-21-Math.abs(swing)*3]
  const wrist:Point=[mix(swing*23+6,32,reach),mix(hip+4-Math.max(0,swing)*12,hip-21,reach)]
  g.save()
  if(!near)g.filter='brightness(.71)'
  bone(g,rig.limbs,0,shoulder,elbow,19,10,6)
  bone(g,rig.limbs,1,elbow,wrist,13.5,6,9)
  g.restore()
}
// Profile and three-quarter drawings share the same neckline, hem and scale.
function trunk(g:G,rig:Parts,hip:number,lean:number,breath=0,view=-1){
  g.save()
  g.translate(0,hip+3+breath)
  g.rotate(lean)
  if(view<0)g.drawImage(rig.torso,206,30,588,1433,-19,-94,39,96)
  else{
    const dx=[80,612,1166][view]
    g.drawImage(rig.pivot,dx,24,440,888,-24,-94,48,96)
  }
  g.restore()
}
function supportArm(g:G,rig:Parts,pose:ReturnType<typeof risePose>,near:boolean,clock:number){
  const {hipY,lean,seatLoad,typing,brace}=pose
  const shoulder:Point=[52*Math.sin(lean)-2*Math.cos(lean),hipY+3-52*Math.cos(lean)-2*Math.sin(lean)]
  const resting:Point=[mix(6,28,seatLoad),hipY+4-10*seatLoad]
  const hand:Point=[mix(mix(resting[0],24,brace),near?35:44,typing),
    mix(mix(resting[1],hipY-5,brace),hipY-25+Math.sin(clock*11+(near?0:2))*.65,typing)]
  const dx=hand[0]-shoulder[0],dy=hand[1]-shoulder[1]
  const d=Math.max(.01,Math.hypot(dx,dy))
  const bend=Math.sqrt(Math.max(0,26.5**2-d*d/4))
  const elbow:Point=[shoulder[0]+dx/2-dy*bend/d,shoulder[1]+dy/2+dx*bend/d]
  g.save()
  if(!near)g.filter='brightness(.71)'
  bone(g,rig.limbs,0,shoulder,elbow,19,10,6)
  bone(g,rig.limbs,1,elbow,hand,13.5,6,9)
  g.restore()
}

export function standUp(g:G,rig:Parts,phase:number,clock:number){
  const pose=risePose(phase)
  const {hipY,feet,height,x,floor,seatLoad,lean}=pose
  g.save()
  g.translate(x,floor);g.scale(-height/172,height/172)
  shadow(g,(feet[0][0]+feet[1][0])/2,0,34)
  supportArm(g,rig,pose,false,clock)
  for(const i of [0,1]){
    leg(g,rig,[i?-3:3,hipY-3*(1-seatLoad)],feet[i],i===1,0)
  }
  trunk(g,rig,hipY,lean,Math.sin(clock*2.1)*.6*seatLoad)
  supportArm(g,rig,pose,true,clock)
  g.restore()
}

export function turnAround(g:G,rig:Parts,x:number,y:number,height:number,phase:number){
  const {turn,spread,angle,hipY,feet,left,right}=turnPose(phase)
  g.save();g.translate(x,y);g.scale(height/172,height/172)
  shadow(g,0,0,34)
  // Pivot over the planted shoe; the second shoe follows half a beat later.
  for(const i of [0,1]){
    const facing=(i?right:left)<.5?-1:1
    g.save();g.scale(facing,1)
    const root=(i?1:-1)*(3+spread*3)
    leg(g,rig,[facing*root,hipY-3],[feet[i][0]*facing,feet[i][1]],i===Number(turn<.5),0,Math.abs(Math.cos(angle)))
    g.restore()
  }
  const over=turn<.5?1:-1
  const armSide=(side:number)=>{
    const shoulder:Point=[side*18*spread+2*Math.cos(angle),hipY-49]
    const elbow:Point=[side*21*spread+4*Math.cos(angle),hipY-21]
    const wrist:Point=[side*19*spread-6*Math.cos(angle),hipY+4]
    g.save()
    if(side!==over)g.filter='brightness(.76)'
    bone(g,rig.limbs,0,shoulder,elbow,19,10,6)
    bone(g,rig.limbs,1,elbow,wrist,13.5,6,9)
    g.restore()
  }
  armSide(-over)
  if(turn<.12||turn>.88){
    g.save();g.scale(turn<.5?-1:1,1);trunk(g,rig,hipY,0);g.restore()
  }else trunk(g,rig,hipY,0,0,turn<.375?0:turn<.625?1:2)
  armSide(over)
  g.restore()
}

interface Pose {
  distance?:number;run?:number;flip?:boolean
  step?:number;reach?:number;clock?:number;shade?:number
}
export function person(g:G,rig:Parts,x:number,y:number,height:number,o:Pose={}){
  const scale=height/172, run=o.run??0
  const cycle=o.step!=null?o.step/2:(o.distance??0)/height*172/108
  const p=frac(cycle)
  const swing=Math.cos(p*pi*2)*run
  const hip=-87+run*(2+4*Math.cos(p*4*pi))
  g.save();g.translate(x,y);g.scale(o.flip?-scale:scale,scale)
  if(o.shade)g.filter='brightness('+o.shade+')'
  if(o.step==null)shadow(g,1,0,34+Math.abs(swing)*6)
  const foot=(i:number)=>{
    const a=stride(cycle,i)
    let xx=mix(i?-8:8,a.x,run), yy=a.y*run
    if(o.step!=null){
      const n=o.step, k=Math.floor((n-i)/2)*2+i, u=clamp(n-k-1)
      const old=stairPosition(k),next=stairPosition(k+2),base=stairPosition(n-.5)
      xx=(mix(old.x,next.x,smooth(u))-base.x)*(o.flip?-1:1)*172/331
      yy=(mix(old.y,next.y,smooth(u*u))-base.y)*172/331-13*Math.sin(u*pi)
      if(!u)shadow(g,xx,yy,13)
    }
    leg(g,rig,[mix(i?-3:3,i?3:-3,run),hip-3],[xx,yy-9],i===1,a.toe*run)
  }
  arm(g,rig,hip,-swing,false,o.reach??0)
  foot(0);foot(1)
  trunk(g,rig,hip,.035*run,Math.sin((o.clock??0)*2.1)*(1-run)*.9)
  arm(g,rig,hip,swing,true,0)
  g.restore()
}
export function tabby(g:G,rig:Parts,x:number,y:number,h:number,distance:number,run:number,clock:number,flip=false){
  g.save();g.translate(x,y);g.scale((flip?-1:1)*h/48,h/48)
  shadow(g,0,0,26)
  const frame=run>.08?Math.floor(frac(distance/(h*1.63))*6):1
  const sx=[68,606,1157][frame%3],sy=frame<3?57:512
  const bob=(1-run)*Math.sin(clock*2.3)*.4
  g.drawImage(rig.cat,sx,sy,452,355,-31,-48+bob,62,48)
  g.restore()
}
