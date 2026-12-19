import {ids,type Chapter} from './scene.ts'
import {projects, skills, stations, about} from './data.ts'

export const titles=['Home','About me','Experience','Skills','Projects','Contact']
export const last=ids.length-1
export type Route={id:Chapter,index?:number}
const slugs=projects.map(p=>p.name.toLowerCase().replace(/\s+/g,'-'))
export const images=['roof','roof-phone','study','desk','rise','waiting','profile','rear','alley','station','commuter','entry','bend','coach','emptyseat','greeting','seated','rail','hills','views','workshop','atlas','mailroom','insideA','insideB','box-office']

export function address(id:Chapter,i?:number):string {
  if(i===undefined)return id
  switch(id){
    case 'projects': return slugs[i]??id
    case 'skills': return skills[i]?'skill-'+(i+1):id
    case 'experience': return i && stations[i]?'stop-'+(i+1):id
    case 'about': return i && about[i]?'about-'+(i+1):id
    default: return id
  }
}

const routes=new Map<string,Route>()
for(const id of ids)routes.set(id,{id})
function register(id:Chapter, list:unknown[]){
  list.forEach((_,index)=>routes.set(address(id,index),{id,index}))
}
register('projects',projects)
register('skills',skills)
register('experience',stations)
register('about',about)
for(const alias of ['chair','deskStand','window','door'])routes.set(alias,{id:'about'})
for(const alias of ['stairs','walk','arch','platform','train','boarding','turn','aisle','seat','stop-1'])routes.set(alias,{id:'experience'})
routes.set('street',{id:'projects'})
routes.set('sunrise',{id:'contact'})
export const resolveRoute=(key:string):Route=>routes.get(key.replace(/^#/,''))??{id:'home'}
export const clamp=(n:number,max=1)=>Math.min(max,Math.max(0,n))

// The station walk belongs to the space between two chapters. Keep it long
// enough to steer with a wheel without adding menu items or snap locations.
export const walkStart=1.26, walkEnd=1.74, walkingTime=16.4
const walkSpan=walkEnd-walkStart
const extra=5.52
export const trackLength=last+extra
export const project=(n:number)=>n+extra*clamp((n-walkStart)/walkSpan)
export const unproject=(n:number)=>n-extra*clamp((n-walkStart)/(walkSpan+extra))
export const walkTime=(n:number)=>walkingTime*clamp((n-walkStart)/walkSpan)
export const atTime=(seconds:number)=>walkStart+walkSpan*clamp(seconds/walkingTime)
const landmarks:Record<string,number>={chair:.68,deskStand:1.16,door:2.94,stairs:3.8,walk:5.65,arch:7.52,platform:8.18,train:10.48,boarding:11.58,turn:12.72,aisle:14,seat:15.55}
export function walkLink(hash:string){
  const seconds=landmarks[hash.replace(/^#/,'')]
  return typeof seconds==='number'?atTime(seconds):undefined
}
export function stageName(seconds:number){
  if(seconds<1.34)return 'chair'
  if(seconds<3.34)return 'door'
  if(seconds<4.1)return 'stairs'
  if(seconds<7.24)return 'walk'
  if(seconds<7.94)return 'arch'
  if(seconds<9.2)return 'platform'
  if(seconds<10.6)return 'train'
  if(seconds<12.16)return 'boarding'
  if(seconds<13.24)return 'turn'
  if(seconds<14.82)return 'aisle'
  return 'seat'
}

// Either side of a transition has a flat interval, so reading a page doesn't
// require holding the wheel at a single exact pixel. No settling timer.
export function camera(position:number,reduced=false) {
  const n=clamp(position,last)
  const a=Math.floor(n), fraction=n-a
  const t=reduced?Math.round(fraction):clamp((fraction-.26)/.48)
  const p=a===1?t:t*t*(3-2*t)
  return {a,b:Math.min(last,a+1),p,current:Math.round(n)}
}

export function stepFrom(position:number,dir:number,reduced=false){
  const {a,b,p,current}=camera(position,reduced)
  if (p>0 && p<1) return dir>0 ? b : a
  return clamp(current+dir,last)
}

// A clear interval between casts keeps both actors and interactive copy
// from crossing a moving edge together.
export const exposure=(p:number,incoming:boolean)=>clamp(((incoming?p:1-p)-.77)/.23)

// The camera is a pure function of distance. Painting the same position on
// the way back also restores the window edges and the skyline in reverse.
export function transition(a:number,p:number){
  const rest=1-p
  const scale=(n:number)=>'scale('+(1+n)+')'
  const shift=(x:number,y:number)=>'translate3d('+x+'%,'+y+'%,0)'
  switch(a){
    case 0: // Drop beneath the ledge to the room one floor below.
      return {out:shift(0,-100*p)+' '+scale(.11*p),into:shift(0,100*rest)+' '+scale(.09*rest),mask:''}
    case 1: return {out:"",into:"",mask:""} // Rendered by the station walk.
    case 2: // Step out into the workshop.
      return {out:shift(-35*p,0),into:shift(99.95*rest,0),mask:''}
    case 3:{ // A stepped skyline uncovers the district as the camera lifts.
      const points=[2,1,1,4,2,3,4,3,1,2,3,1,3,4,2,1].map((v,i)=>{
        const y=(p*120-v*5)+'%'
        return (i*6.25)+'% '+y+','+((i+1)*6.25)+'% '+y
      })
      return {out:shift(0,p*12)+' '+scale(.25*p),into:'',mask:'polygon(0 0,'+points.join(',')+',100% 0)'}
    }
    default: // Close in on the district and open the post office window.
      return {out:scale(.35*p),into:scale(.1*rest),mask:'inset('+(46*rest)+'% '+(50*rest)+'%)'}
  }
}
