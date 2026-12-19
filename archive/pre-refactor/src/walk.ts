import type { Frame } from './scene'
import { clamp } from './journey'
import { traveler,tabby,drawChair,bag,piece,ease,ramp,mix } from './walker'

// All scene coordinates are in the same 1672 x 941 art space.
// Keep the bottom of the walkable floor accessible above the controls.
export interface Lens { x:number; y:number; scale:number }
export function lens(f:Frame,focus:number,z=1,v=470,anchor=.5,lower=0):Lens {
  const {w,h}=f
  const scale=Math.max(w/1672,h/941*(lower||1))*z
  const x=Math.min(0,Math.max(w-1672*scale,anchor*w-focus*scale))
  const y=941*scale<h ? h-941*scale : Math.min(0,Math.max(h-941*scale,h*.5-v*scale))
  return {x,y,scale}
}
export function paintBase(f:Frame,l:Lens,key:string){
  const {g,art,w,h}=f
  g.fillStyle='#091328'
  g.fillRect(0,0,w,h)
  g.save()
  g.translate(l.x,l.y)
  g.scale(l.scale,l.scale)
  g.drawImage(art[key],0,0,1672,941)
}
export function finish(f:Frame,l:Lens){
  const {g,w}=f
  g.restore()
  if(l.y>0){
    const grad=g.createLinearGradient(0,l.y,0,l.y+110)
    grad.addColorStop(0,'#091328');grad.addColorStop(1,'#09132800')
    g.fillStyle=grad
    g.fillRect(0,l.y-1,w,112)
  }
}
function lamp(f:Frame,x:number,y:number,r:number,strength:number){
  const {g,clock}=f
  g.save()
  const glow=g.createRadialGradient(x,y,0,x,y,r)
  glow.addColorStop(0,'#ffdf74');glow.addColorStop(1,'#ffb52600')
  g.globalCompositeOperation='lighter'
  g.globalAlpha=strength*(1+.22*Math.sin(2.7*clock+x))
  g.fillStyle=glow
  g.fillRect(x-r,y-r,r*2,r*2)
  g.restore()
}
function shelter(f:Frame,x:number,y:number,width:number){
  // Frame the cut with the near door jamb as it passes the lens.
  const {g,h}=f
  g.fillStyle='#060f1e'
  g.fillRect(x,y,width,h)
  for(const i of [0,.07,.12,.85,.93]){
    g.fillStyle=i===.07?'#6c5751':i===.93?'#466086':'#192641'
    g.fillRect(x+i*width,y,width*.026,h)
  }
}

export function roomLens(f:Frame,t=0){
  const narrow=f.w/f.h<.98
  const pan=ease(t,1.06,3.28)
  const first=narrow?.69:1
  const x=506+390*ramp(t,1.04,1.86)+453*ramp(t,2.16,3.22)
  const subject=narrow?mix(462,x-46,ease(t,.33,1.04)):mix(f.w/f.h>1.46?835:462,1345,pan)
  return lens(f,subject,1+(narrow?.1:.22)*pan,mix(490,580,pan),.5,mix(first,1,ease(t,0,.9)))
}
function sleepingCat(f:Frame,x:number,y:number){
  const {g,art}=f
  g.save();g.translate(x-676,y-737)
  piece(g,art.desk,'M630 733L630 714 635 704 633 689 649 697 660 697 666 690 673 692 687 687 703 691 715 702 719 717 715 731 702 736 643 738Z')
  g.restore()
}
export function bedroom(f:Frame,t=0){
  const {g,art}=f,l=roomLens(f,t)
  const rise=ease(t,.23,.94),pull=ease(t,.04,.46)
  const reach=ease(t,1.64,1.88)*(1-ease(t,2,2.27))
  const grab=ease(t,1.83,2.17)
  const x=560-24*pull-30*rise+390*ramp(t,1.04,1.86)+453*ramp(t,2.16,3.22)
  const y=751+22*rise-81*ease(t,2.94,3.32)
  paintBase(f,l,t<.22?'desk':t<.46?'rise':'study')
  lamp(f,471,442,106,.13)
  lamp(f,1140,258,105,.18)
  lamp(f,1380,262,90,.21)
  // Cursor on the monitor, kept separate from the HTML biography.
  g.fillStyle=Math.sin(f.clock*4)>0?'#dfff68':'#cfff8266'
  g.fillRect(396,522,5,7)
  if(t>=.46){
    drawChair(f,562+68*pull)
    const catX=mix(708,x-164,ease(t,1.48,1.91))
    if(t<.73)sleepingCat(f,730,737)
    else tabby(f,catX,741+23*ease(t,.72,.99)-58*ease(t,3.1,3.35),mix(67,97,ease(t,.72,.96)),(catX-677)/83)
    const leaning=Math.sin(Math.PI*rise)*.7+reach*.92
    const bearing=t<1.02||!!(f.backward&&t>1.16&&t<1.69)
    const striding=ease(t,1.04,1.14)*(1-ease(t,1.77,1.86))+ease(t,2.16,2.27)
    traveler(f,x,y,361-29*rise-32*ease(t,3.01,3.33),{
      left:bearing,phase:(x-506)/272,stride:striding,pack:grab>=1?1:0,
      lean:leaning,sit:1-rise,typing:1-ease(t,.06,.37),reach
    })
    if(grab<1)bag(f,mix(996,x-40,grab),mix(676,y-177,grab)-95*Math.sin(Math.PI*grab),1-grab*.2,-.3*Math.sin(grab*Math.PI))
  }
  finish(f,l)
}
function street(f:Frame,t:number){
  const {w,h,g}=f
  // Step down the three actual treads before starting the sidewalk gait.
  const step=ramp(t,3.24,4.15)*3
  const distance=clamp((t-4.15)/3.38)*1148
  const x=217+step*43+distance
  const y=720+step*34+5*ease(t,4.15,4.6)-62*ease(t,7.32,7.79)
  const near=1-ease(t,3.38,4.88),arch=ease(t,7.03,7.92)
  const z=1.08+.52*near+arch*.55
  const l=lens(f,x,z,570+102*near+40*arch,w/h<.98?.56:.4)
  // At the wider aspect ratios keep the foot line away from the toolbar.
  l.y=Math.max(h-l.scale*941,Math.min(l.y,h*.855-y*l.scale))
  // As the traveler reaches the clock the arch itself becomes the matte.
  // Project both ends of the lens, keeping those stone edges registered.
  const archEntry=ease(t,7.39,8.13)
  const oldFoot={x:l.x+l.scale*x,y:l.y+l.scale*y,s:l.scale}
  const target=Math.max(w/216,h/308)
  l.x=mix(l.x,w*.5-target*1486,archEntry)
  l.y=mix(l.y,h*.5-target*602,archEntry)
  l.scale=mix(l.scale,target,archEntry)
  paintBase(f,l,'alley')
  for(const [px,py] of [[96,505],[226,432],[500,382],[790,483],[1104,377],[1308,480],[1645,484]])lamp(f,px,py,79,.21)
  finish(f,l)
  if(archEntry>0){
    const X=(x:number)=>l.x+x*l.scale,Y=(y:number)=>l.y+y*l.scale
    g.save()
    g.beginPath()
    g.moveTo(X(1372),Y(769));g.lineTo(X(1372),Y(465))
    g.ellipse(X(1486),Y(465),114*l.scale,118*l.scale,0,Math.PI,2*Math.PI)
    g.lineTo(X(1600),Y(769))
    g.closePath()
    g.clip()
    g.globalAlpha=ease(t,7.31,7.60)
    platform(f,t)
    g.restore()
  }
  g.save()
  const enter=ease(t,7.35,7.8)
  // Step onto the foreground paving, keeping both feet on the near
  // side of the platform edge throughout the change of perspective.
  g.translate(mix(oldFoot.x,w*.49,enter),mix(oldFoot.y,h*.87,enter))
  g.scale(oldFoot.s,oldFoot.s)
  g.translate(-x,-y)
  g.globalAlpha=1-ease(t,7.59,7.69)
  const size=(196+8*near)*(1-.18*arch)
  const returnTrip=!!f.backward
  const u=step%1
  const stairs=step<3
  const catX=x-mix(53,129,ease(t,3.56,4.6))+mix(0,48,ease(t,6.9,7.72))
  const catY=stairs?Math.max(713,y-36):y-36+36*ease(t,4.15,4.47)
  tabby(f,catX,catY,size*.32,catX/57,returnTrip)
  traveler(f,x,y-(stairs?8*Math.sin(Math.PI*u):0),size,{
    phase:(returnTrip?-1:1)*(step*.5+distance/(196*272/333)),
    stride:stairs?.62:1,left:returnTrip
  })
  g.restore()
  // Near objects cross the camera faster than the neighborhood behind them.
  if(t>4.35&&t<7.1){
    const {g}=f
    for(const start of [4.62,6.45]){
      const x=w*(1.4-2.1*(t-start))
      const size=h*.031
      if(x < -size*2||x>w+size*2)continue
      g.fillStyle='#050e21'
      g.fillRect(x-size*.5,0,size,h)
      g.fillStyle='#1d2b4b';g.fillRect(x-size*.4,0,size*.14,h)
      g.fillStyle='#081127';g.fillRect(x-size*.9,h*.7,size*1.8,h*.3)
      g.fillStyle='#986539';g.fillRect(x-size*.9,h*.73,size*1.8,4)
    }
  }
}


// Cut the moving car from the fixed platform at the roof and nose.
// The left 127 px of the source contain a post, so continue the windows
// beneath it with a clean repeat of the adjoining carriage section.
function train(f:Frame,offset:number,open:number){
  const {g,art}=f
  g.save()
  g.translate(offset,0)
  g.save()
  g.clip(new Path2D('M-3 324H607L614 304H840L847 324H1395Q1460 324 1498 367Q1560 422 1610 588L1635 699V725Q1631 764 1598 767H-3Z'))
  g.drawImage(art.commuter,0,0,1672,941)
  g.drawImage(art.commuter,380,324,246,445,-3,324,143,445)
  g.drawImage(art.commuter,380,667,235,101,0,667,378,101)
  // The station clock and post remain in the foreground.
  g.drawImage(art.commuter,490,324,100,12,360,324,118,12)
  if(open>0){
    g.save()
    g.beginPath()
    g.roundRect(643,371,182,390,15)
    g.clip()
    g.drawImage(art.entry,605,185,460,654,642,370,184,392)
    for(let i=0;i<2;i++){
      g.drawImage(art.commuter,641+i*92,371,92,391,642+i*92+(i?1:-1)*93*open,371,93,391)
    }
    g.restore()
    lamp(f,735,764,150,.28*open)
  }
  g.restore()
  lamp(f,1607,627,154,.42)
  g.restore()
  g.save()
  g.clip(new Path2D('M51 306H97V604L109 609 102 621 120 650 104 673 105 687H291Q310 689 313 711L321 721 317 729 326 729Q335 707 354 715L366 728 369 744 366 768H0V633L22 616 52 622Z M355 299Q412 359 470 299Z'))
  g.drawImage(art.station,0,0,1672,941)
  g.restore()
  g.save()
  g.beginPath();g.arc(413,272,57,0,Math.PI*2);g.clip()
  g.drawImage(art.station,0,0,1672,941)
  g.restore()
}
function platform(f:Frame,t:number){
  const {w,h,g}=f
  const run=ramp(t,8.22,10.46)
  const distance=1654*(1-run)**2
  const enter=ease(t,10.44,11.76)
  const open=ease(t,10.53,11.18)
  const backStep=ease(t,11.19,12.18)
  const l=lens(f,mix(729,734,enter),1+.64*enter,470+137*enter,.5,.96)
  l.y=Math.min(0,Math.max(h-941*l.scale,mix(Math.min(l.y,h*.858-819*l.scale),h*.842-806*l.scale,enter)))
  paintBase(f,l,'station')
  if(distance<1650)train(f,-distance,open)
  lamp(f,516,105,76,.22)
  lamp(f,987,105,72,.21)
  // Push through the opening. Keep the platform actors in front of both
  // paintings and lock their feet to the threshold while switching lenses.
  const closer=ease(t,11.06,11.46)
  const inside=lens(f,836,1+.52*backStep,505+80*backStep)
  inside.y=Math.min(0,Math.max(h-941*inside.scale,h*.854-(881-151*backStep)*inside.scale))
  g.restore()
  if(closer>0){
    g.save()
    g.globalAlpha=closer
    g.drawImage(f.art.entry,inside.x,inside.y,1672*inside.scale,941*inside.scale)
    g.restore()
  }
  const x=mix(l.x+(676+48*enter)*l.scale,inside.x+851*inside.scale,closer)
  const y=mix(l.y+(819-15*enter)*l.scale,inside.y+(881-151*backStep)*inside.scale,closer)
  const height=mix(l.scale*296,inside.scale*(432-95*backStep),closer)
  const step=ramp(t,10.98,12.22)
  const moving=ease(t,10.98,11.4)
  const cross=ease(t,10.82,11.49)
  const gap=Math.min(height*.33,w*.214)
  const catX=x+gap*(1-2*cross)
  const behind=mix(0,height*.09,Math.sin(cross*Math.PI))
  const catY=Math.min(h*.95,y+behind+height*.014)
  if(t<8.18){
    const close=ease(t,7.68,8.18)
    g.save()
    g.globalAlpha*=ease(t,7.69,7.86)
    traveler(f,x,y+(1-close)*height*.063,height*(1.12-.12*close),{phase:close*.85,stride:1-close,rear:true})
    tabby(f,x+height*.28,y+height*(.085-.075*close),height*.34,close*1.65,false,true)
    g.restore()
  }else if(t<=10.96){
    g.save()
    g.translate(x,y)
    g.scale(height/296,height/296)
    g.translate(-676,-816)
    piece(g,f.art.waiting,'M620 662L631 619 649 602 652 589 666 588 649 580 640 551 653 529 670 522 681 518 699 524 707 533 715 539 710 562 717 570 708 590 702 597 722 614 732 676 720 701 715 729 716 789 726 806 719 818 688 819 671 813 662 817 638 819 637 810 645 792 646 704 634 699Z')
    piece(g,f.art.waiting,'M729 811L735 798 733 775 742 750 732 737 739 717 749 722 761 722 767 715 775 731 768 748 783 790 783 803 794 800 793 814 774 820 743 819Z')
    g.restore()
  }else{
    traveler(f,x,y,height,{phase:step*2.04,stride:moving,rear:true})
    tabby(f,catX,catY,height*.295,step*2.8,false,true)
  }
}
function vestibule(f:Frame,t:number){
  const m=ramp(t,12.04,13.4)
  const x=612+672*m
  const l=lens(f,x,1.03+.12*m,552,f.w/f.h<.98?.62:.5)
  const {g,h}=f
  l.y=Math.min(0,Math.max(h-l.scale*941,h*.87-854*l.scale))
  paintBase(f,l,'bend')
  // Keep the two wall-side seats in this row the same width as the pairs
  // in the aisle. A handrail hides their left edge at the partition.
  g.drawImage(f.art.bend,934,427,247,303,799,427,382,303)
  const tall=403-m*54
  const faceAway=m>.82
  const phase=m*2.13
  tabby(f,x-147,863-12*m,tall*.285,phase*2.35,f.backward)
  traveler(f,x,852-29*m,tall,{stride:1,phase,rear:faceAway,left:f.backward})
  lamp(f,460,41,99,.12)
  finish(f,l)
}
function aisle(f:Frame,t:number){
  const q=ramp(t,13.16,14.99)
  const l=lens(f,851,1+.24*q,503)
  paintBase(f,l,'coach')
  const s=1/(1+.69*q)
  const x=846+42*s-102*ease(q,.72,1)
  const feet=461+393*s
  const size=457*s
  traveler(f,x,feet,size,{rear:true,phase:q*3.11,stride:1})
  tabby(f,x-size*.236,feet+size*.088,size*.32,q*4.7,false,true)
  lamp(f,839,307,75,.16)
  finish(f,l)
}
export function threshold(f:Frame,p:number,first:()=>void,second:()=>void,hue:string,fromLeft=false){
  if(p<=0){first();return}
  if(p>=1){second();return}
  const {g,w,h}=f
  const width=Math.max(42,w*.085)
  const seam=w+width-(w+width*2)*(fromLeft?1-p:p)
  first()
  g.save()
  g.beginPath()
  g.rect(fromLeft?seam-w:seam,0,w,h);g.clip()
  second()
  g.restore()
  shelter(f,seam-width*.5,0,width)
  g.fillStyle=hue;g.fillRect(seam+width*.35,0,width*.018,h)
}
export function drawRoad(f:Frame,t:number){
  if(t<3.5){
    threshold(f,ease(t,3.08,3.48),()=>bedroom(f,t),()=>street(f,t),'#ffc369')
  }else if(t<8.13){
    street(f,t)
  }else if(t<12.35){
    threshold(f,ease(t,12,12.34),()=>platform(f,t),()=>vestibule(f,t),'#e7c17a')
  }else if(t<13.5){
    threshold(f,ease(t,13.06,13.49),()=>vestibule(f,t),()=>aisle(f,t),'#6888b6')
  }else aisle(f,t)
}
