// All actors use a fixed pixel grid. Positions are sampled directly from the scroll position.
const bound=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const fade=(t,a,b)=>{const n=bound((t-a)/(b-a));return n*n*(3-2*n)};
const mix=(a,b,t)=>a+(b-a)*t;
const motionPref=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=motionPref.matches;
motionPref.addEventListener('change',()=>{reduced=motionPref.matches});
const small=matchMedia('(max-aspect-ratio:9/10)');
const face=[
'         kkkk  kk       ',
'       kkbbkkkbbkkk     ',
'    kkkbbuubbbbbbkkk    ',
'    kbbubbbbbbbbbbkbk   ',
'  kkbbuubkkkkbbbkbbbk   ',
'   kbbbbkbbbbkkkkbbkkk  ',
'  kbbkbkkbaaabbkabbbbk  ',
'  kbbbkaaaaaaaaakkbkbk  ',
'  kbbkaaaaaaafffakbbk   ',
'  kbbkaaakkaaaakkakbk   ',
'   kbkaaaaafffffaaak    ',
'   kakafkkffffffkkak    ',
'   kakafkkffffffkkak    ',
'   kaaaaffffffaaffak    ',
'    kkaaffffffffffak    ',
'      kbbaaffffabbbk    ',
'      kbbbaaaabbbbk     ',
'       kbbkkkkbbbk      ',
'     kppkbbbbbkkppk     ',
'    kwwppkkkkkppwwwk    ',
'   kpppppppaakppppppk   ',
'  kppupppukkkkupppuppk  ',
'  kpuubpupwbbwpupbuupk  ',
'  kkuukuppwbbwpupukukk  '];
const cat=[
'                    k   k ',
'                  kkokkkoK',
'    k            kofoooooK',
'  kok            koookookK',
'  koK           kooooooofK',
'   KookkkkkkkkkkoooooffffK',
'    kKoooroorooooroffffkk ',
'     korooorooooooofkkk   ',
'     koooooooooroofk      ',
'     kooaafffffoofk       ',
'      kfkokkkkffkok       '];
const colors={k:'#100e26',b:'#152131',u:'#3b4f69',p:'#40519b',w:'#cfff82',f:'#ffd090',a:'#e99164',o:'#ec8842',r:'#aa4335',K:'#36142a'};
function sprite(g,pattern,x,y,unit,blink=false){
  pattern.forEach((row,j)=>{
    for(let i=0;i<row.length;i++){
      const c=row[i];
      if(c===' ') continue;
      g.fillStyle=blink&&j===11&&i>6&&i<18?colors.f:colors[c];
      g.fillRect(x+i*unit,y+j*unit,unit,unit);
    }
  });
}
function buildWorld(canvas,invalidate){
  const g=canvas.getContext('2d',{alpha:false});
  const heads=[...document.querySelectorAll('.head')].map(el=>el.getContext('2d'));
  const images={};
  let w=0,h=0,mobile=false,blink=null,scale;
  let idle=false;
  const ready={};
  const els=selector=>Array.from(document.querySelectorAll(selector));
  const objects=els('#room-items button'),consoles=els('#machines button'),pins=els('#pins button');
  const door=document.querySelector('#door');
  const building=[[.27,.231],[.52,.17],[.48,.414],[.24,.466],[.723,.365],[.37,.665],[.645,.634],[.835,.723]];
  const devices=[[.245,.435],[.445,.45],[.637,.44],[.857,.45],[.23,.636],[.433,.638],[.64,.625],[.838,.63]];
  const assets=[small.matches?'phone':'sky','den','approach',small.matches?'cabin-phone':'cabin','hills','rail','workshop','atlas','shopA','shopB','arcade','mailroom','dawn','insideA','insideB','box-office',small.matches?'cabin':'cabin-phone',small.matches?'sky':'phone'];
  for(const [i,id] of assets.entries()){
    const img=new Image(); images[id]=img;img.decoding='async';
    if(i<2)img.fetchPriority='high';
    img.src='assets/'+id+'.webp';
    img.onload=async()=>{try{await img.decode()}catch{}ready[id]=true;invalidate()};
    img.onerror=()=>{ready[id]='error';invalidate()};
  }
  function resize(){
    mobile=small.matches;
    for (const [i,button] of consoles.entries()) {
      const names=['Design','Identity','Apps','APIs','Data','Infra','Reliability','Automation'];
      button.firstChild.textContent=mobile?names[i]:skills[i][0];
      button.title=skills[i][1];
    }
    const cw=canvas.clientWidth,ch=canvas.clientHeight;
    w=cw/2;h=ch/2;
    scale=Math.min(window.devicePixelRatio*2,1650/Math.max(w,h),Math.sqrt(1860000/(w*h)));
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    g.imageSmoothingEnabled=true;
    invalidate();
  }
  function place(node,x,y){
    const key=Math.round(x*2)+','+Math.round(y*2);
    if(node._pos===key)return;
    node._pos=key;
    node.style.left=(x*100/w)+'%';node.style.top=(y*100/h)+'%';
  }
  function cover(id,fx=.5,fy=.5,px=.5,py=.5,z=1){
    const ratio=images[id].naturalWidth/images[id].naturalHeight||1.777;
    const ww=Math.max(w,h*ratio)*z;
    return crop(id,ww,ww/ratio,fx,fy,px,py)
  }
  function shade(start,end){gradient([0,0],[start,end],['#060e1cf7','#080f21da','#08132694','#080f1d00'])}
  function ground(id,ww,hh,x,y){
    if(!images[id].naturalWidth)return;
    g.drawImage(images[id],x,y,ww,hh);
  }
  function fillScene(pic){
    const {id,x,y,width,height}=pic;
    if(height<h||width<w){
      g.save();g.globalAlpha=.25;draw(cover(id));g.restore();
    }
    ground(id,width,height,x,y);
  }
  function frame(id,ww,hh,x,y){return {id,width:ww,height:hh,x,y,X:u=>x+ww*u,Y:v=>y+hh*v}}
  function layer(a,fn){if(a<=0)return;g.save();g.globalAlpha=a;fn();g.restore()}

  const box=(x,y,width,height,color)=>{
    g.fillStyle=color;
    g.fillRect(Math.round(x),Math.round(y),Math.round(width),Math.round(height));
  };
  const rand=(a)=>Math.abs(Math.sin(a*36.174+5.73)*1634.537)%1;
  function line(x,y,x2,y2,c,size=1){
    const length=Math.ceil(Math.hypot(x2-x,y2-y));
    for(let k=0;k<=length;k++)box(mix(x,x2,k/(length||1)),mix(y,y2,k/(length||1)),size,size,c);
  }
  function gradient(from,to,colors){
    const shade=g.createLinearGradient(...from,...to);
    colors.forEach((c,i)=>shade.addColorStop(i/(colors.length-1),c));
    box(0,0,w,h,shade);
  }
  function glow(x,y,r,c){
    const l=g.createRadialGradient(x,y,0,x,y,Math.max(.1,r));
    l.addColorStop(0,c);l.addColorStop(1,c.slice(0,7)+'00');
    box(x-r,y-r,r*2,r*2,l);
  }
  function crop(id,width,height,fx=.5,fy=.5,px=.5,py=.5){
    const x=bound(w*px-width*fx,w-width,0), y=bound(h*py-height*fy,h-height,0);
    return {id,x,y,width,height,X:(u)=>x+width*u,Y:(v)=>y+height*v};
  }
  function draw(r){
    if(images[r.id].naturalWidth)g.drawImage(images[r.id],r.x,r.y,r.width,r.height);
  }
  function stars(clock,top,lower,count){
    for(let i=0;i<count;i++){
      const x=w*rand(i+8),y=h*mix(top,lower,rand(i+183));
      if(mobile&&x>w*.065&&x<w*.925&&y>h*.105&&y<h*.445)continue;
      const f=Math.sin(i*35+clock*(1.55+rand(i)*1.5));
      g.globalAlpha=bound(.36+.56*f);
      const c=i%3===0?'#ffdb98':'#fff9ef';
      box(x,y,1,1,c);
      if(i%5===0 && f>.68) {
        const length=f>.9?3:2;
        box(x-length,y,length*2+1,1,c);box(x,y-length,1,length*2+1,c);
        glow(x,y,8,'#f3ac7a49');
      }
    }
    g.globalAlpha=1;
  }
  function flock(x,y,v,clock,num){
    for(let i=0;i<num;i++){
      const phase=clock*7+i*1.7,xy=x+i*6*v,yy=y+v*(Math.cos(phase*.33)*1.5+Math.abs(3-i)*2);
      const wing=Math.round(Math.sin(phase)*1.4)*v;
      line(xy-2*v,yy+wing,xy,yy,'#321640',v);
      line(xy,yy,xy+2*v,yy+wing,'#321640',v);
    }
  }
  function roof(t,clock){
    const approach=fade(t,.2,6.5);
    const zoom=1+approach*.19;
    const width=mobile?Math.max(w,h*.513):Math.max(w,h*1.777);
    const height=mobile?width/.513:width/1.777;
    const pic=crop(mobile?'phone':'sky',width*zoom,height*zoom,mobile?.602:.764,mobile?.71:.54,mobile?.6-.11*approach:.764-.18*approach,mobile?.71:.54);
    const drop=fade(t,4,7.55);
    const y=-drop*h;
    g.save();
    g.translate(0,Math.round(y));
    draw(pic);
    stars(clock,.016,mobile?.45:.31,mobile?62:96);
    const s=(clock+2.7)%9;
    if(s<1.27){
      for(let j=0;j<19;j++){
        const p=(s*1.19-j*.016);
        if(p<0||p>1)continue;
        const x=w*(.79-p*.198),yy=h*(.044+p*.153);
        g.globalAlpha=Math.sin(p*Math.PI)*(1-j/19);
        box(x,yy,Math.max(1,w*.005),1,'#fffac8');
      }
      g.globalAlpha=1;
    }
    const sunX=pic.X(mobile?.25:.653),sunY=pic.Y(mobile?.60:.303);
    glow(sunX,sunY,h*.118,'#e2f4ff20');
    if(!reduced){
      const progress=((clock+3)%20)/20;
      flock(sunX+pic.width*(.055-progress*.55),sunY-h*.072-Math.sin(progress*3)*h*.065,1,clock,6);
    }
    for(let i=0;i<145;i++){
      const u=rand(i)* (mobile?.35:.56),v=mobile?.778+.22*rand(i+53):.66+rand(i+53)*.34;
      const x=pic.X(u),yy=pic.Y(v);
      const intensity=Math.sin(i*2.7+clock*(.45+rand(i+26)));
      if(intensity<.67) continue;
      g.globalAlpha=(intensity-.67)*2.3;
      box(x,yy,1+rand(i+6),1,'#ffd261');
      glow(x,yy,3,'#ffbf4566');
    }
    g.globalAlpha=1;
    if(!mobile){
      const path=[[.53,.735],[.502,.747],[.457,.759],[.445,.774],[.473,.79],[.48,.808]];
      for(let i=0;i<5;i++){
        let d=((clock/4+i*1.02)%5);
        const k=Math.floor(d);
        const x=pic.X(mix(path[k][0],path[k+1][0],d-k)),yy=pic.Y(mix(path[k][1],path[k+1][1],d-k));
        box(x,yy,2,1,i%2?'#ff6845':'#ffffbf');glow(x,yy,4,'#ffca615e');
      }
      gradient([0,h*.52],[w*.59,h*.52],['#060d1acc','#080f2060','#08102100']);
    }
    const cursor= Math.floor(clock*6)%8;
    if(cursor<6)box(pic.X(mobile?.418+.008*cursor:.635+cursor*.003),pic.Y(mobile?.808:.678),2,2,'#a6ffff');
    g.restore();
    if(drop>0)facade(Math.round(h+y)-1,t,clock);
  }
  function ivy(x,y,reach,drop,seed){
    const leaf=['#181d39','#203653','#205262','#3d775a','#71a657'];
    for(let j=0;j<11;j++){
      const len=Math.ceil((.19+rand(j+seed)*.81)*drop/5);
      let a=x+reach*rand(j+270+seed),b=y;
      for(let i=0;i<len;i++){
        const n=i*23+j+seed,dx=i%2?1:-1;
        a+=rand(n+702)*5-2.5;
        box(a,b,1,6,'#142541');b+=4;
        box(a+1,b+3,dx*5,4,'#12152f99');
        const v=rand(n+111);
        box(a,b,dx*6,4,leaf[Math.floor(v*3)]);
        box(a+dx,b-1,dx*4,3,leaf[1+Math.floor(v*3)]);
        box(a+dx*3,b-2,dx*2,2,leaf[2+Math.floor(v*3)]);
        if(v>.94)box(a+dx*2,b,2,2,'#b1c970');
      }
    }
  }
  // Travel down the face of the building. The room is rendered through the window aperture.
  function facade(top,t,clock){
    const z=fade(t,7.3,11);
    const width=mix(w*(mobile?.808:.59),w*1.04,z);
    const height=mix(h*(mobile?.39:.57),h*1.04,z);
    const x=(w-width)/2,y=(h-height)/2+top;
    g.save();
    g.beginPath();g.rect(0,top,w,h-top);g.clip();
    box(0,top,w,h,'#322448');
    for(let row=0;row<21;row++){
      const hh=Math.ceil(h/17),ww=Math.ceil(w/(mobile?5:11));
      for(let i=-1;i<=(mobile?5:11);i++){
        const left=i*ww+(row%2)*ww/2,yy=top+row*hh;
        const n=i+row*40;
        if(left>x&&left+ww<x+width&&yy>y&&yy+hh<y+height)continue;
        box(left,yy,ww-1,hh-1,['#304566','#2a4160','#2c3e5c','#374966'][Math.floor(rand(n)*4)]);
        box(left+1,yy,ww-3,1,'#fab6a839');
        box(left+ww-2,yy,1,hh-1,'#25204470');
        box(left+1,yy+hh-3,ww-2,2,'#15143645');
        for(let k=0;k<11;k++){
          const j=n*12+k;
          box(left+rand(j+3849)*(ww-6),yy+rand(j)*hh,1+rand(j+12)*5,1+rand(j+51),k%3?'#21214150':'#ff967023');
        }
        if(rand(n+32)>.68){
          const start=left+rand(n+788)*(ww-10);
          line(start,yy,start+4,yy+5,'#312343');
          line(start+4,yy+5,start,yy+8,'#312343');
          line(start,yy+8,start+6,yy+13,'#312343');
        }
      }
    }
    box(0,top,w,12,'#232043');box(0,top,w,3,'#bd7290');
    for(const l of [.02,.975]){
      box(l*w,top,6,h,'#241735');box(l*w+1,top,2,h,'#896387');
      for(let j=0;j<h;j+=40)box(l*w-2,top+j,10,3,'#342540');
    }
    for(const side of [x,x+width])glow(side,y+height*.54,h*.55,'#c1f97840');
    box(x-13,y+1,width+26,height+27,'#17133577');
    box(x-10,y-10,width+20,height+22,'#241b36');box(x-8,y-8,width+16,height+16,'#916177');box(x-6,y-6,width+12,height+12,'#cfff82');
    box(x-16,y-13,width+32,4,'#a77379');box(x-16,y-9,width+32,3,'#271a3f');
    g.save();g.beginPath();g.rect(x,y,width,height);g.clip();
    const inside=deskFrame(11),insideScale=mix(Math.max(width/inside.width,height/inside.height),1,z);
    g.translate(w/2,h/2+top);g.scale(insideScale,insideScale);g.translate(-w/2,-h/2);
    desk(11,clock);
    g.restore();
    const part=(1-fade(t,7.6,10.3))*.22*width;
    if(part>0){
      box(x+part,y,5,height,'#241a37');box(x+width-part-5,y,5,height,'#241a37');
      box(x+part+5,y,1,height,'#b1d679');box(x+width-part-6,y,1,height,'#b1d679');
      g.save();
      g.beginPath();g.rect(x,y,width,height);g.clip();
      g.globalAlpha=1-fade(t,8.1,9.9);
      for(let j=0;j<4;j++){
        const p=x+width*(.16+.235*j);
        line(p,y,p-height*.4,y+height,'#98bfff0c',j%2?2:6);
      }
      g.restore();
      box(x,y,width,Math.max(1,part*.18),'#30203f');
    }
    box(x-14,y+height+5,width+28,7,'#556b90');
    box(x-14,y+height+5,width+28,2,'#9fb1df');
    box(x-14,y+height+12,width+28,7,'#2a1b41');
    const edge=top-z*h*.34;
    ivy(2-z*w*.25,edge,mobile?40:w*.17,h*.53,1293);
    ivy(w+z*w*.25,edge,mobile?-47:-w*.17,h*.41,1073);
    ivy(x+width+6,y+height+4,-Math.min(width*.12,47),h*.21,2273);
    for(let i=0;i<11;i++){
      const tx=w*(i+.25)/11,ty=edge+30+Math.sin(i*.56)*10;
      if(i>0)line(tx-w/11,edge+30+Math.sin((i-1)*.56)*10,tx,ty,'#161532');
      box(tx-1,ty,3,5,'#241930');box(tx-2,ty+4,5,6,'#bbd879');
      box(tx-1,ty+5,3,4,'#fff8b0');glow(tx,ty+6,18,'#ff95328a');
    }
    g.restore();
  }
  function steam(x,y,size,clock){
    for(let i=0;i<12;i++){
      const f=(i/12+clock*.4)%1;
      g.globalAlpha=.48*(1-f);
      box(x+Math.sin(f*7.8+clock*1.5)*size*.08,y-f*size,size*.068,size*.13,'#fff1da');
    }
    g.globalAlpha=1;
  }
  function deskFrame(t){
    const drift=fade(t,11,19),zoom=fade(t,19,23.7);
    if(mobile){
      const ww=w*1.42,hh=ww/1.777;
      const size=mix(ww,Math.max(w/.28,h/.28)*1.02,zoom);
      return frame('den',size,size/1.777,w*.5-size*(.5+drift*.022),mix(h*.457-hh*.47,h*.5-size/1.777*.46,zoom))
    }
    const sz=Math.max(w,h*1.777);
    const width=mix(sz*(1.01+.035*drift),Math.max(w/.28,h/.29)*1.02,zoom);
    return crop('den',width,width/1.777,.494+.008*drift,.48);
  }
  function desk(t,clock){
    const pic=deskFrame(t);
    fillScene(pic);
    if(mobile){
      gradient([0,pic.y+h*.04],[0,pic.y-h*.096],['#07102100','#071021f5']);
      gradient([0,pic.Y(1)-h*.046],[0,pic.Y(1)+h*.04],['#07102100','#071021ff']);
    }
    const x=pic.X(.363),y=pic.Y(.325),width=pic.width*.281,height=pic.height*.292;
    g.save();g.beginPath();g.rect(x,y,width,height);g.clip();
    box(x-1,y-1,width+2,height+2,'#09122a');
    for(let i=0;i<12;i++){
      const ly=y+height*(.062+i*.072),lx=x+width*(.05+(i%4)*.045),len=.08+rand(i+99)*.37;
      const p=bound((clock*2.5%15)-i);
      const c=['#cfff82','#70cdd1','#7c9bff','#efedd8'];
      box(lx,ly,width*.1,Math.max(1,height*.02),c[i%4]);
      box(lx+width*.12,ly,width*len*p,Math.max(1,height*.02),c[(i+2)%4]);
      if(p>0&&p<1)box(lx+width*(.125+len*p),ly,width*.01,height*.026,'#fff');
    }
    g.restore();
    steam(pic.X(.345),pic.Y(.686),pic.height*.104,clock);
    glow(pic.X(.907),pic.Y(.47),pic.height*.18,'#ffdf7d22');
    const list=[[mobile?.238:.198,.37],[.49,.43],[mobile?.728:.747,.394],[.349,.707]];
    for(let i=0;i<list.length;i++)place(objects[i],pic.X(list[i][0]),pic.Y(list[i][1]));
  }
  function actor(x,y,sz,d,moving,flip,clock){
    const step=moving?Math.sin(d):0;
    const lift=moving?Math.abs(step)*2:Math.round(Math.sin(clock*3)*.55);
    g.save();g.translate(Math.floor(x),Math.floor(y));
    g.scale((flip?-1:1)*sz,sz);
    box(-11,0,23,2,'#0a0b2788');
    for(const side of [-1,1]){
      const footX=Math.round(step*side*6)+side*2;
      const footY=Math.round(-Math.max(0,side*Math.cos(d))*3*(moving?1:0));
      line(side*2-2,-12-lift,footX-2,footY-5,'#110f2b',5);
      line(side*2-1,-12-lift,footX-1,footY-5,'#252f49',3);
      box(footX-2,footY-3,7,4,'#110f2b');
      box(footX-1,footY-2,5,2,'#fff2be');
    }
    g.translate(0,-Math.round(lift));
    box(-7,-22,15,13,'#12102b');box(-6,-21,12,11,'#364780');
    box(-9,-21,5,10,'#171637');box(-8,-20,3,8,'#bb4a35');box(-8,-19,2,6,'#ffb14d');
    box(6,-19,4,7,'#12102b');box(7,-19,2,4,'#423698');
    box(7,-14,2,2,'#e99164');
    box(2,-17,1,6,'#252f49');box(3,-15,1,2,'#dc875b');
    box(0,-11,6,1,'#cfff82');
    const arm=Math.round(-step*6);
    line(-4,-20,arm-5,-13,'#0e112d',6);line(-3,-19,arm-4,-12,'#617fd9',4);
    box(arm-4,-10,4,3,'#ffbc77');
    sprite(g,face,-11,-40,1,Math.sin(clock*2.6)>.99);
    g.restore();
    const catX=x-(flip?-1:1)*sz*34;
    g.save();g.translate(Math.round(catX),Math.round(y));g.scale((flip?-1:1)*sz,sz);
    box(-11,0,22,2,'#08092077');
    const jump=moving?Math.round(2*Math.abs(Math.sin(d+.6))):0;
    for(const side of [-1,1]){
      const sidestep=moving?Math.round(Math.cos(d+.6)*side*3):side;
      for(const offset of [-6,5]){
        const foot=offset+sidestep;
        const lift=moving?Math.round(Math.max(0,-Math.sin(d+.6)*side)*2):0;
        line(offset-1,-5-jump,foot-1,-3-lift,'#24112c',4);
        line(offset,-5-jump,foot,-3-lift,side>0?'#ef9546':'#ac4933',2);
        box(foot,-1-lift,3,1,'#ffd6a1');
      }
    }
    sprite(g,cat,-14,-14-jump,1);g.restore();
  }


  // The camera tracks the actual opening in the left side of the room.
  // The next scene is drawn through that aperture before it fills the screen.
  function outOfRoom(t,clock){
    const n=fade(t,1.99,2.39);
    const pic=deskFrame(19);
    const cx=pic.X(.218),cy=pic.Y(.301);
    const maxZoom=Math.max(w/(pic.width*.25),h/(pic.height*.34))*1.02;
    const k=Math.pow(maxZoom,n);
    const x=mix(cx,w*.5,n),y=mix(cy,h*.5,n);
    g.save();g.translate(x,y);g.scale(k,k);g.translate(-cx,-cy);
    desk(19,clock);g.restore();
    if(n<=0)return;
    g.save();g.beginPath();
    const dx=pic.width*.125*k,dy=pic.height*.17*k;
    g.rect(x-dx,y-dy,dx*2,dy*2);g.clip();
    g.globalAlpha=fade(n,.16,.54);
    const z=mix(.42,1,n);
    g.translate(x,y);g.scale(z,z);g.translate(-w*.5,-h*.5);
    promenade(t,clock);
    g.restore();
  }

  // The skyline pans at street level until the camera follows the actor
  // through the stone arch. The doors slide apart as we step inside.
  function promenade(t,clock){
    const q=fade(t,2.37,2.97),entry=fade(t,2.889,3.125);
    const hh=Math.max(w/2.449,Math.min(h,1.67*w)),ww=hh*2.449;
    const ax=mix(.114,.827,q);
    const x0=bound(w*(.22+.42*q)-ax*ww,w-ww,0),y0=(h-hh)*.56;
    const scaleTo=Math.max(w/(ww*.168),h/(hh*.361))*1.03;
    const s=Math.pow(scaleTo,entry);
    const midX=mix(x0+ww*.827,w*.5,entry),midY=mix(y0+hh*.59,h*.5,entry);
    const pic=frame('approach',ww*s,hh*s,midX-ww*s*.827,midY-hh*s*.59);
    const px=pic.X(.827),py=pic.Y(.558);
    g.save();
    if(hh<h)box(0,0,w,h,'#07122f');
    draw(pic);
    if(hh<h){
      gradient([0,pic.Y(.08)],[0,pic.y],['#07122f00','#07122f']);
      gradient([0,pic.Y(.934)],[0,pic.Y(1)],['#07122f00','#07122f']);
    }
    for(const [a,b] of [[.123,.446],[.254,.36],[.575,.36],[.702,.50],[.951,.498]]){
      const x=pic.X(a);
      if(x>-.1*w&&x<1.1*w)glow(x,pic.Y(b),pic.height*(.108+.009*Math.sin(clock*2+53*a)),'#fdba3a5e');
    }
    g.restore();
    if(px-w<.1*pic.width){
      g.save();g.beginPath();
      const rx=pic.width*.0875,ry=pic.height*.204;
      g.moveTo(px-rx,pic.Y(.803));g.lineTo(px-rx,py);
      g.ellipse(px,py,rx,ry,0,Math.PI,2*Math.PI);
      g.lineTo(px+rx,pic.Y(.803));g.closePath();g.clip();
      // Save this exact arch clip. Painting the next scene begins its own
      // window path, which must not become the mask for the carriage doors.
      g.save();
      const open=fade(t,2.913,3.078);
      const v=mix(Math.min(.93,Math.max(rx*2/w,ry*2.36/h)),1,entry);
      g.translate(mix(px,w*.5,entry),mix(midY,h*.5,entry));g.scale(v,v);g.translate(-w*.5,-h*.5);
      train(3.2,clock);
      g.restore();
      g.globalAlpha=.48*(1-entry);box(0,0,w,h,'#030922');g.globalAlpha=1;
      if(open<1){
        for(const side of [-1,1]){
          g.save();g.translate(px+side*open*(rx+2),py);g.scale(side,1);
          const slat=(x,y,wi,hi,c)=>box(rx*x,ry*y,rx*wi,ry*hi,c);
          slat(-.012,-1.15,1.05,2.62,'#10182a');
          slat(.043,-1.04,.962,2.4,'#354477');
          slat(.061,-1.04,.938,1.58,'#b4947c');
          slat(.062,.52,.939,.071,'#d3fa86');
          slat(.084,-.783,.86,.98,'#162643');
          slat(.137,-.722,.755,.851,'#223f62');
          slat(.156,-.686,.722,.07,'#ffe1a7');
          slat(.188,-.541,.67,.46,'#ecac67');
          slat(.194,-.532,.092,.452,'#654444');
          slat(.658,-.54,.033,.452,'#965f47');
          slat(.106,.293,.086,.30,'#121832');
          slat(.033,-1,.018,2.4,'#5c779f');
          g.restore();
        }
      }
      g.restore();
    }
    const unit=Math.min(w/74,hh/175);
    const step=q*ww*.707/(unit*3.25);
    const run=q>.001&&q<.999&&Math.abs(prevWalk-q)>.000001;
    prevWalk=q;
    layer(fade(t,2.315,2.447)*(1-fade(t,2.889,2.992)),()=>{
      actor(pic.X(ax),pic.Y(.847-.119*fade(t,2.86,2.99)),unit*s*(1-.49*fade(t,2.872,2.993)),step,run,false,clock);
    });
  }
  let prevWalk=0;

  // The carriage is stationary in camera space. Only the scenery behind the
  // glass travels. The inner edge includes the silhouette of the passenger.
  const panes=[
    {size:[1672,941],rect:[546,225,1566,517],edge:[
      [547,322],[550,310],[558,300],[574,292],[601,289],[1520,228],
      [1537,231],[1554,240],[1563,251],[1566,265],[1566,479],[1562,494],
      [1555,504],[1541,512],[1523,515],[1510,499],[1497,494],[1457,494],
      [1454,487],[1458,469],[1463,450],[1455,434],[1443,422],[1428,410],
      [1416,412],[1411,409],[1383,416],[1362,428],[1354,437],[1340,445],
      [1338,461],[1345,476],[1357,483],[1365,478],[1369,496],[1365,507],
      [1374,511],[1374,516],[573,516],[559,510],[550,502],[547,488]]},
    {size:[1122,1402],rect:[278,547,1082,788],edge:[
      [279,595],[285,579],[294,568],[312,557],[338,555],[1045,549],
      [1059,552],[1073,565],[1081,580],[1081,752],[1076,768],[1064,780],
      [1049,786],[1001,786],[963,782],[943,776],[944,757],[951,741],
      [945,721],[937,711],[924,701],[911,696],[898,698],[882,694],
      [863,701],[850,707],[840,717],[823,724],[815,742],[820,756],
      [832,768],[842,767],[848,774],[847,786],[317,786],[300,782],
      [286,770],[279,754]]}
  ];
  const scenery=[
    ['rail',96,106,1294,396],
    ['hills',0,2,1254,309],['hills',0,316,1254,308],
    ['hills',0,630,1254,307],['hills',0,944,1254,309]
  ];
  function train(t,clock){
    const track=bound(t-3.2,0,4),i=Math.floor(track);
    const p=fade(track-i,.05,.95),q=i+p;
    const pane=panes[mobile?1:0], [iw,ih]=pane.size;
    const ww=mobile?w:Math.max(w,Math.min(h*1.54,w*1.22));
    const hh=mobile?Math.min(Math.max(w*ih/iw,Math.min(h*.64,w*1.38)),h*.814):Math.min(h,Math.max(ww*ih/iw,h*.91));
    const x=mobile?0:(w-ww)*.865,y=h-hh;
    const pic=frame(mobile?'cabin-phone':'cabin',ww,hh,x,y);
    box(0,0,w,h,'#0b1426');draw(pic);
    const X=a=>pic.X(a/iw),Y=b=>pic.Y(b/ih);
    const [l,top,r,bottom]=pane.rect;
    const a=X(l),b=Y(top),width=X(r)-a,height=Y(bottom)-b,span=width*1.16;
    const paneX=n=>a+width*.5+(n-q)*span;
    g.save();g.beginPath();
    for(const [u,v] of pane.edge)g.lineTo(X(u),Y(v));
    g.closePath();g.clip();
    const speed=Math.sin(p*Math.PI);
    for(let j=i;j<=Math.min(4,i+1);j++){
      const [name,sx,sy,sw,sh]=scenery[j],img=images[name];
      if(img.naturalWidth)g.drawImage(img,sx,sy,sw,sh,paneX(j)-span/2,b-1,span+1,height+3);
    }
    // A bridge pier between consecutive panoramas hides their shared edge.
    const seam=paneX(i+.5);
    if(speed>.02){
      box(seam-width*.008,b,width*.016+2,height+3,'#080f22');
      box(seam-width*.014,b,width*.009+1,height+3,'#23325a');
      box(seam+width*.007,b,width*.003+1,height+3,'#6d7592');
    }
    const unit=Math.max(.6,width/490);
    for(let k=0;k<28;k++){
      const tx=a+width*((10+rand(k+35)-q*.64)%1);
      const ty=b+height*(.12+.23*rand(k+82));
      const pulse=Math.sin(2.1*clock+k);
      if(pulse>.73)glow(tx,ty,unit*(2+2*pulse),'#fff4d87a');
    }
    // Near track-side lamps cross faster than the distant neighborhoods.
    if(speed>.001){
      const stride=width*.57;
      for(let k=0;k<4;k++){
        const u=a+stride*(k-(p*5)%1);
        const v=b+height*.47;
        g.globalAlpha=Math.min(1,speed*3);
        box(u-2*unit,v,5*unit,height*.58+2,'#0b1426');
        box(u,v,1.3*unit,height*.54,'#51678a');
        box(u-9*unit,v-7*unit,18*unit,6*unit,'#0d1429');
        box(u-6*unit,v-2*unit,12*unit,2*unit,'#fffaba');
        glow(u,v,unit*32,'#ffc1608c');
      }
      g.globalAlpha=1;
    }
    gradient([0,b],[0,b+height],['#04123949','#14245903','#12284e25']);
    g.restore();
    // Glints on the metal rail and fabric as each pool of light passes.
    const flash=speed*Math.pow(Math.cos(q*13),4);
    if(flash>.01)layer(flash*.35,()=>glow(w*.78,h*.64,w*.39,'#ffcd6c87'));
    glow(pic.X(mobile?.79:.819),pic.Y(mobile?.582:.555),hh*(.103+Math.sin(clock*2.7)*.007),'#85caff31');
    if(y>0)gradient([0,y],[0,y+hh*.16],['#0b1426','#0b142699','#0b142600']);
    if(mobile){
      gradient([0,y+hh*.04],[0,y+hh*.246],['#0b1426ed','#0b142682','#0b142600']);
    }else{
      gradient([w*.035,0],[w*.391,0],['#05112654','#05112632','#05112600']);
    }
  }

  function labFrame(){
    if(mobile){
      const ww=w*1.17,hh=ww/1.59;
      return frame('workshop',ww,hh,w*.5-ww*.545,h*.535-hh*.53)
    }
    const ww=Math.max(w,h*1.21),hh=Math.min(h,ww/1.55);
    return frame('workshop',ww,hh,(w-ww)*.55,(h-hh)*.58);
  }
  function lab(t,clock){
    const pic=labFrame();
    fillScene(pic);
    const v=fade(t,7.9,8.95);
    for(let i=0;i<devices.length;i++){
      const x=pic.X(devices[i][0]),y=pic.Y(devices[i][1]);
      place(consoles[i],x,y);
      const strength=.5+.4*Math.sin(clock*2+i*2);
      g.globalAlpha=strength;
      glow(x,y,pic.width*.069,i%2?'#b6ff785b':'#6cbaff50');
      box(x+pic.width*.026,y+pic.height*.023,pic.width*.005,1.9,'#ccff95');
      g.globalAlpha=1;
    }
    const unit=Math.max(1,Math.round(Math.min(pic.height/190,w/132)));
    const foot=pic.Y(mobile?.986:.906);
    if(foot<h)actor(mix(-45*unit,w*.19,v),foot,unit,v*18,v<.99,false,clock);
    gradient([0,0],[0,pic.Y(.345)],['#071120ee','#08101ac2','#0b101a00']);
    if(mobile)gradient([0,pic.Y(.98)],[0,pic.Y(1)+h*.107],['#07111d00','#07111dfa']);
  }
  function mapFrame(){
    if(mobile){
      const ww=w*1.33,hh=Math.min(.64*h,ww/1.44);
      return frame('atlas',ww,hh,w*.50-ww*.523,h*.495-hh*.465)
    }
    const ww=Math.max(w,h*1.325),hh=Math.max(h,ww/1.83);
    return frame('atlas',ww,hh,(w-ww)*.52,(h-hh)*.36)
  }
  function city(t,clock,k){
    const pic=mapFrame();
    fillScene(pic);
    const places=mobile?[[.254,.22],[.526,.115],[.49,.457],[.249,.463],[.73,.31],[.339,.718],[.627,.684],[.783,.861]]:building;
    places.forEach(([u,v],i)=>{
      const x=pic.X(u),y=pic.Y(v);
      place(pins[i],x,y);
      glow(x,y,14+Math.sin(clock*3+i)*4,'#cfff8240');
    });
    const ly=pic.Y(.236);
    gradient([0,0],[0,ly],['#071120ee','#08101aa8','#0b101a00']);
    gradient([0,h],[0,mobile?pic.Y(.96):h*.77],['#081124f5','#07112000']);
    // Little headlamps follow the avenue below the market.
    for(let i=0;i<4;i++){
      const p=((clock*.045+i*.23)%1);
      const x=pic.X(.37+.248*p),y=pic.Y(.595-.091*p+.024*Math.sin(p*3.14));
      box(x,y,1.4,1,'#ffe29b');glow(x,y,5,'#ffdf7378');
    }
  }
  function street(t,clock,back){
    const u=bound((t-12.35)/.86,0,8);
    const pos=Math.floor(u)+fade(u%1,.13,.87);
    const start=fade(t,11.65,12.35);
    const unitW=mobile?Math.max(w*.865,h*.385):Math.max(h*.779,w*.395);
    const hh=unitW/.75,footY=mobile?h*.869:h*.877;
    const anchor=mobile?.53:.723;
    const sx=anchor*w, left=sx-unitW*(pos+.5);
    const floor=footY-hh*.039;
    box(0,0,w,h,'#0c1c39');
    const panels=[['shopA',0,4,1,.918],['shopB',4,3,.75,.919],['arcade',7,2,1,.874]];
    for(const [id,offset,cnt,part,base] of panels){
      const px=left+unitW*offset,ww=unitW*cnt,ph=id==='arcade'?unitW*1.18:hh;
      const py=floor-ph*base;
      if(px>w||px+ww<0)continue;
      const img=images[id];
      if(img.naturalWidth)g.drawImage(img,0,0,img.naturalWidth*part,img.naturalHeight,px,py,ww+.6,ph);
      const bottom=py+ph;
      if(bottom<h){
        box(px,bottom-1,ww+1,h-bottom+3,'#101829');
        box(px,bottom,ww+1,1,'#63728f');
      }
    }
    // The pavement always meets the character's feet, including at the joins.
    const bottom=footY+hh*.027;
    gradient([0,h],[0,bottom-3],['#050914','#0c1626cf','#10182900']);
    const walking=(pos%1>.001&&pos%1<.999)||start<1;
    const unit=Math.max(1,Math.round(Math.min(w/110,hh/175)));
    const ax=sx-(1-start)*w*.31-Math.sin(pos*Math.PI*2)*unit*3;
    const step=pos*unitW/(unit*3.15)+start*12;
    actor(ax,footY,unit,step,walking,back&&walking,clock);
    const dx=sx+(Math.round(pos)-pos)*unitW;
    place(door,dx,floor-hh*.235);
    glow(dx,floor-hh*.25,unitW*.21,'#fbe89b2e');
    if(mobile)gradient([0,0],[0,Math.max(h*.60,floor-hh*.57)],['#071323','#091429','#0d1728f3','#101931d6','#111b2d00']);
    else shade(w*.663,0);
  }
  function post(t,clock){
    const pic=cover('mailroom',.809,.43,mobile?.5:.8,mobile?.285:.43);
    draw(pic);glow(pic.X(.145),pic.Y(.58),h*.195,'#fee47948');
    stars(clock,0,.08,11);
    if(mobile)gradient([0,h],[0,h*.32],['#081120e6','#0c152681','#08112000']);
  }
  function dawn(t,clock){
    const k=1-fade(t,21.3,22.7);
    const pic=mobile?frame('dawn',h*1.16,h*.653,w*.61-h*1.16*.767,h*.347)
      :cover('dawn',.76,.5,.754,.5,1+k*.085);
    fillScene(pic);
    const x=pic.X(.631),y=pic.Y(.321);
    glow(x,y,pic.height*.201,'#fff3a449');
    flock(x+pic.width*(.185-(clock*.012)%.53),y-pic.height*.092,1,clock,7);
    if(mobile)gradient([0,h*.21],[0,h*.6],['#0c1727','#0e1d33f5','#0b192854','#07142600']);
    else shade(w*.655,0);
  }
  function plane(t){
    const p=fade(t,20.52,22.26),fold=fade(t,20.34,20.75);
    if(t<=20.34 || t>=22.42)return;
    const x=w*(.25+.533*p+.14*Math.sin(2*Math.PI*p)),y=h*(.61-.31*Math.sin(p*Math.PI)-.19*p+.06*Math.cos(p*Math.PI*3));
    const sz=Math.min(h/260,w/202)*(1.1+.48*Math.sin(p*Math.PI));
    g.save();g.translate(x,y);g.rotate(-.32+.45*Math.sin(p*7-1.1));g.scale(sz,sz);
    g.globalAlpha=fade(t,20.34,20.47)*(1-fade(t,22.12,22.42));
    const poly=(c,points)=>{g.fillStyle=c;g.beginPath();for(const a of points)g.lineTo(...a);g.closePath();g.fill()};
    const d=1-fold;
    poly('#e8e8d9',[[-23,-14],[22,-12],[22,14*d],[-9-d*14,5+9*d]]);
    poly('#788fba',[[-9-d*14,5+9*d],[22,-12],[-6,16]]);
    poly('#d3dbef',[[-6,16],[22,-12],[7,14]]);
    poly('#ffffff',[[-23,-14],[22,-12],[-9-d*14,1+d*12]]);
    g.restore();
  }


  // Each reveal is a reversible function of scroll distance. The two layers
  // always overlap, even if the user changes direction during the transition.
  function reveal(p,paint,kind='rise'){
    if(p<=0)return;
    if(p>=1){paint();return}
    g.save();
    g.beginPath();
    if(kind==='doors'){
      const dx=w*.5*p;
      g.rect(w*.5-dx,0,dx*2,h);
    }else if(kind==='window'){
      const dx=w*.502*p,dy=h*.502*p;
      g.rect(w*.5-dx,h*.5-dy,2*dx,2*dy);
    }else{
      const n=34,cell=w/n;
      for(let i=0;i<n;i++){
        const dy=h*bound(p*1.24-.14*rand(i+7)-.1*Math.abs(1-2*i/n));
        g.rect(i*cell,kind==='sky'?0:h-dy,cell+1,dy+1);
      }
    }
    g.clip();paint();g.restore();
  }
  function zoom(amount,x,y,paint){
    g.save();g.translate(x,y);g.scale(amount,amount);g.translate(-x,-y);paint();g.restore()
  }
  function portrait(clock){
    const b=(clock%5.5)<.15;
    if(b!==blink){heads.forEach(ctx=>sprite(ctx,face,0,0,1,b));blink=b}
  }
  function canPaint(t){
    const all=[];
    if(t<1.45)all.push(mobile?'phone':'sky');
    if(t>.35&&t<2.39)all.push('den');
    if(t>1.99&&t<3.125)all.push('approach');
    if(t>1.99&&t<8.4)all.push(mobile?'cabin-phone':'cabin','rail','hills');
    if(t>7.63&&t<10.73)all.push('workshop');
    if((t>9.7&&t<12.38)||(t>20.74&&t<21.98))all.push('atlas');
    if(t>11.63&&t<19.45)all.push('shopA','shopB','arcade');
    if(t>18.95&&t<21.37)all.push('mailroom');
    if(t>21.23)all.push('dawn');
    return all.every(id=>!!ready[id]);
  }
  function drawTime(t,now,back,focus){
    const clock=reduced?1.6:now;
    portrait(clock);
    g.fillStyle='#081325';g.fillRect(0,0,w,h);
    if(t<1.44)roof(11*fade(t,0,1.44),clock);
    else if(t<1.99)desk(11+8*fade(t,1.44,1.99),clock);
    else if(t<2.39)outOfRoom(t,clock);
    else if(t<3.125)promenade(t,clock);
    else if(t<8.4){
      train(t,clock);
      reveal(fade(t,7.65,8.4),()=>lab(t,clock),'doors');
    }else if(t<10.73){
      const r=fade(t,9.71,10.73);
      g.save();g.translate(0,r*h*.4);lab(t,clock);g.restore();
      reveal(r,()=>zoom(1+(1-r)*.86,w*.49,h*.66,()=>city(t,clock)),'sky')
    }else if(t<12.38){
      const r=fade(t,11.5,12.38);
      const pic=mapFrame();
      zoom(1+r*1.18,pic.X(building[0][0]),pic.Y(building[0][1]),()=>city(t,clock));
      reveal(fade(t,11.68,12.38),()=>street(t,clock,back));
    }else if(t<19.45){
      const p=fade(t,18.95,19.45);
      zoom(1+p*.51,w*(mobile?.53:.723),h*.61,()=>street(t,clock,back));
      reveal(p,()=>post(t,clock),'window');
    }else if(t<21.37){
      const p=fade(t,20.74,21.37);
      zoom(1+.52*p,w*(mobile?.5:.8),h*.32,()=>post(t,clock));
      reveal(p,()=>zoom(1+(1-p)*1.17,w*.57,h*.45,()=>city(t,clock)));
    }else if(t<21.98){
      city(t,clock);
      reveal(fade(t,21.37,21.98),()=>dawn(t,clock),'sky');
    }else dawn(t,clock);
    plane(t);
  }
  resize();
  return {drawTime,resize,canPaint,devices,building};
}
