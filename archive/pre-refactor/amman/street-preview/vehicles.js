import {siteAt} from './fronts.js'
import * as T from 'three'
import {node,panel,picture,type} from './avenue.js'
import {drafting,seeded,HOT,ICE,MIST,DIM,NIGHT,DARK,FIRE} from '../src/models.js'
const ease=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
const tau=Math.PI*2,body=0x253848,metal=0x61798a,cold=0xa5ddff
function tire(g,x,z,r=.32){
  for(const [f,c] of [[1,MIST],[.87,DIM],[.64,ICE],[.51,DIM],[.2,MIST]])g.ring(x,r,z,r*f,c,0,tau,'xy')
  for(let j=0;j<8;j++){
    const a=tau*j/8
    g.wire([[x+Math.cos(a)*r*.21,r+Math.sin(a)*r*.21,z],[x+Math.cos(a+.12)*r*.64,r+Math.sin(a+.12)*r*.64,z]],metal)
  }
}
function sedan(){
  const parent=new T.Group(),g=drafting(parent)
  g.box(0,.57,0,4.26,.57,1.88,0x152130,metal)
  g.box(.05,.88,0,4,.17,1.84,DARK,metal)
  g.box(-.19,1.42,0,1.81,.093,1.61,body,MIST)
  for(const s of [-1,1]){
    const z=s*.924
    g.wire([[-1.77,.94,z],[-1.06,1.45,s*.773],[.73,1.45,s*.773],[1.47,.94,z]],MIST)
    g.wire([[-.19,.32,z],[-.19,1.47,s*.77]],DIM)
    g.box(2.159,.714,.628*s,.051,.131,.491,ICE,null)
    g.box(-2.158,.76,.64*s,.031,.115,.51,HOT,null)
    const c=0xc9eaff
    g.dot(2.21,.72,.64*s,c,.39);g.dot(-2.21,.76,.64*s,0xff4219,.25)
    for(let i=0;i<4;i++)g.wire([[-2.21,.73+i*.014,.64*s],[-3.62,.73+i*.014,.64*s]],0x8b3118)
    for(const x of [-1.41,1.43])tire(g,x,s*.982)
  }
  g.finish()
  return parent
}
export function bottle(g,x,y,z,c=0x13344c,s=1){
  const r=.152*s
  g.drum(x,y,z,r,.377*s,c,cold)
  g.drum(x,y+.38*s,z,.126*s,.069*s,c,MIST)
  g.drum(x,y+.45*s,z,.064*s,.065*s,c,cold)
  g.drum(x,y+.52*s,z,.053*s,.052*s,HOT,FIRE)
  for(const h of [.061,.09,.29,.32])g.ring(x,y+h*s,z,r+.001,cold)
  g.wire([[x-.05,y+.12,z+r],[x-.05,y+.25,z+r]],ICE)
}
function van(parent){
  const root=node(parent),g=drafting(root)
  g.box(0,.659,0,6.6,.42,2.23,DARK,metal)
  g.box(-.8,.974,0,4.72,.221,2.293,body,ICE)
  g.box(2.38,1.297,0,1.94,.957,2.27,body,ICE)
  g.box(2.18,2.22,0,1.53,1.007,2.22,0x09131d,metal)
  g.box(2.18,2.79,0,1.77,.12,2.285,0x8694a0,ICE)
  g.box(3.33,.838,0,.2,.225,2.41,metal,MIST)
  g.box(3.397,1.267,0,.078,.534,1.177,NIGHT,DIM)
  for(let i=0;i<4;i++)g.box(3.449,1.09+i*.121,0,.033,.037,1.112,metal,null)
  for(const s of [-1,1]){
    const z=1.15*s
    g.box(2.08,2.219,z,.977,.73,.041,NIGHT,MIST)
    g.wire([[2.98,2.86,z],[3.34,1.69,z],[3.34,1.56,z]],ICE)
    g.box(2.34,1.585,z,1.64,.045,.092,HOT,null)
    g.box(2.07,1.282,z,1.13,.459,.068,0x0d1b28,DIM)
    panel(root,type('BADNA MI','#ff9953'),2.067,1.281,z+s*.039,1.01,.28,s===1?0:Math.PI)
    g.box(3.012,2.126,s*1.29,.215,.3,.112,DARK,MIST)
    g.box(3.39,1.31,.88*s,.074,.236,.402,ICE,MIST)
    g.dot(3.48,1.31,.88*s,0xb4dfff,.35)
    g.dot(-3.33,.644,.88*s,HOT,.16)
    for(const x of [-2.27,2.42])tire(g,x,s*1.18,.471)
    for(const x of [-3.13,-1.64,-.15,1.33])g.box(x,1.936,s*1.11,.062,1.74,.068,DARK,MIST)
    for(const y of [1.17,1.86,2.78])g.box(-.89,y,s*1.14,4.57,.06,.06,y===1.86?HOT:DARK,y===1.86?HOT:MIST)
    for(let j=0;j<11;j++)for(let k=0;k<2;k++)bottle(g,-2.902+j*.398,1.153+k*.762,s*.877,0x183f5c,1.17)
  }
  for(const y of [1.876,2.849])g.box(-.9,y,0,4.51,.08,2.25,NIGHT,MIST)
  g.box(-.894,3.162,0,4.65,.622,2.312,0x122b42,cold)
  const logo=picture(1400,176,(c,w,h)=>{
    c.fillStyle='#0b1a2c';c.fillRect(0,0,w,h)
    c.font='bold 124px Space,Arial';c.fillStyle='#e0f4ff';c.fillText('BADNA MI',45,132)
    c.fillStyle='#ff783d';c.fillRect(696,31,8,117)
    c.font='bold 62px monospace';c.fillStyle='#afdefe';c.fillText('WATER DELIVERY',768,110,590)
  })
  panel(root,logo,-.9,3.162,1.161,4.52,.55)
  g.finish()
  return root
}

export function traffic(scene){
  const cars=[],body=sedan()
  for(let j=0;j<25;j++){
    const car=body.clone(true)
    scene.add(car);cars.push(car)
  }
  const crossing=body.clone(true);scene.add(crossing)
  const truck=van(scene)
  const station=node(scene)
  station.name='badna-mi'
  station.userData.shop=siteAt(36)
  const shop=drafting(station)
  shop.box(35.98,4.58,-6.31,8.86,1.39,.36,0x0e2439,ICE)
  panel(station,type('BADNA MI    /    WATER','#acf0ff'),35.98,4.58,-6.094,7.88,1.03).userData.lettering=true
  shop.box(36,3.56,-5.82,9.611,.3,2.03,0x1f4c62,cold)
  for(let i=0;i<25;i++)shop.dot(31.47+i*.373,3.411,-4.77,0x8ddbff,.12)
  for(let j=0;j<2;j++)for(let k=0;k<7;k++){
    bottle(shop,32.06+k*.522,.039+j*.877,-5.03,0x0d4268,1.41)
  }
  for(const y of [.032,.905])shop.box(33.61,y,-4.99,3.94,.06,.673,DARK,MIST)
  shop.finish()
  return (t,p)=>{
    const a=ease(3.79,4.66,p),b=ease(4.52,5.9,p)
    const x=-29.4+30.7*a+33.715*b
    truck.position.set(x,-.139,.178)
    crossing.position.set(-38+88*ease(2.82,3.42,p),-.14,2.92)
    crossing.visible=p>2.63&&p<3.81
    truck.visible=p>3.88
    // Leave the next crossing clear. The water truck stops before the
    // stripes and stays to the left of the approaching camera.
    const crossingX=41.55
    const focus=38+96*T.MathUtils.clamp((p-6.4)/9.2,0,1)
    for(const [i,car] of cars.entries()){
      const lane=i%3,dir=lane===0?-1:1
      const drift=i*27.4+dir*(7.45+lane*.59)*t+330
      const x=T.MathUtils.euclideanModulo(drift,310)-155
      car.rotation.y=dir>0?0:Math.PI
      car.position.set(x,-.14,[3.24,6.12,9.1][lane])
      const laneClear=p<2.41||x< -25||x>crossingX+9
      const clearPath=p<6.32||Math.abs(x-focus)>23
      car.visible=laneClear&&clearPath
    }
    return x
  }
}
