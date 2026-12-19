import {facadeLights} from './fronts.js'
import * as T from 'three'
import {extension,later,cameraKeys,actionSteps} from './route.js'
import {digitalBrain} from '../src/brain.js'
import {seeded} from '../src/models.js'
import {avenue,district} from './avenue.js'
import {traffic,bottle} from './vehicles.js'
import {lead,pedestrians,exchange} from './people.js'
const V=(...a)=>new T.Vector3(...a),lerp=T.MathUtils.lerp,ease=(a,b,v)=>T.MathUtils.smoothstep(v,a,b)
export const moments=[
  [0,'Digital brain','Skills','','Follow the lights into Irbid.','Descend'],
  [1.21,'The city','Projects','Irbid · Jordan','Eight projects, one street. Follow the visitor to the theatre.','Find the visitor'],
  [1.59,'The visitor','The invitation','Irbid · Street level','One more ticket for tonight’s show.','See the phone'],
  [2,'Get a ticket','e-shobak','Ticket preview · Demo','Night Sessions · Tonight, 20:00','Get ticket'],
  [3.14,'The marquee','e-shobak','Event discovery & ticketing','One ticket, from the phone to the theatre.','Enter theatre'],
  [4,'Inside the show','Night Sessions','e-shobak · Live in Irbid','The doors open and the lights come up.','Back to the street'],
  [4.93,'The delivery truck','Badna Mi','Water distribution · Jordan','A water truck passes the theatre on its way to the next stop.','Follow the truck'],
  [5.99,'The exchange','Badna Mi','Bottle exchange','A full bottle goes out. An empty one comes back.','Record delivery'],
  [6.4,'Delivery record','Badna Mi','Delivery recorded · Demo','1 bottle delivered · 1 returned · 1 coupon','Follow the athlete'],
  ...later
]
export const END=moments.at(-1)[0]
export const nearest=p=>moments.reduce((m,k)=>Math.abs(k[0]-p)<Math.abs(m[0]-p)?k:m,moments[0])

// Leave most of the walking interval at a constant pace.
export function travelEase(s){
  const ramp=.155
  if(s<ramp)return s*s/(2*ramp*(1-ramp))
  if(s>1-ramp)return 1-travelEase(1-s)
  return (s-ramp/2)/(1-ramp)
}

// Allow the camera time to turn through the full street width, also
// when a visitor advances a single stop with the arrow controls.
const crossings=[
  [4,4.93,6.22],[6.4,7.12,4.5],[7.12,7.66,3.3],
  [8.54,9.45,5.46],[9.95,10.76,4.97],[11.43,12.25,5.28],
  [12.84,13.88,5.57],[14.78,15.6,5.3],[15.6,16.05,3.33]
]
export function walkTime(from,to){
  const a=Math.min(from,to),b=Math.max(from,to)
  let duration=(b-a)*4.625
  for(const [start,end,seconds] of crossings){
    const overlap=Math.max(0,Math.min(end,b)-Math.max(start,a))
    duration+=overlap*(seconds/(end-start)-4.625)
  }
  return duration
}

export function travelSequence(){
  const sequence=[
    [1.53,6.7,'sine.inOut',.75],[2,2,'sine.inOut',0],[2.105,.45,'sine.inOut',1.04],
    [3.14,5.78,travelEase,.6],[4,4.67,travelEase,.92],[4.93,walkTime(4,4.93),travelEase,.92],
    [5.99,5.8,'sine.inOut',.62],[6.4,1.6,'sine.inOut',.7]
  ]
  let prev=6.4
  for(const [at] of later){
    sequence.push([at,Math.max(1.36,walkTime(prev,at)),travelEase,1.15])
    prev=at
  }
  return sequence
}
function dissolve(scene,anatomy,network,shared){
  const holder=shared?.base??new T.Group(),brain=shared?.brain??digitalBrain(holder,anatomy)
  if(!shared)scene.add(holder)
  const random=seeded(7123)
  const coords=[],goal=[],seed=[]
  for(let i=0;i<29800;i++){
    const n=Math.floor(random()*brain.points.count)
    coords.push(brain.points.getX(n),brain.points.getY(n),brain.points.getZ(n))
    const j=Math.floor(random()*network.length/3)*3
    goal.push(...network.slice(j,j+3));seed.push(random())
  }
  const geom=new T.BufferGeometry()
  for(const [k,a,d] of [['position',coords,3],['end',goal,3],['seed',seed,1]])geom.setAttribute(k,new T.Float32BufferAttribute(a,d))
  const uniforms={from:{value:new T.Matrix4()},to:{value:new T.Matrix4()},phase:{value:0}}
  const flux=new T.Points(geom,new T.ShaderMaterial({
    uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,
    vertexShader:`attribute vec3 end;attribute float seed;uniform float phase;uniform mat4 from,to;
    varying vec3 ink;
    void main(){
      vec4 a=from*vec4(position,1.),b=to*vec4(end,1.);
      float t=smoothstep(.02+.2*seed,.83+.167*seed,phase);
      vec2 p=mix(a.xy/a.w,b.xy/max(.1,b.w),t);
      float wave=sin(3.14159*t);
      p+=wave*vec2(.13*sin(46.*seed)-.55*p.y,.29*cos(24.*seed)+.42*p.x);
      gl_Position=vec4(p,0.,1.);gl_PointSize=1.47+1.59*seed;
      ink=mix(vec3(.65,.837,1.),vec3(1.,.32,.074),step(.55,seed));
      ink*=smoothstep(.03,.22,phase)*(1.-smoothstep(.74,1.,phase));
    }`,
    fragmentShader:`varying vec3 ink;void main(){gl_FragColor=vec4(ink*(1.-smoothstep(.15,.52,length(gl_PointCoord-.5))),1.);}`
  }))
  flux.frustumCulled=false;flux.renderOrder=50;scene.add(flux)
  const camera=shared?.camera??new T.PerspectiveCamera(34,1,.12,500)
  return (p,clock,city,res)=>{
    const u=ease(.048,.81,p)
    if(!shared){
      const phone=city.aspect<.91
      camera.aspect=city.aspect;camera.updateProjectionMatrix()
    camera.position.z=Math.max(phone?130:73,54/(camera.aspect*(phone?.8:.48)))/.612
    camera.updateMatrixWorld()
    holder.rotation.set(.19,-.27+.15*Math.sin(clock*.41)+u*1.36,.024,'YXZ')
    }
    holder.updateMatrixWorld()
    uniforms.from.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(holder.matrixWorld)
    uniforms.to.value.multiplyMatrices(city.projectionMatrix,city.matrixWorldInverse)
    uniforms.phase.value=u
    brain.update(1-ease(.18,.57,u),5,.12,clock,shared?1:u,res)
    flux.visible=u>.01&&u<1
    return {camera,flux}
  }
}


// Interpolate the viewing angles separately from the eye position on
// the crossings. Unwrap the headings and ease to zero at each reversal.
function turningView(camera,points,i,u){
  const heading=[],pitch=[],time=[]
  for(let j=i-1;j<=i+2;j++){
    const [t,eye,aim]=points[j],x=aim[0]-eye[0],y=aim[1]-eye[1],z=aim[2]-eye[2]
    const prev=heading.at(-1)??0,delta=Math.atan2(z,x)-prev
    heading.push(prev+Math.atan2(Math.sin(delta),Math.cos(delta)))
    pitch.push(Math.atan2(y,Math.hypot(x,z)))
    time.push(t)
  }
  function sample(a){
    const d=time[2]-time[1]
    const slope=j=>(a[j+1]-a[j])/(time[j+1]-time[j])
    const tangent=(l,r)=>l*r>0?2*l*r/(l+r):0
    const left=tangent(slope(0),slope(1)),right=tangent(slope(1),slope(2))
    return lerp(a[1],a[2],u*u*(3-2*u))+d*u*(1-u)*((1-u)*left-u*right)
  }
  const yaw=sample(heading),elevation=sample(pitch)
  camera.lookAt(V(Math.cos(yaw),Math.tan(elevation),Math.sin(yaw)).add(camera.position))
}

// All coordinates stay in one street, in metres. The phone and van supply
// moving focus points, so reversing scroll retraces every shot.
function route(camera,who,x,v,p){
  const f=v?1:0
  const narrow=v?T.MathUtils.clamp((.71-camera.aspect)*5,0,1):0
  const points=[
    [0,[-122,401,177],[-13,0,-8],51],
    [.69,[-99,290,113],[-11,2,-9],51],
    [.925,[-72,134,12],[-5,2,2],58],
    [1.046,[-49,51,5.38],[1.5,4.24,4.6],60],
    [1.137,[-35.1,14.6,4.74],[6.04,5.36,5.94+f*3],62+9*f],
    [1.21,[-25.62-2.3*f,5.05+.39*f,4.65-.55*f],[7,3.95,6.79+5.52*f],63+10*f+7*narrow],
    [1.38,[-21.9,3.16,6.97],[-.45,4.16,13.79],61+8*f],
    [1.59,[-17.66-f*.83,1.627,13.59],[-10.5,1.38,12.54],51],
    [1.76,[-15.42,1.88,13.59],[-13.52,1.46,12.97],46],
    [1.88,[-14.11,1.66,13.5],who.center,41],
    [2,who.eye,who.center,43+f*11],
    [2.12,who.eye,who.center,43+f*11],
    [2.36,[-15.11,1.89,13.73],[-13.66,1.2,12.86],51],
    [2.49,[who.x-1.59,1.64,12.29],[who.x+.5,1.25,12.92],53],
    [2.73,[who.x-2.84,1.9,8.18],[who.x+1.31,1.31,13.44],57],
    [3.14,[-10.18+6.3*f,3.17+f,-.54-.44*f],[-.65+.65*f,3.61+.55*f,14.9],55+15*f+13*narrow],
    [3.41,[-5.56,1.81,6.77],[-.44,1.88,15.2],58],
    [3.64,[-1.18,1.71,11.22],[0,1.4,16.51],54],
    [3.8,[-.52,1.74,13.91],[-.09,1.58,18.84],55],
    [4,[-.72,1.97,17.44],[-.1,2.52,28.1],52],
    [4.16,[-.81,2.26,14.11],[2.92,2.31,21.64],58],
    [4.34,[-2.05,2.81,9.98],[5.94,2.24,12.52],61],
    [4.51,[-2.41,2.57,7.35],[4.93,1.84,1.49],59],
    [4.62,[-.45,2.22,7.32+f*1.69],[1.31,1.62,.23],58+f*6],
    [4.73,[x+2.56,2.17,7.1+3.1*f],[x-.53,1.51,-.16],53+6*f],
    [4.93,[x+5.14,2.4+f,7.34+3.1*f],[x-.07,1.53+f*.14,.32],51+10*f+13*narrow],
    [5.18,[x+3.6,3.58,7.76+2.77*f],[x,1.32,.55],52+10*f+13*narrow],
    [5.42,[x-3,4.26,7.25+3*f],[x,1.48,.27],56+8*f+13*narrow],
    [5.74,[x-7.92,3.99,4.84+4*f],[x,1.36,-.23],53+5*f],
    [5.99,[28.64,1.96,1.32+f*1.9],[31.84,1.28,-3.18],51+7*f],
    [6.4,[30.49,1.42,-.88+f*1.7],[31.07,1.12,-3.27],48+9*f],
    ...cameraKeys(v,narrow)
  ]
  const i=Math.max(0,Math.min(points.length-2,points.findLastIndex(k=>k[0]<=p)))
  const u=(p-points[i][0])/(points[i+1][0]-points[i][0])
  function sample(j){
    const get=k=>{const pt=points[Math.max(0,Math.min(points.length-1,k))][j];return Array.isArray(pt)?V(...pt):pt.clone()}
    return new T.CatmullRomCurve3([get(i-1),get(i),get(i+1),get(i+2)]).getPoint((1+u)/3)
  }
  camera.position.copy(sample(1))
  if(p>=4&&p<15.6)turningView(camera,points,i,u)
  else camera.lookAt(sample(2))
  camera.fov=lerp(points[i][3],points[i+1][3],ease(0,1,u))
  camera.near=lerp(.013,.94,1-ease(.86,1.58,p))
  camera.updateProjectionMatrix()
  camera.projectionMatrix.elements[9]=v?-.115*ease(1.28,1.53,p):0
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  camera.updateMatrixWorld()
}

// Project the four corners of a display onto an accessible HTML button.
// The bounds track the camera in both directions and after a resize.
function screenControl(scene,camera,button){
  const nodes=new Map()
  scene.traverse(o=>{if(o.userData.action)nodes.set(o.userData.action,o)})
  const pt=V()
  return (p,width,height)=>{
    const step=actionSteps.find(([at])=>Math.abs(at-p)<.065)
    button.hidden=!step
    if(!step)return
    const obj=nodes.get(step[1])
    const {width:w=1.38,height:h=1.38}=obj.geometry?.parameters??{}
    obj.updateWorldMatrix(true,false)
    let left=width,right=0,top=height,bottom=0
    for(const dx of [-.5,.5])for(const dy of [-.5,.5]){
      pt.set(w*dx,h*dy,0).applyMatrix4(obj.matrixWorld).project(camera)
      const x=(1+pt.x)*width*.5,y=(1-pt.y)*height*.5
      left=Math.min(left,x);right=Math.max(right,x)
      top=Math.min(top,y);bottom=Math.max(bottom,y)
    }
    button.setAttribute('aria-label',step[3]??nearest(step[0])[5])
    Object.assign(button.style,{left:(left+right)*.5+'px',top:(top+bottom)*.5+'px',
      width:Math.max(40,right-left)+'px',height:Math.max(40,bottom-top)+'px'})
  }
}

export function createStreet(renderer,data,button,map,shared){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.02,1800)
  const backdrop=shared?.layer??new T.Scene()
  scene.fog=new T.FogExp2(0x070d18,.0047)
  const world=district(scene,map)
  const intro=dissolve(backdrop,data,world.anchors,shared)
  const continueStreet=extension(scene),positionControl=screenControl(scene,camera,button)
  const road=avenue(scene),crowd=pedestrians(scene),walk=lead(scene),vehicles=traffic(scene),drop=exchange(scene,bottle)
  const illuminate=facadeLights(scene)
  const star=new T.Mesh(new T.SphereGeometry(1170,32,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 loc;void main(){loc=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 loc;void main(){
      float l=normalize(loc).y;
      gl_FragColor=vec4(mix(vec3(.019,.027,.047),vec3(.12,.174,.26),exp(-abs(l)*7.5)),1.);
    }`
  }))
  scene.add(star)
  const veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{alpha:{value:0}},transparent:true,depthTest:false,depthWrite:false,
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'uniform float alpha;void main(){gl_FragColor=vec4(.02,.031,.049,alpha);}'
  }))
  veil.frustumCulled=false;veil.renderOrder=-2;backdrop.add(veil);veil.visible=false
  return (p,clock,width,height,exitCamera)=>{
    camera.aspect=width/height
    const phone=camera.aspect<.91
    scene.fog.density=lerp(.0021,.0047,ease(.74,1.18,p))
    const who=walk(p,clock)
    const x=vehicles(clock,p)
    drop(p)
    crowd(clock,renderer.getPixelRatio())
    road.live(clock,ease(3.39,3.683,p))
    continueStreet(p,clock)
    illuminate(p)
    if(exitCamera)camera.copy(exitCamera)
    else route(camera,who,x,phone,p)
    road.mirror.visible=(p>=1.15&&p<1.8||p>2.36&&p<3.64||p>4.29&&p<6.18||p>7.33&&p<7.87||p>9.12&&p<9.36||p>10.3&&p<10.97||p>11.81&&p<12.25||p>13.3&&p<13.88||p>15.2&&p<15.59||p>17.01&&p<17.31)
    world.group.visible=p<1.63||p>4.24&&p<4.75||p>5.35&&p<5.83||p>17.04
    const alpha=1-ease(.265,.797,p)
    if(alpha<1)renderer.render(scene,camera)
    else renderer.clear()
    if(p<.82){
      const {camera:brainCam,flux}=intro(p,clock,camera,renderer.domElement.height)
      veil.visible=true
      veil.material.uniforms.alpha.value=alpha
      renderer.autoClear=false;renderer.clearDepth()
      renderer.render(backdrop,brainCam)
      renderer.autoClear=true
      veil.visible=flux.visible=false
    }
    positionControl(p,width,height)
  }
}
