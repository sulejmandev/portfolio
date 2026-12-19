export const clamp=(x:number,lo=0,hi=1)=>Math.max(lo,Math.min(x,hi))
export const mix=(a:number,b:number,x:number)=>a+(b-a)*x
export function smooth(x:number,a=0,b=1){
  const n=clamp((x-a)/(b-a))
  return n*n*(3-2*n)
}
export function ramp(x:number,a:number,b:number,e=.17){
  const u=clamp((x-a)/(b-a))
  // Constant stride through the middle, easing only on departure and arrival.
  return (u<e?u*u/(2*e):u>1-e?1-e-(1-u)**2/(2*e):u-e/2)/(1-e)
}
export const time={
  home:4.4,window:6.6,
  about:9.1,chair:10.05,deskStand:11.55,door:14,stairs:16.2,
  walk:18.6,arch:23.1,platform:25.7
} as const
export type Place=keyof typeof time
export const stops=Object.keys(time) as Place[]
export const at=(n:number)=>stops.reduce((best,k)=>Math.abs(time[best]-n)<=Math.abs(time[k]-n)?best:k)
// Map both directions through the same knots. Allocate extra reading
// distance around the stationary desk without snapping the viewport.
export const roomStart=8.72, roomEnd=9.48
const knots=[
  [time.home,9.48],[time.window,12.38],[roomStart,15.08],[roomEnd,17.64],
  [time.chair,18.27],[time.deskStand,20.36],[time.door,22.78],[time.platform,34.48]
]
const scrollStart=knots[0][1]
const scrollLength=knots[knots.length-1][1]-scrollStart
function project(value:number,axis:0|1){
  const target=1-axis
  for(let i=1;i<knots.length;i++){
    const a=knots[i-1], b=knots[i]
    if(value<=b[axis])return mix(a[target],b[target],clamp((value-a[axis])/(b[axis]-a[axis])))
  }
  return knots[knots.length-1][target]
}
export const progress=(t:number)=>(project(t,0)-scrollStart)/scrollLength
export const fromScroll=(p:number)=>project(scrollStart+clamp(p)*scrollLength,1)
export const fromDrag=(origin:number,dy:number,length:number)=>
  fromScroll(progress(origin)+dy/Math.max(1,length))
export const laneProgress=(t:number)=>clamp((t-time.walk)/(time.arch-time.walk))
export const stairs=[365,398,432,466,500,534,568,602,636,670,704,738,773,810]
export const edges=[304,366,428,491,555,622,688,755,823,894,965,1034,1105]
export const tread=(x:number)=>stairs[edges.filter(e=>x>e).length]
export function stairPosition(n:number){
  const x=clamp(n,0,13)
  const k=Math.min(12,Math.floor(x)), p=x-k
  const center=(i:number)=>((edges[i-1]??162)+(edges[i]??1235))/2
  return {x:mix(center(k),center(k+1),p),y:mix(stairs[k],stairs[k+1],p)}
}


// A shared input axis keeps keyboard and touch reversible at doorways too.
export function directionFor(key:string){
  if(['ArrowRight','ArrowDown','d','D'].includes(key))return 1
  if(['ArrowLeft','ArrowUp','a','A'].includes(key))return -1
  return 0
}
export const advance=(t:number,direction:number,seconds:number)=>
  clamp(t+direction*seconds*1.19,time.home,time.platform)
