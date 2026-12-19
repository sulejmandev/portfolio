import {smooth, mix} from './path'
import type {Box, Art} from './plates'

type G=CanvasRenderingContext2D
type Gesture='typing'|'scratch'|'pet'|'ear'
const gestures:Gesture[]=['typing','scratch','typing','pet','ear']
const lengths={typing:3.3,scratch:1.74,pet:2.42,ear:1.32}
// No timers run in the background. The story supplies a paused clock in menus.
export class Rooftop {
  private start=0
  private current:Gesture='typing'
  private entered=false
  reset(){this.entered=false}
  draw(g:G,art:Art,r:Box,small:boolean,now:number,fade:number){
    if(!this.entered){this.entered=true;this.start=now;this.current='typing'}
    const duration=lengths[this.current]
    const t=(now-this.start)/duration
    if(t>1){
      const next=gestures.filter(k=>k!==this.current)
      this.start=now+2.4+Math.random()*3.7
      this.current=next[Math.floor(Math.random()*next.length)]
      return
    }
    if(t<=0)return
    const k=smooth(t,0,.33)*(1-smooth(t,.66,1))
    g.save()
    // The phone illustration has its own blocking and a different focal length.
    const factor=r.w/(small?898:1672)
    g.translate(r.x,r.y);g.scale(factor,factor)
    g.globalAlpha=fade
    if(this.current==='typing'){
      const x=small?407:1099,y=small?1434:656
      const sx=small?1.23:1
      g.fillStyle='#d4ff88'
      const count=Math.floor(t*34)%13
      for(let i=0;i<count;i++)g.fillRect(x+i*3*sx,y,2.5*sx,2*sx)
      if(Math.floor(t*21)%3)g.fillRect(x+count*3*sx+2,y-2,3,5)
      const hx=small?458:1122,hy=small?1464:689
      g.save();g.translate(hx,hy);g.scale(sx,sx)
      for(let j=0;j<3;j++){
        const up=Math.max(0,Math.sin(t*47+j*2))*4*k
        g.fillStyle='#ac8f83';g.fillRect(j*6,1-up,5,5+up)
        g.fillStyle='#e1d7a6';g.fillRect(j*6,-up,5,2)
      }
      g.restore()
    }else if(this.current==='ear'){
      const x=small?756:1474,y=small?1339:559
      g.translate(x,y);g.scale(small?1.02:1,small?1.05:1)
      const twitch=Math.sin(7*Math.PI*t)*k*6
      g.fillStyle='#e6d4a1'
      for(let i=0;i<7;i++)g.fillRect(2*i+twitch*(1-i/7),3*i,3,4)
    }else{
      const pet=this.current==='pet'
      const wave=k*Math.sin(4*Math.PI*t)
      const sx=small?663:1365,sy=small?1335:549
      const tx=pet?(small?769:1481)+wave*13:(small?602:1298)+wave*10
      const ty=pet?(small?1356:562)-wave*5:(small?1130:321)+wave*5
      const base=small?1.13:1
      const wristX=mix(sx+16,tx,k)
      const wristY=mix(sy+86,ty,k)-Math.sin(k*Math.PI)*(pet?105:36)
      const dx=wristX-sx,dy=wristY-sy,d=Math.max(1,Math.hypot(dx,dy))
      const bend=Math.sqrt(Math.max(0,(base*121)**2-(d/2)**2))
      const elbowX=sx+dx*.5-dy*bend/d,elbowY=sy+dy*.5+dx*bend/d
      const segment=(x:number,y:number,bx:number,by:number,crop:number[],width:number)=>{
        const [u,v,w,h]=crop
        g.save();g.translate(x,y);g.rotate(-Math.atan2(bx-x,by-y))
        g.drawImage(art.limbs,u,v,w,h,-width/2,-12,width,Math.hypot(bx-x,by-y)+29)
        g.restore()
      }
      g.globalAlpha*=smooth(k,.18,.82)
      segment(sx,sy,elbowX,elbowY,[55,80,235,475],base*58)
      segment(elbowX,elbowY,wristX,wristY,[505,68,180,575],base*46)
    }
    g.restore()
  }
}
