import {time, roomStart, roomEnd, clamp, mix, smooth as s, ramp, laneProgress, stairPosition} from './path'
import {Plates, camera, focus, X, Y, type Box} from './plates'
import {person, tabby, standUp, turnAround} from './actors'
import {departure} from './rise'

const wide=1672/941, block=1122/1402
const rand=(n:number)=>Math.abs(Math.sin(n*36.174+5.73)*1634.537)%1
type G=CanvasRenderingContext2D
function light(g:G,x:number,y:number,r:number,color:string,strength:number){
  if(strength<=0)return
  g.save()
  g.globalAlpha*=strength
  const l=g.createRadialGradient(x,y,0,x,y,r)
  l.addColorStop(0,color);l.addColorStop(1,color+'00')
  g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
}
function shade(g:G,r:Box,color:string,amount:number){
  g.save();g.globalAlpha*=amount;g.fillStyle=color;g.fillRect(r.x,r.y,r.w,r.h);g.restore()
}
function draw(g:G,img:HTMLImageElement,r:Box){
  g.drawImage(img,r.x,r.y,r.w,r.h)
}
export class World extends Plates {
  get mobile(){return this.w/this.h<=.9}
  clock=0; back=false; stride=0; reduced=false
  items:HTMLElement[]=[]
  get roofKey(){return this.mobile?'phone':'sky'}
  get trainKey(){return this.mobile?'platform-phone':'platform'}
  get full(){return {x:0,y:0,w:this.w,h:this.h}}
  camera(ratio:number,z=1,u=.5,v=.5,fx=.5,fy=.5){
    return camera(this.w,this.h,ratio,z,u,v,fx,fy)
  }
  // Place the door in the same world coordinates in both directions.
  inLane(t:number){
    const q=laneProgress(t), enter=s(t,time.arch+.04,time.platform-.44)
    const h=Math.max(this.h,this.w/2.449),w=h*2.449
    const u=mix(.114,.827,q)
    const baseX=clamp(this.w*mix(this.mobile?.32:.23,.68,q)-w*u,this.w-w,0)
    const z=Math.pow(Math.max(this.w/(w*.154),this.h/(h*.34))*1.08,enter)
    return focus(w*z,h*z,.827,.595,mix(baseX+w*.827,this.w*.5,enter),mix((this.h-h)*.56+h*.595,this.h*.5,enter))
  }
  roofFrame(){
    return this.camera(this.mobile?.513:wide,1,this.mobile?.61:.764,this.mobile?.71:.54,this.mobile?.61:.764,this.mobile?.71:.54)
  }
  roof(offsetY=0){
    const {w,h,ctx:g,mobile,clock:c}=this
    const r=this.roofFrame()
    r.y+=offsetY
    this.plate(this.roofKey,r)
    g.save()
    if(!mobile){
      const l=g.createLinearGradient(0,0,w*.62,0)
      l.addColorStop(0,'#060d1aba');l.addColorStop(1,'#06132200')
      g.fillStyle=l;g.fillRect(0,0,w,h)
    }
    g.save()
    for(let j=0;j<120;j++){
      const u=rand(21+j),v=rand(221+j)*.39
      if(mobile?v>.105:u>.58&&v>.31)continue
      const x=X(r,u),y=Y(r,v),q=Math.sin(c*1.8+j)
      g.globalAlpha=clamp(.38+.54*q)
      g.fillStyle=j%4?'#fffde6':'#9ed5ff'
      const sz=Math.max(1,Math.round(w/830))
      g.fillRect(x,y,sz,sz)
      if(q>.92&&j%3===0){g.fillRect(x-2*sz,y,5*sz,sz);g.fillRect(x,y-2*sz,sz,5*sz)}
    }
    for(let i=0;i<100;i++){
      const u=rand(i)*.52,v=(mobile?.794:.56)+.15*rand(i+88)
      g.globalAlpha=clamp(Math.sin(c*1.4+i*3)-.56)
      g.fillStyle='#fff4b6';g.fillRect(X(r,u),Y(r,v),2,2)
    }
    const f=(c+1)%9
    if(f<1.1)for(let j=0;j<24;j++){
      const q=f-.014*j
      g.globalAlpha=clamp((1-j/24)*(1-f)*2)
      g.fillStyle='#fff6d8';g.fillRect(w*(.82-.26*q),h*(.045+.135*q),3,2)
    }
    g.restore()
    const mx=mobile?.25:.651,my=mobile?.602:.304
    light(g,X(r,mx),Y(r,my),r.w*.105,'#a5cdff',.16)
    for(let i=0;i<5;i++){
      const x=X(r,mx+.48-((c+4)%22)*.042+i*.017)
      const y=Y(r,my-.04+Math.sin(i*.91)*.012)
      const wing=Math.round(Math.sin(i+c*5)*3)
      g.strokeStyle='#070e21';g.lineWidth=2;g.beginPath();g.moveTo(x-4,y-wing);g.lineTo(x,y);g.lineTo(x+4,y-wing);g.stroke()
    }
    g.restore()
  }
  roomBox():Box{
    if(!this.mobile)return this.camera(wide,1.036,.5,.48)
    const w=this.w*1.39,h=w/wide
    return {x:this.w*.5-w*.52,y:this.h*.417-h*.5,w,h}
  }
  // The reflection moves with the camera
  // while the room and sill stay anchored to the wall.
  glass(r:Box,inside:number,enter:number){
    const {ctx:g,art}=this
    const a={x:X(r,.429),y:Y(r,.224),w:r.w*.143,h:r.h*.0775}
    if(a.y>this.h||a.y+a.h<0)return
    g.save()
    g.beginPath();g.rect(a.x,a.y,a.w,a.h);g.clip()
    if(inside>0){
      const room=this.roomBox()
      const zoom=Math.max(a.w/room.w,a.h/room.h)
      const rw=mix(room.w*zoom,room.w,enter)
      const p=focus(rw,rw/wide,.5,.5,mix(X(a,.5),X(room,.5),enter),mix(Y(a,.5),Y(room,.5),enter))
      g.fillStyle='#091426';g.fillRect(0,0,this.w,this.h)
      draw(g,art.den,p)
      shade(g,p,'#04102b',.28*(1-s(inside,.12,.64)))
    }
    const mirror=1-s(inside,.16,1)*.86
    const strength=mirror*(1-s(enter,0,.76))
    if(strength>.001){
      g.save();g.translate(X(a,1),a.y);g.scale(-1,1)
      g.globalAlpha=.78*strength
      g.drawImage(art.rail,475+225*(1-inside),111,645,423,0,0,a.w,a.h)
      g.globalAlpha=strength
      const grad=g.createLinearGradient(0,0,a.w*.98,a.h*.36)
      const z=.46-.265*inside
      grad.addColorStop(0,'#3261a365');grad.addColorStop(z,'#98cbff10');grad.addColorStop(z+.005,'#bde0ff6e');grad.addColorStop(z+.054,'#bde0ff4f');grad.addColorStop(z+.055,'#bde0ff08');grad.addColorStop(1,'#283c7680')
      g.fillStyle=grad;g.fillRect(0,0,a.w,a.h);g.restore()
      g.globalAlpha=1-s(enter,.34,.87)
      const edge=X(a,.26-enter*.4)
      g.fillStyle='#08162b';g.fillRect(edge,a.y,a.w*.026,a.h);g.fillRect(a.x,Y(a,.19-enter*.32),a.w,a.h*.035)
      g.fillStyle='#6682ba';g.fillRect(edge+a.w*.019,a.y,a.w*.004,a.h)
      g.fillStyle='#f0cf84';g.fillRect(edge+a.w*.011,Y(a,.52),a.w*.009,a.h*.093)
    }
    g.restore()
  }
  window(t:number){
    const {w,h,mobile,ctx:g}=this
    const drop=s(t,4.57,5.77),close=s(t,5.34,6.6),inside=s(t,5.8,7.82),enter=s(t,7.28,roomStart)
    const start=Math.max(w*1.04,h*.98)
    const aperture=mix(start*.143,Math.min(w*(mobile?.756:.445),h*.882),close)
    const ww=mix(aperture,Math.max(w,h*1.51)*1.1,enter**1.85)/.143
    const hh=ww/block
    const y=mix(h+hh*.166,Math.min(h*.488,hh*.261),drop)
    const r=focus(ww,hh,.5005,.262,w*.5+Math.sin(close*Math.PI)*w*.07,mix(y,h*.5+Math.sin(enter*Math.PI)*h*.06,close))
    if(Y(r,.111)>0)this.roof(Math.min(0,Y(r,.111)-h)*.98)
    if(drop>0){
      // Only the camera moves from the edge of the seated rooftop to the window.
      const cut=.111
      const first=Y(r,cut)
      if(first>0){
        const height=r.h*(1-cut)
        g.save()
        g.globalAlpha=s(drop,0,.22)
        g.drawImage(this.art.building,0,cut*1402,1122,1402*(1-cut),r.x,first,r.w,height)
        shade(g,{x:r.x,y:first,w:r.w,h:height},'#081c4c',.26)
        g.restore()
      }else this.plate('building',r,1,0x9cb5e5)
      this.glass(r,inside,enter)
    }
    if(t>8.16)this.desk(s(t,8.16,roomStart))
  }
  desk(alpha=1,overlay=false){
    const {ctx:g,w,h,clock:c,mobile}=this
    const r=this.roomBox()
    if(alpha===1&&!overlay)this.plate('den',r)
    g.save();g.globalAlpha=alpha
    if(alpha<1||overlay){
      g.fillStyle='#081325';g.fillRect(0,0,w,h);draw(g,this.art.den,r)
    }
    if(mobile){
      for(const [y,j] of [[r.y,1],[Y(r,1),-1]]){
        light(g,w*.46,y-j*h*.085,w*.66,'#233b72',.33)
        const fade=g.createLinearGradient(0,y,0,y-j*h*.16)
        fade.addColorStop(0,'#081325');fade.addColorStop(1,'#08132500')
        g.fillStyle=fade;g.fillRect(0,y,w,-j*h*.16)
        const depth=Math.min(this.h*.12,r.h*.17)
        const grad=g.createLinearGradient(0,y,0,y+j*depth)
        grad.addColorStop(0,'#081325');grad.addColorStop(1,'#08132500')
        g.fillStyle=grad;g.fillRect(0,y,w,j*depth)
      }
    }
    const x=X(r,.362),y=Y(r,.324),sw=r.w*.28,sh=r.h*.295
    g.fillStyle='#09122a';g.fillRect(x,y,sw,sh)
    for(let i=0;i<12;i++){
      const t=clamp(c*2.5%15-i)
      const left=x+sw*(.044+i%4*.046),top=y+sh*(.058+i*.074)
      const colors=['#cfff82','#70cdd1','#7c9bff','#efedd8']
      g.fillStyle=colors[i%4];g.fillRect(left,top,sw*.1,sh*.02)
      g.fillStyle=colors[(i+2)%4];g.fillRect(left+sw*.12,top,sw*t*(.095+rand(i+99)*.39),sh*.02)
    }
    for(let i=0;i<14;i++){
      const u=(i/14+c*.475)%1
      g.globalAlpha=alpha*.5*(1-u)
      g.fillStyle='#ffefd0';g.fillRect(X(r,.379+Math.sin(u*7+c*2)*.006),Y(r,.695-u*.103),r.w*.003,r.h*.011)
    }
    g.restore()
    const pins=[[mobile?.234:.18,.356],[.49,.426],[mobile?.739:.724,.397],[.366,.672]]
    this.items.forEach((node,i)=>{
      const [u,v]=pins[i]
      const px=clamp(X(r,u),44,w-(i===2?58:40)),py=i===3&&!mobile?Math.min(Y(r,v),h*.68):Y(r,v)
      node.style.left=px+'px';node.style.top=py+'px'
    })
  }


  // Track the portal in the source drawing. The next camera stays behind
  // its frame until every edge has passed out of view.
  throughDoor(key:string,base:Box,bounds:number[],p:number,to:string,target:Box,tint:number){
    const [left,top,right,bottom]=bounds
    const u=(left+right)/2,v=(top+bottom)/2
    const zoom=Math.max(this.w/(base.w*(right-left)),this.h/(base.h*(bottom-top)))*1.025
    const z=zoom**s(p,.24,1)
    const r=focus(base.w*z,base.h*z,u,v,mix(X(base,u),this.w*.5,p),mix(Y(base,v),this.h*.5,p))
    this.plate(key,r,1,tint)
    if(p<=0)return r
    const g=this.ctx
    g.save()
    g.beginPath()
    g.rect(X(r,left),Y(r,top),r.w*(right-left),r.h*(bottom-top))
    g.clip()
    g.globalAlpha=s(p,0,.39)
    const d=mix(.67,1,p)
    g.translate(X(r,u),Y(r,v));g.scale(d,d);g.translate(-this.w*.5,-this.h*.5)
    draw(g,this.art[to],target)
    shade(g,this.full,'#05142e',.38-.22*p)
    g.restore()
    return r
  }

  // Hand off from the original rear view to a profile shot. A foreground
  // jamb travels between the two positions, never covering the full frame.
  changeAngle(t:number){
    const progress=s(t,roomEnd,time.chair-.025)
    if(progress>=1)return
    const {ctx:g,w,h}=this
    const width=Math.min(82,w*.087)
    const x=mix(w+width,-width,progress)
    g.save()
    g.beginPath();g.rect(0,0,Math.max(0,x),h);g.clip()
    g.translate(-w*progress*.073,0)
    this.desk(1,true)
    g.restore()
    const rim=g.createLinearGradient(x-width*.5,0,x+width*.5,0)
    rim.addColorStop(0,'#526781')
    rim.addColorStop(.06,'#142042')
    rim.addColorStop(.24,'#0a142a')
    rim.addColorStop(.91,'#090f21')
    rim.addColorStop(1,'#38506e')
    g.fillStyle=rim
    g.fillRect(x-width*.5,0,width,h)
  }
  // Joint positions stay in the native room coordinates as the camera moves.
  leavingSeat(t:number,r:Box,motion:ReturnType<typeof departure>){
    const {ctx:g,art,clock}=this
    const {lift,pivot,q,x,floor,height,distance,stand,finish}=motion
    const reverse=this.back&&q>.008&&q<.999
    g.save()
    g.translate(r.x,r.y);g.scale(r.w/1672,r.h/941)
    const exit=s(t,finish+.04,finish+.43)
    g.save();g.globalAlpha=1-exit
    if(pivot<=0){
      const seat=646
      shade(g,{x:x-43,y:seat-4,w:83,h:8},'#090f20',.57*(1-s(lift,.2,.59)))
      standUp(g,art,lift,clock)
      if(lift<.61){
        // The chair's near armrest lies above the seated thigh, then behind
        // the character as he shifts toward the aisle.
        g.save();g.globalAlpha=1-s(lift,.27,.61)
        g.beginPath();g.moveTo(465,599);g.lineTo(485,593);g.lineTo(534,594)
        g.lineTo(534,608);g.lineTo(515,611);g.lineTo(523,665);g.lineTo(505,666)
        g.lineTo(491,611);g.lineTo(464,609);g.closePath();g.clip()
        g.drawImage(art.exit,0,0)
        g.restore()
      }
    }else if(pivot<1){
      turnAround(g,art,x,floor,height,pivot)
    }else{
      const run=s(q,0,.051)*(1-s(q,.95,1))*this.stride
      person(g,art,x,floor,height,{
        distance:(reverse?-1:1)*distance*height/414,
        run,flip:reverse,clock
      })
    }
    g.restore()
    const catStart=282
    const cat=ramp(t,stand+.08,finish+.17,.16)
    const catX=mix(catStart,1268,cat)
    const catY=mix(783,721,cat)+Math.sin(Math.PI*cat)*18
    g.globalAlpha=1-s(t,finish+.01,finish+.28)
    tabby(g,art,catX,catY,height*.255,catX-catStart,s(cat,0,.04)*(1-s(cat,.94,1))*this.stride,clock,reverse)
    g.restore()
  }
  roomExit(t:number){
    const m=departure(t)
    const track=mix(428,1350,m.q)
    const base=this.camera(wide,mix(this.mobile?1.055:1.24,1.055,s(t,time.deskStand,time.door)),track/1672,.62,mix(.534,.62,m.q),.555)
    const landing=this.camera(wide,1.26,233/1672,365/941,.467,.688)
    const r=this.throughDoor('exit',base,[.742,.22,.884,.73],s(t,time.door+.17,time.door+.97),'stairs',landing,0xffffff)
    this.leavingSeat(t,r,m)
    light(this.ctx,X(r,.682),Y(r,.254),r.h*.139,'#ffe198',.36+.043*Math.sin(3*this.clock))
    this.changeAngle(t)
  }
  stairs(t:number){
    const {ctx:g,art,clock:c}=this
    const elapsed=t-time.door
    const p=ramp(elapsed,1.02,3.46,.07)
    const n=13*p+.5, a=stairPosition(n-.5),exit=s(elapsed,3.5,4.14)
    const u=mix(a.x/1672,.923,exit),v=a.y/941
    const base=this.camera(wide,1.26,u,v,.467,.688)
    const r=this.throughDoor('stairs',base,[.884,.41,.975,.864],s(elapsed,3.68,4.39),'approach',this.inLane(time.walk-.21),0xabc9ff)
    const px=r.w/1672
    g.save();g.globalAlpha=s(elapsed,.97,1.13)*(1-s(elapsed,3.64,4.02))
    const x=X(r,u),y=Y(r,v)
    const go=exit>0
    person(g,art,x,y,px*331,{step:go?undefined:n,run:go?Math.sin(exit*Math.PI):1,distance:exit*px*366,clock:c,flip:this.back})
    const ca=stairPosition(n-1.75)
    tabby(g,this.art,X(r,mix(ca.x/1672,.845,exit)),Y(r,ca.y/941),px*76,p*px*880,.9,c,this.back)
    g.restore()
    for(const [x,y] of [[.155,.129],[.47,.38],[.818,.298]])light(g,X(r,x),Y(r,y),r.h*.162,'#ffdc8d',.42)
  }
  platformBox(z=1){
    return this.mobile?this.camera(941/1672,z,.66,.603,.62,.59):this.camera(wide,z,.741,.602,.72,.593)
  }
  // The station arch is an actual matte. The view through it and the
  // final exterior use a common camera. No duplicate train inside the arch.
  lane(t:number){
    const {ctx:g,w,h,art,clock:c}=this
    const r=this.inLane(t)
    const entry=s(t,time.arch+.04,time.platform-.44),q=laneProgress(t)
    this.plate('approach',r,1,0x99bce8)
    const px=X(r,.827),py=Y(r,.555),rx=.086*r.w,ry=.202*r.h
    if(px-rx<w){
      g.save()
      g.beginPath()
      g.moveTo(px-rx,Y(r,.802));g.lineTo(px-rx,py)
      g.ellipse(px,py,rx,ry,0,Math.PI,Math.PI*2)
      g.lineTo(px+rx,Y(r,.802));g.closePath();g.clip()
      const target=this.platformBox()
      const z=mix(Math.max(.44,Math.min(.8,rx*2/w)),1,entry)
      g.translate(mix(px,w*.5,entry),mix(Y(r,.58),h*.5,entry))
      g.scale(z,z);g.translate(-w*.5,-h*.5)
      draw(g,art[this.trainKey],target)
      shade(g,this.full,'#030d26',.44*(1-entry))
      g.restore()
    }
    for(const [u,v] of [[.123,.446],[.254,.36],[.575,.36],[.702,.5],[.951,.498]]){
      if(X(r,u)>-.12*w&&X(r,u)<1.1*w)light(g,X(r,u),Y(r,v),r.h*.114,'#fcec91',.38+.08*Math.sin(c*2+u*51))
    }
    const u=.114+.713*q
    const leaving=s(t,time.walk-.21,time.walk)
    const height=r.h*.262*(.88+.12*leaving)*(1-.5*s(t,time.arch+.04,time.arch+1.15))
    const d=((u-.114)*r.w+leaving*.08*r.h)
    const pxMan=X(r,u),pyMan=Y(r,.768+.083*leaving-.115*s(t,time.arch+.01,time.arch+1.01))
    const away=s(t,time.arch,time.arch+.88)
    g.save();g.globalAlpha=s(t,time.walk-.21,time.walk-.04)*(1-away)
    person(g,art,pxMan,pyMan,height,{clock:c,distance:this.back?-d:d,
      run:Math.max(this.stride,Math.sin(pi*away)),flip:this.back})
    // Keep the cat on the same side when the player reverses direction.
    const gap=Math.min(.423*height,pxMan-32)
    tabby(g,this.art,pxMan-gap,pyMan-height*.002,height*.264,d*.91,this.stride,c,this.back)
    g.restore()
  }
  platform(t:number){
    const {ctx:g,art,clock:c,mobile}=this
    const r=this.platformBox()
    this.plate(this.trainKey,r)
    shade(g,r,'#112d61',mobile?.06:.17)
    const q=s(t,time.platform-.63,time.platform)
    const h=r.h*(mobile?.148:.251)
    const x=X(r,mobile?.348+q*.108:.315+q*.087)
    const y=Y(r,mobile?.73:.894)
    g.save();g.globalAlpha=q
    person(g,art,x,y,h,{clock:c,distance:q*r.w*.09,run:Math.sin(q*Math.PI)})
    tabby(g,this.art,x-h*.4,y,h*.26,q*r.w*.09,Math.sin(q*Math.PI),c)
    g.restore()
    const [x0,y0]=mobile?[.835,.596]:[.862,.654]
    light(g,X(r,x0),Y(r,y0),r.w*.099,'#fff1b0',.5+.04*Math.sin(c*2))
  }
  draw(t:number,clock:number,last:number,dt:number){
    this.begin()
    this.clock=this.reduced?1.6:clock
    const moving=Math.abs(t-last)>.00005
    if(moving)this.back=t<last
    const target=moving?1:0
    this.stride=mix(this.stride,target,1-Math.exp(-dt/.065))
    if(t<=time.home)this.roof()
    else if(t<roomStart)this.window(t)
    else if(t<=roomEnd)this.desk()
    else if(t<time.door+.97)this.roomExit(t)
    else if(t<time.walk-.21)this.stairs(t)
    else if(t<time.platform-.55)this.lane(t)
    else this.platform(t)
    this.paint()
  }
}
const pi=Math.PI
