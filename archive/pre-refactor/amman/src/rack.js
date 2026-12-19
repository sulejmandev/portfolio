import {node,tag,drafting,rotor,line,pulse,halo,ink,steel,HOT,FIRE,ICE,DIM,NIGHT,DARK,MIST,blue,smooth} from './delivery-art.js'

// Cabinet front in the existing room, on the back wall behind the chair.
export function rackHardware(room){
  const root=node(room,3.5,0,-9.61),g=drafting(root)
  const fans=[],lights=[]
  g.box(0,-.61,-.276,1.48,3.19,.55,0x0e1824,MIST)
  for(const s of [-1,1]){
    g.box(s*.718,-.61,.062,.063,3.16,.149,DARK,MIST)
    g.box(s*.651,-.61,.052,.045,3.14,.074,steel,ink)
    for(let n=0;n<49;n++)g.box(s*.651,-2.101+n*.062,.092,.018,.024,.012,ink,null)
    g.box(0,-.61+1.564*s,.05,1.46,.058,.138,steel,MIST)
    g.wire([[s*.723,-2.15,.139],[s*.723,.92,.139]],s<0?HOT:ICE)
  }
  const tray=(y,h,c=steel)=>{
    g.box(0,y,.053,1.257,h,.109,NIGHT,c)
    for(const s of [-1,1]){
      g.box(.59*s,y,.127,.033,h*.68,.038,DARK,c)
      g.dot(.59*s,y,.149,c,.023)
    }
  }
  for(const [y,h] of [[.786,.25],[.53,.202],[.287,.22],[.039,.2],[-.173,.152],[-.816,.205],[-1.064,.197],[-1.584,.29],[-1.95,.33]]){
    tray(y,h)
    for(let j=0;j<12;j++){
      const x=-.49+j*.089
      if(y<-.28||y>.64){
        g.box(x,y,.12,.073,h*.74,.036,DARK,steel)
        for(let k=0;k<4;k++)g.box(x,y+(k-1.5)*h*.127,.14,.054,h*.053,.012,ink,null)
        g.box(x,y-h*.29,.147,.035,.009,.008,j%4===1?HOT:DIM,null)
      }else{
        g.box(x,y,.122,.071,.061,.026,ink,DIM)
        g.box(x,y+.042,.138,.026,.009,.012,j%3===2?FIRE:blue,null)
        if(j%4===2)lights.push(halo(root,x,y+.042,.151,.112,j%3?blue:FIRE))
      }
    }
  }
  tray(-1.309,.185)
  for(let k=0;k<6;k++)fans.push(rotor(root,-.469+.188*k,-1.31,.116,.078))
  for(let i=0;i<8;i++){
    const x=-.49+i*.089
    line(root,[[x,.53,.135],[x,.537,.204+i*.01],[x+.038,.43,.257+i*.01],[x+.089,.291,.25],[x+.089,.287,.139]],.0095,i%4===0?0x627690:0x38526b)
  }
  tray(-.49,.398,HOT)
  g.box(0,-.49,.116,1.106,.324,.027,ink,DIM)
  for(const x of [-.389,-.096]){
    fans.push(rotor(root,x,-.49,.134,.132))
    for(let j=-3;j<=3;j++)g.wire([[x-.117,-.49+j*.031,.15],[x+.117,-.49+j*.031,.15]],0x384959)
  }
  tag(root,'SERVER  01',.312,-.394,.156,.385,.062,'#f6ede1')
  tag(root,'SWITCH',.39,.388,.151,.276,.047,'#92d6ff')
  for(let i=0;i<12;i++)g.box(.11+i*.036,-.59,.14,.024,.025,.021,i===0?HOT:steel,null)
  g.box(.309,-.498,.138,.33,.088,.035,0x020609,MIST)
  for(let j=0;j<10;j++)g.box(.178+j*.029,-.511,.162,.016,.025,.012,0x99672d,null)
  g.finish()
  const signal=drafting(root)
  for(const s of [-1,1])signal.box(0,-.49+s*.19,.155,1.246,.014,.014,HOT,FIRE)
  signal.box(.309,-.498,.166,.296,.058,.009,HOT,null)
  const lit=signal.finish()
  const serverLight=halo(root,.31,-.497,.196,.49,FIRE)
  const route=[[-.49,.287,.15],[-.49,.287,.263],[-.59,.214,.307],[-.64,.052,.27],[-.64,-1.71,.236],[-.72,-2.055,.421],[-1.23,-2.18,.72],[-2.21,-2.186,1.143],[-3.974,-2.184,1.70],[-4.57,-2.18,2.34],[-4.62,-1.51,2.582],[-4.55,-1.295,2.72],[-4.48,-1.11,2.745],[-4.48,-.57,2.745]].reverse()
  const patch=[[.399,.287,.152],[.399,.286,.217],[.582,.19,.264],[.624,-.287,.238],[.576,-.473,.284],[.464,-.498,.235],[.426,-.498,.164]]
  line(root,route,.017,0x853922,128)
  line(root,patch,.012,0xb6592b)
  const feed=pulse(root,route,.021,.27),relay=pulse(root,patch,.018,.41)
  const reply=pulse(root,route.slice().reverse(),.023,.34)
  const ack=pulse(root,patch.slice().reverse(),.019,.42)
  const socket=halo(root,-.49,.287,.194,.244,0xff782e)
  const update=t=>{
    const active=t>-.01
    root.visible=true
    const power=smooth(3.62,3.94,t)*(1-smooth(10.86,11.65,t))
    lit.visible=power>.32
    serverLight.material.opacity=power*.93
    socket.material.opacity=active?.23+smooth(2.53,2.84,t)*.77:0
    fans.forEach((v,i)=>v.rotation.z=t*(i%2?-4:6)+i)
    lights.forEach((v,i)=>v.material.opacity=.17+.69*Math.max(0,Math.sin(19*t+i*17)))
    reply((t-10.84)/.95)
    ack((t-10.42)/.43)
    feed((t-.67)/2.15)
    relay((t-3.05)/.8)
  }
  update(-1)
  return {root,update}
}
