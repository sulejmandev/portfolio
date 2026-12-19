import {mix, smooth as s, ramp, time} from './path.ts'

// Seat and floor contacts in the native 1672 × 941 room illustration.
export const seat={x:514,top:646,floor:761,height:414} as const
export type Point=[number,number]
const contactDepth=8
export function risePose(phase:number){
  const scale=seat.height/172
  const rise=s(phase,.28,1)
  const load=s(phase,.025,.4)
  const transfer=s(phase,.1,.79)
  const lean=mix(.12,.49,load)*(1-s(phase,.405,.97))
  // The front of each shoe always points toward the workstation here.
  // Hips slide to the lip before liftoff. The feet never follow the hips.
  const hipX=mix(0,29,transfer)
  const hipY=mix((seat.floor-seat.top)/scale+contactDepth,87,rise)
  const feet:[Point,Point]=[[37-hipX,-9],[21-hipX,-9]]
  const seatLoad=1-s(phase,.27,.48)
  return {
    x:seat.x-hipX*scale, floor:seat.floor, height:seat.height,
    hipY:-hipY,lean,feet,seatLoad,brace:s(phase,0,.25)*(1-s(phase,.5,1)),
    typing:1-s(phase,0,.245)
  }
}
// Each foot steps around in turn. The body pivots over the support foot.
// The final foot locations are the same as the idle right-facing rig.
export function turnPose(progress:number){
  const turn=s(progress,.025,.975)
  const left=s(progress,.01,.49),right=s(progress,.51,.99)
  const spread=Math.sin(turn*Math.PI)
  const angle=turn*Math.PI
  const hipY=-87+2.4*(Math.sin(left*Math.PI)+Math.sin(right*Math.PI))
  const feet:[Point,Point]=[
    [-8-2*Math.sin(left*Math.PI),-9-Math.sin(left*Math.PI)*4],
    [8+2*Math.sin(right*Math.PI),-9-Math.sin(right*Math.PI)*4]
  ]
  return {turn,spread,angle,hipY,feet,left,right}
}


export function departure(t:number){
  const {chair:sit,deskStand:stand,door:finish}=time
  const lift=(t-sit-.06)/(stand-sit-.51)
  const pivot=(t-stand+.45)/.45
  const q=ramp(t,stand,finish,.105)
  const seated=risePose(lift)
  const start=risePose(1)
  const distance=1350-start.x
  const x=q===0?seated.x:start.x+distance*q
  const floor=mix(seated.floor,713,q)+Math.sin(Math.PI*q)*24
  const height=seated.height*(1-(0.1)*s(q,.68,1))
  return {lift,pivot,q,x,floor,height,distance:distance*q,stand,finish}
}
