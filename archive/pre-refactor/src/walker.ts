import type {Frame} from './scene'
import {clamp} from './journey'

type G=CanvasRenderingContext2D
type Point=[number,number]
const outline='#070b1a'
export const mix=(a:number,b:number,t:number)=>a+(b-a)*t
export function ease(t:number,lo:number,hi:number){
  const n=clamp((t-lo)/(hi-lo))
  return n*n*(3-2*n)
}
export const ramp=(t:number,lo:number,hi:number)=>clamp((t-lo)/(hi-lo))
export function shadow(g:G,x:number,y:number,w:number,h:number,alpha=.54){
  g.save()
  g.globalAlpha*=alpha
  g.fillStyle='#040921'
  g.beginPath()
  g.ellipse(x,y,w,h,0,0,Math.PI*2)
  g.fill()
  g.restore()
}

// Outlines in the illustration's native pixels. Retain the illustrated
// curls, collar, straps and coat when the joints change pose.
const masks=new Map<string,Path2D>()
export function piece(g:G,img:HTMLImageElement,d:string){
  let mask=masks.get(d)
  if(!mask){mask=new Path2D(d); masks.set(d,mask)}
  g.save()
  g.clip(mask)
  g.drawImage(img,0,0,1672,941)
  g.restore()
}
const sideHead='M1146 508L1144 496 1139 491 1139 476 1145 466 1143 460 1151 455 1158 448 1165 449 1169 443 1178 447 1183 443 1192 447 1201 447 1205 452 1213 452 1217 463 1210 472 1212 480 1217 486 1213 490 1212 504 1207 511 1191 513 1185 520 1161 516 1161 509Z'
const jacket='M1166 505L1146 507 1139 515 1136 527 1120 529 1111 540 1106 547 1098 566 1094 605 1100 617 1120 622 1137 623 1143 628 1192 633 1204 626 1201 592 1214 580 1217 566 1213 556 1203 553 1196 529 1203 517 1193 508Z'
const rearCoat='M841 550L834 541 836 515 847 485 861 469 872 462 875 444 895 437 926 441 935 461 951 479 962 507 963 540 951 564 950 582 941 598 933 605 864 606 852 599 848 580Z'
const rearHead='M867 430L865 415 859 409 861 395 866 391 867 383 872 381 875 375 884 376 890 371 896 375 905 371 914 373 918 380 929 383 931 390 936 401 932 414 930 428 920 437 919 446 881 446 878 435Z'
const chair='M477 604L520 598 545 600 548 612 539 617 521 617 524 645 565 636 571 589 584 559 605 540 641 535 654 541 650 568 643 592 642 649 645 670 632 689 585 696 584 720 632 733 642 744 638 755 623 755 614 747 579 740 580 762 559 764 552 739 502 748 493 758 476 756 477 744 496 733 555 722 554 693 474 685 464 678 464 656 479 648 506 647 505 617 478 615Z'
const satchel='M959 662L968 642 987 638 993 628 1006 628 1016 638 1028 641 1035 652 1041 691 1042 707 1034 716 962 716 951 706Z'
export function drawChair(f:Frame,x:number){
  const {g,art}=f
  g.save()
  g.translate(x-563,-1)
  shadow(g,561,752,101,12)
  piece(g,art.profile,chair)
  g.restore()
}
export function bag(f:Frame,x:number,y:number,scale:number,rotation=0){
  const {g,art}=f
  g.save()
  g.translate(x,y)
  g.rotate(rotation)
  g.scale(scale,scale)
  g.translate(-996,-677)
  piece(g,art.desk,satchel)
  g.restore()
}

function stroke(g:G,points:Point[],width:number,color:string){
  g.beginPath()
  points.forEach(([x,y],i)=>i===0?g.moveTo(x,y):g.lineTo(x,y))
  g.lineJoin='round';g.lineCap='round'
  g.lineWidth=width;g.strokeStyle=color;g.stroke()
}
function link(g:G,from:Point,knee:Point,to:Point,width:number,far=false){
  const path=[from,knee,to]
  stroke(g,path,width+6,outline)
  stroke(g,path,width,far?'#101934':'#172849')
  const edge:Point[] = path.map(([x,y])=>[x-width*.26,y-width*.045])
  stroke(g,edge,width*.34,far?'#1b2e51':'#274371')
  stroke(g,[edge[0],edge[1]],2.2,far?'#3e4e75':'#5d7db0')
  stroke(g,[[knee[0]-width*.32,knee[1]+5],[knee[0]+2,knee[1]]],3,'#101e38')
}

// Draw denim as two articulated parts, with a soft fold at the knee,
// a tapered cuff and a separate shoe rotating about the planted ankle.
function denim(g:G,a:Point,b:Point,top:number,bottom:number,dim:boolean){
  const dx=b[0]-a[0],dy=b[1]-a[1]
  const h=Math.hypot(dx,dy)
  g.save()
  g.translate(a[0],a[1])
  g.rotate(-Math.atan2(dx,dy))
  g.beginPath()
  g.moveTo(-top,-5)
  g.lineTo(top,-5)
  g.lineTo(top+1,h*.29)
  g.lineTo(bottom-1,h*.68)
  g.lineTo(bottom+1,h*.88)
  g.lineTo(bottom,h+3)
  g.lineTo(-bottom,h+4)
  g.lineTo(-bottom-1,h*.95)
  g.lineTo(-bottom+1,h*.83)
  g.lineTo(-top-1,h*.26)
  g.closePath()
  const color=g.createLinearGradient(-top,0,top,0)
  color.addColorStop(0,dim?'#293954':'#506191')
  color.addColorStop(.12,dim?'#1d2c51':'#20315c')
  color.addColorStop(.48,dim?'#101a39':'#162549')
  color.addColorStop(.8,'#0e1934');color.addColorStop(1,'#060c20')
  g.fillStyle=color;g.strokeStyle=outline;g.lineWidth=4;g.lineJoin='round';g.stroke();g.fill()
  stroke(g,[[-top+4,3],[-bottom+4,h-2]],1.4,'#37537f')
  for(const q of [.63,.86]){
    stroke(g,[[bottom-1,h*q],[1,h*q+4],[-6,h*q+4]],2.1,'#080e25')
    stroke(g,[[bottom-1,h*q+2],[1,h*q+5]],1.3,'#2e416d')
  }
  g.restore()
}
function sneaker(frame:Frame,x:number,y:number,angle:number,far:boolean){
  const {g,art}=frame
  g.save()
  g.translate(x,y)
  g.rotate(angle+.31)
  g.scale(.975,.975)
  if(far)g.globalAlpha*=.98
  g.translate(-1215,-771)
  piece(g,art.profile,'M1188 736L1214 723 1222 738 1236 741 1247 739 1255 743 1255 751 1242 760 1211 774 1204 771 1197 752Z')
  g.restore()
}

// During stance the foot travels back at the same rate as the body
// travels forward. The knee is the forward intersection of two circles.
function step(phase:number){
  const f=phase-Math.floor(phase)
  const k=clamp((f-.5)*2)
  return {
    x:f<.5?68-272*f:-68+136*k-18*Math.sin(k*Math.PI*2),
    lift:Math.sin(k*Math.PI)*26,
    tilt:Math.sin(k*Math.PI)*(.45-.58*k)
  }
}
function kneeBetween(hip:Point,ankle:Point):Point{
  const dx=ankle[0]-hip[0],dy=ankle[1]-hip[1]
  const distance=Math.max(1,Math.hypot(dx,dy))
  const flex=Math.sqrt(Math.max(0,71**2-distance**2/4))/distance
  return [hip[0]+dx*.5+dy*flex,hip[1]+dy*.5-dx*flex]
}

type Pose={
  left?:boolean
  stride?:number
  phase?:number
  sit?:number
  lean?:number
  pack?:number
  reach?:number
  typing?:number
  rear?:boolean
}

export function traveler(frame:Frame,x:number,y:number,height:number,pose:Pose={}){
  const {g,art}=frame
  const {left=false,stride=0,phase=0,sit=0,lean=0,pack=1,reach=0,typing=0,rear=false}=pose
  g.save()
  g.translate(x,y)
  const scale=height/(rear?404:333)
  g.scale(left?-scale:scale,scale)
  const beat=phase*Math.PI*2
  shadow(g,0,-1,rear?64:70,10,.42)
  if(rear){
    const bob=4*Math.cos(beat*2)*stride
    const sway=4*Math.sin(beat)*stride
    for(const side of [-1,1]){
      const foot=step(phase+(side===1?0:.5))
      const lift=foot.lift*stride
      const fx=side*(23+stride*Math.sin(beat)*4)+sway
      const fy=-lift*1.12-foot.x*.18*stride
      const hip:Point=[side*20+sway,-182+bob]
      const knee:Point=[side*(23-lift*.13),-100+fy*.38]
      const ankle:Point=[fx,fy-31]
      denim(g,hip,knee,23,18,side<0)
      denim(g,knee,ankle,18,14,side<0)
      shadow(g,fx,4-lift*.36,21,5,.35)
      g.save()
      g.translate(fx,fy)
      if(lift>7){
        g.rotate(-side*.17)
        g.translate(-890,-776)
        piece(g,art.rear,'M872 734L877 717 886 702 899 697 908 701 917 719 911 741 902 764 894 777 882 777 875 769Z')
      }else{
        g.scale(side,1)
        g.translate(-923,-758)
        piece(g,art.rear,'M907 716L934 713 939 732 945 742 942 752 936 756 912 757 904 751Z')
      }
      g.restore()
    }
    g.translate(sway,bob)
    g.save();g.translate(-898,-774);piece(g,art.rear,rearCoat);g.restore()
    g.translate(sway*.2,1)
    g.translate(-898,-774)
    piece(g,art.rear,rearHead)
    g.restore()
    return
  }
  const hipY=-158+sit*66-stride*Math.sin(beat)**2*6+lean*8
  for(const side of [-1,1]){
    const far=side<0,foot=step(phase+(far?.5:0))
    const ankleX=mix(side*11+sit*77,foot.x,stride)
    const ankleY=-foot.lift*stride-(far?5:0)
    const hip:Point=[side*6,hipY],ankle:Point=[ankleX,ankleY-26]
    const knee=kneeBetween(hip,ankle)
    denim(g,hip,knee,20,15,far)
    denim(g,knee,ankle,15,12,far)
    sneaker(frame,ankleX,ankleY,foot.tilt*stride,far)
  }
  g.translate(0,hipY)
  g.rotate(lean*.35+stride*(.038+Math.cos(beat)*.023))
  if(pack>=.99){
    g.save()
    g.translate(-1167,-618)
    piece(g,art.profile,jacket)
    g.restore()
  }else if(sit>.25){
    // The hand follows the chair arm until his weight is on his feet.
    g.save()
    g.translate(3,1)
    g.scale(-1,1)
    g.translate(-538,-654)
    piece(g,art.rise,'M472 560L514 528 526 532 552 542 570 567 594 614 593 632 570 635 562 654 541 655 535 639 520 630 498 596Z')
    g.restore()
  }else{
    stroke(g,[[0,-64],[0,-9]],76,outline)
    stroke(g,[[0,-65],[0,-10]],68,'#132343')
    stroke(g,[[-22,-66],[-23,-18]],14,'#24385c')
    stroke(g,[[-34,-72],[-26,-95],[8,-89]],29,outline)
    stroke(g,[[-34,-72],[-26,-95],[8,-89]],22,'#22375d')
    stroke(g,[[1,-88],[20,-83]],23,'#9cd434')
    stroke(g,[[17,-84],[18,-83]],16,'#14213e')
    if(pack>0)bag(frame,-38,-32,.82)
    const wrist:Point=[mix(5+reach*52+typing*44,79,typing),-5-reach*4-typing*73]
    link(g,[0,-65],[typing*26-3,-23-typing*25],wrist,24)
    stroke(g,[wrist,[wrist[0]+8,wrist[1]-4]],14,'#ffa670')
  }
  g.translate(0,-102)
  g.rotate(-lean*.2+Math.sin(beat)*stride*.02)
  g.translate(-1171,-516)
  piece(g,art.profile,sideHead)
  g.restore()
}

const catHead='M945 702L945 690 949 682 960 689 970 686 976 681 980 695 993 705 991 713 978 720 956 719Z'
const catBody='M899 719L910 709 924 706 944 707 952 700 976 708 969 732 958 740 944 738 919 734 906 744 897 738Z'
export function tabby(frame:Frame,x:number,y:number,height:number,phase:number,left=false,rear=false){
  const {g,art}=frame
  const unit=height/96
  g.save()
  g.translate(x,y);g.scale(left?-unit:unit,unit)
  const beat=phase*Math.PI*2
  shadow(g,0,0,rear?24:46,5,.45)
  const sway=Math.cos(beat)*2
  if(rear){
    g.scale(.60,.60)
    for(const side of [-1,1]){
      const lift=12*(1+side*Math.sin(beat))
      const k=side*15
      stroke(g,[[k,-60],[k+side*4,-36-lift*.2],[k,-7-lift]],15,'#923812')
      stroke(g,[[k,-58],[k+side*4,-36-lift*.2],[k,-7-lift]],11,'#ea8439')
      stroke(g,[[k,-6-lift],[k+2,-6-lift]],11,'#ffefdc')
    }
    g.translate(sway,-2*Math.abs(sway))
    g.translate(-804,-824)
    piece(g,art.rear,'M778 780L782 759 779 742 774 729 765 724 758 710 757 690 765 670 777 661 785 665 785 678 778 693 780 710 789 717 783 696 788 678 804 689 821 688 836 678 835 692 841 704 835 724 825 732 832 756 829 772 819 785 806 795 789 791Z')
    g.restore()
    return
  }
  for(const leg of [-1,1]){
    for(const side of [-1,1]){
      const foot=step(phase+(side===1?.5:0)+(leg===1?.22:0))
      const ax=leg*24+foot.x*.24
      const ay=-foot.lift*.27-(leg===-1?0:3)
      stroke(g,[[rear?side*11:leg*23,-29],[ax-3,-16+ay*.5],[ax,ay-4]],10,side<0?'#933918':'#ef8f32')
      stroke(g,[[ax,ay-4],[ax+3,ay-4]],7,'#fff1c9')
    }
  }
  g.translate(0,-Math.abs(sway))
  g.save();g.translate(-937,-760)
  piece(g,art.profile,catBody)
  g.translate(0,Math.sin(beat)*2)
  piece(g,art.profile,catHead)
  g.restore()
  let last:Point=[rear?-2:-35,-36]
  for(let i=1;i<=12;i++){
    const q=i/12
    const pt:Point=[last[0]-Math.cos(q*3.3+Math.sin(beat*.5-q)*.32)*5.5,last[1]-Math.sin(q*2.65)*6.4]
    stroke(g,[last,pt],10,i>=11?'#ffe5b0':i%3===0?'#9f411a':'#f69439')
    last=pt
  }
  g.restore()
}
