import {clamp,mix,smooth as s} from './path'
import {X,Y,focus,type Box,type Plates} from './plates'

const random=(i:number)=>Math.abs(Math.sin(i*93.9+41.2)*8162.3)%1
const stars=Array.from({length:270},(_,i)=>({
  x:random(i),y:random(i+420)*1.24,phase:random(i+42)*6,
  bright:random(i+27)>.88
}))

// Trace the existing rooftop once in the image's own coordinates. The
// foreground grows faster than the hills as the camera reaches the building.
const silhouettes=[
  [[916,815],[959,803],[1007,791],[994,758],[992,718],[1017,679],[1058,676],
   [1040,585],[1200,586],[1208,553],[1224,531],[1204,526],[1201,492],[1216,473],
   [1241,478],[1235,463],[1211,456],[1214,418],[1201,399],[1191,384],[1199,352],
   [1211,333],[1233,319],[1294,315],[1322,330],[1345,355],[1345,414],[1311,453],
   [1362,465],[1396,506],[1384,534],[1417,651],[1415,730],[1446,742],[1440,696],
   [1458,627],[1428,597],[1434,555],[1434,525],[1460,543],[1492,543],[1512,522],
   [1522,587],[1561,700],[1554,755],[1672,740],[1672,941],[916,941]],
  [[277,1541],[317,1537],[305,1498],[318,1433],[352,1414],[377,1416],[347,1341],
   [499,1344],[517,1301],[497,1291],[491,1256],[508,1234],[529,1235],[511,1217],
   [507,1171],[498,1162],[516,1125],[554,1107],[602,1104],[642,1120],[664,1157],
   [650,1216],[625,1244],[672,1286],[664,1314],[696,1442],[686,1499],[716,1505],
   [720,1395],[699,1355],[703,1298],[733,1317],[766,1316],[783,1294],[794,1353],
   [822,1473],[811,1517],[898,1507],[898,1751],[275,1751]]
]
function trace(points:number[][]){
  const path=new Path2D()
  for(const [x,y] of points)path.lineTo(x,y)
  path.closePath()
  return path
}
// Cut out the two figures independently so daylight between them and
// the lip of the stone wall come from the same underlying building.
const wide=silhouettes[0],tall=silhouettes[1]
const figures=[
  [trace([...wide.slice(2,wide.findIndex(([x])=>x===1446)),
    [1410,755],[1389,774],[1352,778],[1322,796],[1261,803],[1147,801],[1040,794]]),
   trace([...wide.slice(wide.findIndex(([x])=>x===1446),-3),[1538,767],[1451,768],[1432,758]])],
  [trace([...tall.slice(1,tall.findIndex(([x])=>x===716)),
    [682,1519],[635,1539],[562,1548],[467,1547],[381,1538]]),
   trace([...tall.slice(tall.findIndex(([x])=>x===716),-3),[784,1527],[710,1520]])]
]

const roofEdges=[
  trace([[917,815],[943,805],[1012,791],[1460,745],[1672,733],[1672,941],[917,941]]),
  trace([[278,1541],[322,1535],[700,1493],[898,1492],[898,1751],[278,1751]])
]
export function descent(world:Plates,p:number,end:Box,portrait:boolean,clock:number){
  const {w,h,ctx:g,art}=world
  const down=s(p,.048,.516),approach=s(p,.42,.797),land=s(p,.49,.792)
  const change=s(p,.794,.914)
  const cityW=Math.max(w*1.04,h*1.78)*(1+approach*(portrait?.63:1.25))
  const cityH=cityW*941/1672
  const anchorX=mix(w*(portrait?.5:.575),X(end,portrait?.637:.755),approach)
  const anchorY=mix(mix(h*1.46,h*.728,down),Y(end,portrait?.877:.85),approach)
  const city=focus(cityW,cityH,.576,.728,anchorX,anchorY)
  const key=portrait?'phone':'sky'
  const image=art[key]
  const u=portrait?.637:.755,v=portrait?.877:.85
  const aimX=mix(anchorX,X(end,u),land),aimY=mix(anchorY,Y(end,v),land)
  const scale=mix(portrait?.15:.091,1,s(p,.517,.792))
  const near=focus(end.w*scale,end.h*scale,u,v,aimX,aimY)

  if(change<1)world.plate('horizon',city)
  if(change>0)world.plate(key,end,change)
  g.save()
  if(change<1){
    g.globalAlpha=1-change
    // Match the top of the skyline to the empty night sky above it.
    const seam=g.createLinearGradient(0,city.y,0,Y(city,.222))
    seam.addColorStop(0,'#081325');seam.addColorStop(1,'#08132500')
    g.fillStyle=seam;g.fillRect(0,city.y-1,w,city.h*.222+1)
    const skyEnd=Y(city,.386)
    for(const star of stars){
      const x=w*(star.x+(star.x-.5)*.16*down)
      const y=h*(star.y-.28*down)
      if(y<0||y>skyEnd)continue
      const pulse=.58+.38*Math.sin(star.phase+clock*1.6)
      g.globalAlpha=(1-change)*pulse*clamp((skyEnd-y)/(.08*h))
      g.fillStyle=star.bright?'#f6f5df':'#a6d1fc'
      const unit=Math.max(1,Math.round(h/630))
      g.fillRect(x,y,unit*1.5,unit*1.5)
      if(star.bright&&pulse>.77){
        g.fillRect(x-2*unit,y,5*unit,unit)
        g.fillRect(x,y-2*unit,unit,5*unit)
      }
    }
    g.globalAlpha=1-change
    const mx=w*mix(.5,portrait?.39:.654,down)
    const my=h*(.425-.246*down-.45*approach)
    const size=mix(Math.min(h*.337,w*.485),Math.min(h*.119,w*.188),down)
    const halo=g.createRadialGradient(mx,my,0,mx,my,size*1.74)
    halo.addColorStop(0,'#cde4ffb0');halo.addColorStop(.28,'#8bbcff47')
    halo.addColorStop(.53,'#4d8bea19');halo.addColorStop(1,'#5588d600')
    g.fillStyle=halo;g.fillRect(0,0,w,h)
    g.drawImage(art.moon,mx-size/2,my-size/2,size,size)
    for(let i=0;i<104;i++){
      const x=X(city,random(i+1300)),y=Y(city,.5+.41*random(i+1400))
      const glow=clamp(Math.sin(i*4+clock*1.83)-.55)
      g.globalAlpha=glow*(1-change)
      g.fillStyle='#ffedaa';g.fillRect(x,y,2,2)
    }
  }
  g.restore()

  if(p>.31){
    g.save()
    g.globalAlpha=s(p,.31,.438)
    g.translate(near.x,near.y);g.scale(near.w/image.naturalWidth,near.h/image.naturalHeight)
    // Reveal the stone parapet under their feet as the roof approaches.
    if(p>.56){
      g.save()
      g.globalAlpha=s(p,.56,.686)
      g.clip(roofEdges[portrait?1:0])
      g.drawImage(image,0,0)
      g.restore()
    }
    for(const shape of figures[portrait?1:0]){
      g.save()
      g.clip(shape)
      g.drawImage(image,0,0)
      g.restore()
    }
    g.restore()
  }
  // Four distinct depths, each passing above or beside the lens.
  if(p<.61){
    const bank=(right:boolean,x:number,y:number,width:number,opacity:number)=>{
      const sh=right?352:471
      g.save();g.globalAlpha=opacity*(1-s(p,.445,.61))
      const start=right?w-width+x:-x
      g.drawImage(art.clouds,0,right?530:0,1672,sh,start,y,width,width*sh/1672)
      g.restore()
    }
    const span=Math.max(w*.85,h*1.14)
    const glide=Math.sin(clock*.16)*.019*w
    bank(false,span*(.29+.43*down)-glide,h*(.30-.74*down),span,.56)
    bank(true,span*(.31+.48*down)+glide,h*(.36-.76*down),span,.74)
    bank(false,span*(.078+.87*down),h*(.562-1.23*down),span*1.29,.99)
    bank(true,span*(.052+.82*down),h*(.653-1.12*down),span*1.31,1)
  }
}
