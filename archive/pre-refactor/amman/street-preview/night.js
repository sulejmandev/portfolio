import {T,node,panel,picture,sign,screen,monitor,drafting,HOT,ICE,FIRE,MIST,DIM,DARK,NIGHT,ink,edge,blue,room,counter,chair,lamp,palm,ease,lerp,seeded} from './block.js'
import {cast} from './people.js'
const tau=2*Math.PI

function broadcast(id,live){
  return picture(800,450,(c,w,h)=>{
    c.fillStyle='#030918';c.fillRect(0,0,w,h)
    const col=id%2?'#ff8644':'#64d7ff'
    c.fillStyle=col;c.textAlign='center'
    if(!live){
      c.font='bold 44px monospace';c.fillText('STATION  0'+id,400,140)
      c.font='bold 114px Space,Arial';c.fillText('READY',400,287)
      c.fillRect(305,339,190,5)
      return
    }
    const sky=c.createLinearGradient(0,0,0,268)
    sky.addColorStop(0,'#04091c');sky.addColorStop(1,id%2?'#6b2b40':'#143f71')
    c.fillStyle=sky;c.fillRect(0,0,w,266)
    for(let j=0;j<21;j++){
      const dx=Math.sqrt(106**2-(j*10-100)**2)
      c.fillStyle=j<9?'#ffcb87':col;c.fillRect(w/2-dx,60+j*10,dx*2,8)
    }
    const rand=seeded(id+299)
    for(let j=0;j<28;j++){
      const x=rand()*w,y=276-rand()*119
      c.fillStyle='#061021';c.fillRect(x,y,34,h-y);c.strokeStyle='#3b5979';c.strokeRect(x,y,34,h-y)
    }
    c.fillStyle='#071324';c.fillRect(0,266,w,184)
    c.strokeStyle=col;c.lineWidth=2
    for(let j=-6;j<=6;j++){
      c.beginPath();c.moveTo(400+18*j,266);c.lineTo(400+191*j,450);c.stroke()
    }
    for(let j=0;j<10;j++)c.fillRect(0,266+j*j*1.96,800,1)
    c.fillStyle='#fff';c.font='bold 26px monospace';c.fillText('0'+id+'    /    SESSION ACTIVE',400,42)
  })
}

function lounge(scene){
  const root=room(scene,116,'CASH STATION','C O N S O L E    L O U N G E',blue,5)
  const g=drafting(root),booths=[],gamers=[]
  for(let j=0;j<4;j++){
    const x=(j-1.5)*3.48
    g.box(x,1.94,-5.01,3.34,3.82,.17,ink,DIM)
    for(const s of [-1,1])g.box(x+s*1.66,1.88,-4.8,.043,3.74,.076,j%2?HOT:blue,null)
    const set=monitor(root,x,2.26,-4.81,2.95,1.83,[broadcast(j+1,false),broadcast(j+1,true)])
    booths.push(set)
    counter(g,x,-4.31,3.08,.797,.94)
    g.box(x-1.15,1.115,-4.17,.25,.57,.48,ink,ICE)
    for(let k=0;k<6;k++)g.box(x-1.15,1.24-.045*k,-3.914,.18,.012,.018,DIM,null)
    g.dot(x-1.16,.934,-3.91,blue,.046)
    // A seated player faces the screen, with a controller between both hands.
    chair(root,x,-2.57,Math.PI/2)
    const player=cast(root,x,-2.57,Math.PI/2)
    gamers.push(player)
    g.box(x,.807,-2.97,.26,.104,.152,NIGHT,MIST)
    for(const s of [-1,1])g.dot(x+.084*s,.861,-2.951,j%2?HOT:blue,.025)
    for(let n=0;n<4;n++)g.box(x,4.19,-4.6+n*.87,3.21,.038,.048,j%2?HOT:blue,null)
  }
  counter(g,-1.4,.03,3.55,.89,.77)
  g.box(-.91,1.019,.012,.14,.246,.093,DIM,MIST)
  const pos=monitor(root,-.91,1.452,.153,1.161,.774,[
    screen('CASH STATION    /    POS','Station 02',[['Console','Ready'],['Time','00:00'],['Register','Open']],'Start session','#98d9ff'),
    screen('CASH STATION    /    POS','Station 02',[['Console','Running'],['Time','00:30'],['Balance','2 JD']],'End session & pay'),
    screen('CASH STATION    /    POS','Receipt  02',[['Console','Stopped'],['Time','00:30'],['Paid','2 JD']],'Payment recorded','#98e9dc')
  ],0,'register')
  const host=cast(root,-2.62,-.01,-.32)
  const register=drafting(root)
  register.box(-1.94,1.001,.14,.62,.13,.378,DARK,MIST)
  for(let i=0;i<4;i++)for(let j=0;j<8;j++)register.box(-2.182+j*.066,1.085,.01+i*.078,.054,.026,.059,i===3&&j===7?HOT:edge,DIM)
  register.finish()
  sign(root,'CASH  STATION',-1.4,.49,.427,2.65,.43,'#a5dfff')
  g.finish()
  return (p,t)=>{
    const status=p<14.09?0:p<14.62?1:2
    pos(status)
    booths.forEach((set,i)=>{
      set(i===1?+(status===1):+(i!==3))
      gamers[i].pose(t+i,true,.31,.044*Math.sin(t*2.22+i),-.101)
    })
    host.pose(t,false,.31,.166*Math.sin(t*1.414),-.16)
  }
}

function playingCard(rank,suit,back=false){
  return picture(222,316,(c,w,h)=>{
    const warm=suit==='♥'||suit==='♦'
    c.fillStyle=back?'#183044':'#f5efe0';c.fillRect(0,0,w,h)
    c.lineWidth=5;c.strokeStyle=back?'#7ad7f7':'#394e61';c.strokeRect(5,5,w-10,h-10)
    c.textAlign='center';c.textBaseline='middle'
    if(back){
      c.strokeStyle='#7da5ba';c.lineWidth=2
      for(let n=0;n<9;n++)c.strokeRect(15+n*9,20+n*9,w-30-n*18,h-40-n*18)
    }else{
      c.fillStyle=warm?'#e24721':'#09182b'
      c.font='136px serif';c.fillText(suit,111,158)
      for(let i=0;i<2;i++){
        c.font='bold 45px monospace';c.fillText(rank,41,41)
        c.font='37px serif';c.fillText(suit,41,84)
        c.translate(w,h);c.rotate(Math.PI)
      }
    }
  })
}

function table(scene){
  const root=room(scene,132,'BSS','B A L O O T    C L U B',HOT,3)
  const g=drafting(root)
  for(const x of [-6,-3,3,6])for(let j=0;j<2;j++){
    const z=-2.52-j*3.62
    g.drum(x,.02,z,.17,.74,DARK,MIST);g.drum(x,.76,z,.84,.066,ink,DIM)
    lamp(g,x,2.49,z)
    for(let k=0;k<3;k++)g.drum(x+.4*Math.sin(k*2),.82,z+.4*Math.cos(k*2),.065,.146,DARK,FIRE)
  }
  for(let x=-3;x<=3;x++)g.box(x*.41,2.2,-9.533,.062,3.49,.04,x%2===0?HOT:ICE,null)
  sign(root,'B A L O O T',0,2.31,-9.43,6.36,1.19,'#ff985c')
  const group=node(root,0,0,-2.22),surface=drafting(group)
  surface.drum(0,.025,0,.55,.71,DARK,DIM)
  surface.drum(0,.71,0,1.021,.095,0x0d1f2a,MIST)
  surface.drum(0,.808,0,.94,.009,0x0d3030,edge)
  for(const r of [.461,.476,.907,.928])surface.ring(0,.824,0,r,r<.5?0x426168:0xb7976a)
  const people=[],cards=[],back=playingCard('','',true)
  for(let i=0;i<4;i++){
    const a=tau*i/4,x=Math.sin(a)*1.27,z=Math.cos(a)*1.27,yaw=a+Math.PI/2
    const person=cast(group,x,z,yaw,.986)
    people.push(person)
    chair(group,x,z,yaw)
    const side=i%2?blue:HOT
    surface.ring(0,.827,0,.97,side,Math.PI/2-a-.554,Math.PI/2-a+.554)
    const place=node(group,0,0,0);place.rotation.y=a
    const marker=sign(place,i%2?'TEAM B':'TEAM A',0,.843,.553,.421,.096,i%2?'#95d9ff':'#ff824b','#071c22')
    marker.rotation.x=-Math.PI/2
    for(let n=-2;n<=2;n++){
      const card=panel(place,back,n*.082,.839+n*.0011,.759,.133,.191)
      card.rotation.set(-Math.PI/2,-n*.141,0,'YXZ')
    }
    const face=panel(place,playingCard(['A','10','J','K'][i],['♠','♦','♠','♥'][i]),0,.857,.316,.181,.257)
    cards.push(face)
    for(let j=0;j<5;j++)surface.dot(Math.sin(a+j*.036-.072),.818,Math.cos(a+j*.036-.072),side,.021)
  }
  const tabletop=node(group,0,.828,0)
  tabletop.userData.action='table'
  tabletop.rotation.x=-Math.PI/2
  surface.finish()
  for(let i=0;i<5;i++){
    const a=tau*i/5
    lamp(g,Math.sin(a)*2.69,3.26,-2.22+Math.cos(a)*2.69)
  }
  g.finish()
  return (p,t)=>{
    cards.forEach((card,i)=>{
      const k=ease(16.083+i*.109,16.253+i*.109,p)
      const wave=Math.sin(Math.PI*k)
      const player=people[i]
      player.pose(t*.61+i,true,.307,.194*wave,-.142-.14*wave)
      card.position.set(.064+.041*Math.sin(k*Math.PI),.85+.237*wave+.0016*i,.774-k*.52)
      card.rotation.set(-Math.PI/2-.4*wave,.13*(i%2?1:-1)*k,0,'YXZ')
      card.visible=k>.01
    })
  }
}

export function night(scene){
  const pos=lounge(scene),cards=table(scene)
  return (p,t)=>{pos(p,t);cards(p,t)}
}
