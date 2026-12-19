import type {Frame} from './scene'

// The face uses the original v5 pixel grid, with a blue hoodie and lime headset.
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

const ink='#091027'
const palette:Record<string,string>={k:ink,b:'#1a263b',u:'#425880',p:'#374e92',w:'#cfff82',f:'#ffcd92',a:'#d98560',
  O:'#ed913f',R:'#993f25',Y:'#ffd27b',F:'#fff0c1',P:'#f89c79'}
const cat=[
'     kk      kk  ',
'     kOk    kOk  ',
'     kPOkkkkOPk  ',
'     kOYYORRYOk  ',
'    kOYOYROYOYOk ',
'    kYkkOOOOkkYk ',
'    kFkkOFFOkkFk ',
'    kFFFkPPkFFFk ',
'     kOOFFFFOOk  ',
'      kOFFFOOk   ',
'     kROFFFORk   ',
'     kOOFFFOOk  k',
'     kROFFFORk kO',
'     kOOkFkOOk kR',
'    kYFFkFkFFYkOk',
'    kkkkkkkkkkkk '
]

export function cast(g:CanvasRenderingContext2D):Frame['hero']{
  // Draw the whole sprite to a low resolution surface once per pose to
  // avoid cracks between adjacent pixels on fractional display densities.
  const cache=new Map<string,HTMLCanvasElement>()
  return (x,y,height,options={})=>{
    const {face:direction='right',pose='stand',phase=0,alpha=1,cat:withCat=true}=options
    const seated=pose==='sit',walk=pose==='walk'
    const step=walk?Math.round(phase*8)%8:0
    const key=pose+step+withCat
    let surface=cache.get(key)
    if(!surface){
      surface=document.createElement('canvas')
      surface.width=92;surface.height=48
      const c=surface.getContext('2d')!
      c.translate(46,44)
      const rect=(x:number,y:number,w:number,h:number,color:string)=>{
        c.fillStyle=color
        c.fillRect(x,y,w,h)
      }
      function sprite(rows:string[],x:number,y:number){
        rows.forEach((row,j)=>{
          for(let i=0;i<row.length;i++)if(row[i]!==' ')rect(x+i,y+j,1,1,palette[row[i]])
        })
      }
      const swing=walk?Math.round(Math.sin(step*Math.PI/4)*5):0
      const bob=walk?Math.abs(swing)>3?1:0:0
      const seat=seated?-7:0
      rect(-11,seat,23,2,'#03081785')
      rect(-8,seat,17,1,'#050a19af')
      if(withCat){
        const catX=-32
        rect(catX+4,seat,14,1,'#04081ac0')
        sprite(cat,catX,seat-16)
      }
      c.translate(0,bob)
      for(const side of [-1,1]){
        const legX=seated?(side<0?12:3):side*(4+swing)
        const legY=walk&&side*Math.cos(step*Math.PI/4)>.5?-3:0
        if(seated){
          rect(-6,-12,legX+10,6,ink)
          rect(-4,-11,legX+6,3,'#2f4775')
          rect(legX-2,-9,5,8,ink)
          rect(legX-1,-9,3,5,'#33466a')
        }else{
          for(let k=0;k<10;k++){
            const sx=Math.round(side*3+(legX-side*3)*k/10)
            rect(sx-3,k-12+legY,6,5,ink)
            rect(sx-2,k-12+legY,4,2,side<0?'#1d2a49':'#304271')
          }
        }
        rect(legX-3,legY-4,8,4,ink)
        rect(legX-2,legY-3,5,1,'#627ba5')
        rect(legX-2,legY-2,7,1,'#f6e9c8')
      }
      const offset=seated?2:0
      c.translate(0,offset)
      rect(-8,-23,16,14,ink)
      rect(-7,-21,14,10,'#2d4378')
      rect(-6,-20,10,8,'#405997')
      rect(5,-19,2,7,'#213459')
      rect(-4,-12,8,1,'#9bc56b')
      rect(-9,-21,6,9,ink)
      rect(-8,-20,4,7,'#5369b3')
      sprite(face,-12,-41)
      rect(-8,-38,3,1,'#455575')
      rect(-6,-39,4,1,'#526384')
      rect(4,-37,4,1,'#303f63')
      rect(-1,-28,2,1,'#d48256')
      rect(0,-26,3,1,'#8b443d')
      rect(-9,-20,1,5,'#24335b')
      rect(-10,-31,4,6,ink);rect(-9,-30,3,4,'#9fc449')
      rect(-8,-29,2,2,'#1e2c57')
      rect(-9,-32,1,3,'#dbff90')
      rect(-7,-34,1,2,'#b6de61')
      rect(-8,-33,1,2,'#b6de61')
      const sx=seated?2:-5-swing
      for(let i=0;i<6;i++){
        const a=Math.round(-6+(sx+6)*i/5)
        rect(a-2,i-20,6,6,ink);rect(a-1,i-19,4,3,'#536db3')
      }
      rect(sx-1,-12,4,2,'#ffb878')
      if(seated){
        // The tiny computer sits across the knees, facing the character.
        rect(1,-14,17,3,ink);rect(2,-13,15,1,'#a8bcdb')
        for(let i=0;i<8;i++){
          const x=13+Math.floor(i*.4)
          rect(x,-14-i,6,1,ink)
          rect(x+1,-14-i,1,1,'#cfff82')
          rect(x+2,-14-i,3,1,'#415277')
        }
        rect(17,-22,5,1,ink);rect(10,-18,3,2,'#ffce90')
      }
      cache.set(key,surface)
    }
    g.save()
    g.imageSmoothingEnabled=false
    g.globalAlpha*=alpha
    g.translate(Math.round(x),Math.round(y))
    const unit=height/41
    g.scale(direction==='left'?-unit:unit,unit)
    g.drawImage(surface,-46,-44)
    g.restore()
  }
}
