(()=>{
'use strict';
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ignoreMobileResize:true});
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const text=(sel,str)=>{const el=$(sel);if(el.textContent!==str)el.textContent=str};
const chapters=[
 ['home','Home','The rooftop',0],
 ['about','About me','My room',1.87],
 ['experience','Experience','Night train',3.2],
 ['skills','Skills','The workshop',9.07],
 ['projects','Projects','City map',11.1],
 ['street','Project street','Eight buildings',12.35],
 ['contact','Contact','Post office',19.83],
 ['sunrise','Sunrise','The rooftop',22.7]
];
const positions=Object.fromEntries(chapters.map(c=>[c[0],c[3]]));
const end=positions.sunrise;
const stop=i=>3.2+i;
const shop=i=>12.35+i*.86;
const sections=all('main>section'),menu=$('#atlas-menu'),detail=$('#detail');
let target=0,position=0,dirty=true,station=-1,project=-1,direction=false;
let travel=null,snapTimer=0,held=false,lastPaint=0,lastRest=0;
const shutter=$('.shutter');
shutter.innerHTML='<i></i>'.repeat(20);
const hot=(id,items,onClick)=>{
  items.forEach((name,index)=>{
    const btn=document.createElement('button'),label=document.createElement('span');
    btn.className='hot';btn.style.animationDelay=(-index*.19)+'s';label.textContent=name;
    btn.appendChild(label);btn.addEventListener('click',()=>onClick(index,btn));$(id).appendChild(btn);
  });
};
hot('#room-items',about.map(a=>a[0]),(i,btn)=>{
  all('#room-items button').forEach(el=>el.classList.toggle('active',el===btn));
  text('#about-title',about[i][1]);text('#about-text',about[i][2]);
});
hot('#machines',skills.map(s=>s[0]),i=>skillDetail(i));
hot('#pins',projects.map(p=>p.name),i=>go(shop(i),'map'));
const world=buildWorld($('#world'),()=>dirty=true);
let lastIndex=0;
function mark(node,opacity){
  const value=opacity<.002?0:opacity>.998?1:+opacity.toFixed(3);
  if(value===node._alpha)return;
  node._alpha=value;
  node.inert=value<.42;
  node.style.opacity=value;
  node.style.visibility=value?'visible':'hidden';
}
function range(t,a,b,c,d){return fade(t,a,b)*(1-fade(t,c,d))}
function update(t){
  const hero=1-fade(t,.125,.51);
  const alpha=[hero,range(t,1.37,1.55,1.965,2.12),range(t,3.049,3.163,7.45,7.78),
    range(t,8.27,8.54,9.6,9.9),range(t,10.42,10.77,11.49,11.7),
    range(t,12.12,12.35,18.55,18.94),range(t,19.31,19.6,20.28,20.61),fade(t,21.94,22.43)];
  sections.forEach((el,i)=>mark(el,alpha[i]));
  mark($('.location'),hero);
  mark($('#platform-walk'),range(t,2.406,2.55,2.814,2.918));
  if(alpha[0]&&!reduced)sections[0].style.translate='0 '+(-26*(1-hero))+'px';
  if(alpha[2]){
    const i=bound(Math.round(t-3.2),0,stations.length-1);
    if(i!==station){
      station=i;const s=stations[i];
      text('#company',s.company);text('#role',[s.role,s.period].filter(Boolean).join(' · '));
      text('#station-no','STOP 0'+(i+1));text('#next-station',i===4?'Workshop':'Next stop');
      $('#demo-note').hidden=!s.sample;
    }
    const travelPhase=t-stop(i),part=fade(Math.abs(travelPhase),.24,.5);
    $('#company').style.opacity=$('#role').style.opacity=1-part;
    $('#company').style.translate=$('#role').style.translate=(-Math.sign(travelPhase)*part*5)+'% 0';
  }
  if(alpha[5]){
    const i=bound(Math.round((t-12.35)/.86),0,projects.length-1);
    if(i!==project){
      project=i;const p=projects[i];
      text('#project-name',p.name);text('#kind',p.type);text('#project-note',p.intro);
      text('#swap',i===7?'Post office':'Next project');
      $('#door').setAttribute('aria-label','Enter '+p.name);
    }
    const f=fade(Math.abs(t-shop(i)),.19,.43);
    $('.work .caption').style.opacity=1-.5*f;
    mark($('#door'),1-f);
  }
  lastIndex=alpha.indexOf(Math.max(...alpha));
}
// Allow enough physical scroll distance to walk from the desk to the train.
const lane=2.678, extra=2.12, door=1.87, platform=3.2;
positions.walk=lane;
for(let i=1;i<stations.length;i++)positions['stop-'+(i+1)]=stop(i);
const slugs=projects.map(p=>p.name.toLowerCase().replaceAll(' ','-'));
slugs.forEach((slug,i)=>positions[slug]=shop(i));
function address(t){
  const index=projects.findIndex((_,i)=>Math.abs(shop(i)-t)<.01);
  const key=index<0?Object.keys(positions).find(k=>Math.abs(positions[k]-t)<.01):slugs[index];
  if(key&&location.hash!=='#'+key)history.replaceState(null,'','#'+key);
}
const toScroll=t=>t+extra*bound((t-door)/(platform-door));
const fromScroll=p=>p-extra*bound((p-door)/(platform+extra-door));
const track=ScrollTrigger.create({
  trigger:'#rail',start:'top top',end:'bottom bottom',
  onUpdate:self=>{if(!travel&&!held){target=fromScroll(self.progress*(end+extra));scheduleSettle()}},
  onRefresh:self=>{world.resize();dirty=true;if(!travel&&!held)target=fromScroll(self.progress*(end+extra))}
});
function pixelFor(t){return track.start+(track.end-track.start)*toScroll(t)/(end+extra)}
function align(t){target=t;window.scrollTo(0,Math.round(pixelFor(t)))}
const rests=[0,positions.about,lane,...stations.map((_,i)=>stop(i)),positions.skills,positions.projects,...projects.map((_,i)=>shop(i)),positions.contact,end];
function closest(t){return rests.reduce((best,v)=>Math.abs(v-t)<Math.abs(best-t)?v:best)}
function scheduleSettle(){
  clearTimeout(snapTimer);
  snapTimer=setTimeout(()=>{
    if(travel||held||$('dialog[open]')||touching)return;
    if(Math.abs(position-target)>.05){scheduleSettle();return}
    let to=closest(target);
    const step=target-lastRest;
    if(to===lastRest&&Math.abs(toScroll(target)-toScroll(lastRest))>.06)to=rests[rests.indexOf(to)+Math.sign(step)]??to;
    if(Math.abs(target-to)>.008)go(to,'settle');
    else {lastRest=to;address(to)}
  },280);
}
function paint(ms,delta){
  if(document.hidden||held||$('dialog[open]'))return;
  const distance=target-position;
  const moving=Math.abs(distance)>.00012;
  if(!dirty&&!moving&&(reduced||ms-lastPaint<32))return;
  const dt=bound(delta,1,38);
  let next=target;
  if(!reduced&&!travel&&moving){
    const gain=1-Math.exp(-dt/68);
    const maxMove=dt*(.002+Math.min(.006,Math.abs(distance)*.002))*(position>1.96&&position<3.13?.39:1);
    next=position+bound(distance*gain,-maxMove,maxMove);
    if(Math.abs(next-target)<.0004)next=target;
  }
  if(!world.canPaint(next))return;
  if(Math.abs(position-next)>.00012)direction=next<position;
  if(dirty||next!==position)update(next);
  position=next;dirty=false;lastPaint=ms;
  world.drawTime(next,ms/1000,direction);
}
let touching=false;
gsap.ticker.add((time,delta)=>paint(time*1000,delta));
function interrupt(){
  if(travel){travel.kill();gsap.set('#world',{clearProps:'transform,transformOrigin'});gsap.set('.map',{clearProps:'opacity,visibility'});sections.forEach(el=>el._alpha=-1);dirty=true;travel=null;held=false;shutter.hidden=true;gsap.set(shutter.children,{scaleY:0});target=position;align(position)}
  clearTimeout(snapTimer);
}
function go(dest,source=''){
  const to=typeof dest==='number'?dest:positions[dest];
  if(!Number.isFinite(to))return;
  all('dialog[open]').forEach(d=>d.close());
  interrupt();
  const diff=Math.abs(to-position);
  const done=()=>{
    lastRest=to;
    align(to);dirty=true;travel=null;
    address(to);
  };
  if(reduced||diff<.01){done();return}
  if((diff>2.3&&source!=='settle'&&source!=='flight')||source==='map'&&diff>1.45){
    const strips=shutter.children;
    shutter.hidden=false;
    const order=to>position?'start':'end';
    const setting={duration:.23,stagger:{each:.009,from:order},ease:'power2.inOut'};
    travel=gsap.timeline({onComplete:()=>{shutter.hidden=true;done()}});
    if(source==='map'){
      const point=world.building[bound(Math.round((to-12.35)/.86),0,7)];
      travel.fromTo('#world',{transformOrigin:point[0]*100+'% '+point[1]*100+'%',scale:1},{scale:1.34,duration:.44,ease:'power2.in'})
        .to('.map',{autoAlpha:0,duration:.24},0);
    }
    travel.fromTo(strips,{scaleY:0,transformOrigin:'top'},{...setting,scaleY:1},source==='map'? .19:0)
      .call(()=>{align(to);dirty=true;gsap.set('#world',{clearProps:'transform,transformOrigin'});if(source==='map')gsap.set('.map',{clearProps:'opacity,visibility'});sections.forEach(el=>el._alpha=-1)})
      .set(strips,{transformOrigin:'bottom'}).to(strips,{...setting,scaleY:0});
    return;
  }
  const obj={t:position};
  const walk=to>=door&&to<=platform&&position>door-.06&&position<platform+.06;
  const duration=walk?Math.min(3.7,.4+2.5*diff):source==='flight'?2.7:source==='settle'?Math.min(1.15,.32+diff*.52):Math.min(1.82,.43+diff*.58);
  travel=gsap.to(obj,{t:to,duration,ease:walk?'sine.inOut':'power2.inOut',onUpdate:()=>align(obj.t),onComplete:done});
}
function jumpStreet(i){go(shop(i),'map')}
document.addEventListener('portfolio:project',e=>jumpStreet(e.detail));
document.addEventListener('portfolio:scene',e=>go(e.detail));
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-go]');
  if(btn)go(btn.dataset.go,btn.id==='fly'?'flight':'');
});
$('#next-station').onclick=()=>go(station<4?stop(station+1):'skills');
function anchorDetail(t){
  interrupt();align(t);position=lastRest=t;dirty=true;address(t);
}
$('#station').onclick=()=>{anchorDetail(stop(station));stationDetail(station)};
$('#enter').onclick=$('#door').onclick=()=>{anchorDetail(shop(project));projectDetail(project)};
$('#swap').onclick=()=>go(project===7?'contact':shop(project+1));
document.addEventListener('wheel',e=>{if(!$('dialog[open]')&&!e.target.closest('textarea'))interrupt()},{passive:true});
document.addEventListener('touchstart',()=>touching=true,{passive:true});
document.addEventListener('touchmove',e=>{if(!$('dialog[open]')&&!e.target.closest('textarea'))interrupt()},{passive:true});
for(const ev of ['touchend','touchcancel'])document.addEventListener(ev,()=>{touching=false;scheduleSettle()},{passive:true});
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||$('dialog[open]')||e.target.matches('input,textarea'))return;
  if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?'home':'sunrise');return}
  if(['ArrowDown','ArrowRight','PageDown','ArrowUp','ArrowLeft','PageUp'].includes(e.key)){
    e.preventDefault();
    const p=position;
    const dir=['ArrowDown','ArrowRight','PageDown'].includes(e.key)?1:-1;
    go((dir===1?rests.find(n=>n>p+.09):rests.findLast(n=>n<p-.09))??(dir===1?end:0));
  }
});
let initial=location.hash.slice(1);
if(Object.hasOwn(positions,initial)){
  position=lastRest=positions[initial];
  if(position)update(position);
  align(position);dirty=true;
}
window.addEventListener('hashchange',()=>go(location.hash.slice(1)));
window.addEventListener('resize',()=>{world.resize();dirty=true});
document.fonts.ready.then(()=>dirty=true);
document.addEventListener('visibilitychange',()=>{dirty=true});

// The travel menu uses the same target positions as the physical scroll.
chapters.forEach(([id,name,place])=>{
  const btn=document.createElement('button');btn.dataset.go=id;
  const s=document.createElement('span');s.textContent=place;btn.append(name,s);$('#directory').appendChild(btn);
});
$('#chapters').onclick=()=>{
  interrupt();all('#directory button').forEach((el,i)=>el.setAttribute('aria-current',String(i===lastIndex)));
  menu.showModal();
};
for(const modal of [menu,detail]){

  modal.querySelector('.dismiss').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
  modal.addEventListener('close',()=>{dirty=true});
}
const audio=$('#music');
audio.volume=.33;
$('#audio').onclick=async()=>{
  try{if(audio.paused)await audio.play();else audio.pause()}catch{$('#audio').title='Music unavailable'}
};
for(const event of ['pause','play'])audio.addEventListener(event,()=>{
  $('#audio').setAttribute('aria-pressed',String(!audio.paused));$('#audio use').setAttribute('href',audio.paused?'#mute':'#volume')
});


function setDetail(kicker,title,asset,focus,size,phoneFocus,phoneSize){
  interrupt();
  text('#detail-kind',kicker);text('#detail-title',title);
  const attrs={inside:'url(assets/'+asset+'.webp)',focus,size,'mobile-pos':phoneFocus,'mobile-size':phoneSize};
  Object.entries(attrs).forEach(([name,val])=>detail.style.setProperty('--'+name,val));
  const body=$('#detail-body');body.replaceChildren();
  if(!detail.open)detail.showModal();
  detail.scrollTop=0;
  return body;
}
function part(holder,tag,content,cls=''){
  const el=document.createElement(tag);if(content)el.textContent=content;
  if(cls)el.className=cls;holder.appendChild(el);return el;
}
function cta(div,label,fn,cls='primary'){
  const btn=part(div,'button',label,cls);btn.onclick=fn;return btn;
}
function projectDetail(i){
  const p=projects[i],j=i%4,x=j%2,y=Math.floor(j/2);
  // Scale past the atlas edge to prevent the neighboring quadrant from bleeding in.
  const desktopSize=innerWidth/innerHeight>=1.77?'202% auto':'auto 202%';
  const phoneHeight=Math.max(innerHeight*.55,innerWidth/1.77);
  const mobileSize='auto '+(phoneHeight*2.02)+'px';
  const sprite=i!==4;
  const focus=(x?'99.9%':'0%')+' '+(y?'99.9%':'0%');
  let phoneFocus=focus;
  if(sprite){
    const full=phoneHeight*2.02*1.777;
    const col=x*.5+.29;
    const shift=bound(full*col-innerWidth*.5,x*full/2+.5,(x+1)*full/2-innerWidth-.5);
    phoneFocus=-shift+'px '+(y?'100%':'0%');
  }
  const body=setDetail(p.kind,p.name,sprite?(i<4?'insideA':'insideB'):'box-office',sprite?focus:'center',sprite?desktopSize:'cover',sprite?phoneFocus:'80% 0',sprite?mobileSize:'auto 55svh');
  part(body,'h3',p.type);part(body,'p',p.detail);
  const example=part(body,'details','');
  part(example,'summary',p.action);part(example,'p',p.example);
  const actions=part(body,'div','','actions');
  cta(actions,'Back to street',()=>detail.close());
  cta(actions,'City map',()=>go('projects'),'minor');
}
function skillDetail(i){
  const skill=skills[i],point=world.devices[i];
  const focusX=bound((point[0]*2.45-.73)/1.45,0,1)*100;
  const phoneX=bound((point[0]*2.8-.5)/1.8,0,1)*100;
  const focusY=bound((point[1]*2.45-.51)/1.45,0,1)*100;
  const body=setDetail('Engineering Workshop',skill[1],'workshop',focusX+'% '+focusY+'%','245% auto',phoneX+'% '+focusY+'%','auto 128svh');
  part(body,'h3','What I build');part(body,'p',skill[3]);
  part(body,'h3','Technologies');part(body,'p',skill[2]);
  part(body,'h3','Applied in');
  const target=skill[4],elem=part(body,'div','','actions');
  if(target!==null)cta(elem,projects[target].name,()=>go(shop(target)));
  else if(i===7)cta(elem,skill[5],()=>{detail.close();$('#ask').click()});
  else cta(elem,skill[5],()=>go(stop(4)));
  cta(elem,'Back to the workshop',()=>detail.close(),'minor');
}
function stationDetail(i){
  const s=stations[i];
  const pos='89% 50%';
  const body=setDetail(s.area,s.company,small.matches?'cabin-phone':'cabin',pos,'cover','right 61%','115% auto');
  part(body,'h3',s.role);part(body,'p',s.summary);
  if(s.sample)part(body,'small','This company and role are placeholders.');
  const wrap=part(body,'div','','actions');
  cta(wrap,'Back to my seat',()=>detail.close());
  cta(wrap,i<4?'Next station':'Workshop',()=>go(i<4?stop(i+1):'skills'),'minor');
}
// Mail is drafted locally. Nothing is sent from the page.
const email='hello@sulejman.dev',note=$('#note');
$('#compose').addEventListener('submit',e=>{
  e.preventDefault();const raw=note.value.trim();
  if(!raw){note.setCustomValidity('Please enter a message.');note.reportValidity();return}
  note.blur();
  const action='mailto:'+email+'?subject='+encodeURIComponent('Hello from your portfolio')+'&body='+encodeURIComponent(raw);
  text('#mail-status','Finish sending in your email app. Your draft stays here.');
  location.href=action;
  go('sunrise','flight');
});
note.addEventListener('input',()=>note.setCustomValidity(''));
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(email);text('#copy','Copied!')}
  catch{const range=document.createRange();range.selectNodeContents($('.letter a'));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);text('#copy',document.execCommand('copy')?'Copied!':'Email selected')}
  setTimeout(()=>text('#copy','Copy email'),1900)
};
})();
