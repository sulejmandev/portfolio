import * as T from 'three'
import {smooth} from './city.js'
import {drafting,seeded,intensity,DARK,NIGHT,HOT,ICE,MIST,DIM,FIRE} from './models.js'

const projects=[
  ['KAHOUL','A calisthenics coaching platform for planning training weeks and following bodyweight exercises.'],
  ['OAUTH','One sign-in service for multiple applications, each with its own permissions.'],
  ['MARKETPLACE','A shopping platform where independent sellers manage their own stores and catalogs.'],
  ['BSS','A digital Baloot table for two teams of two players.'],
  ['e-shobak','Discover live events, check the date and venue, and book tickets online.'],
  ['PC Paleh','A marketplace for buying and selling individual PC components.'],
  ['Badna Mi','Water stations in Jordan track deliveries, bottle returns and coupon payments.'],
  ['Cash Station','A point-of-sale system with console controls for PlayStation lounges in Jordan.']
]
const heights=[9,16,8,12,7,10,11,7]
const sites=[[-16,-9],[-5,-12],[6,-9],[17,-8],[-16,9],[-5,9],[6,12],[17,10]]

function block(parent,i){
  const d=drafting(parent),h=heights[i]
  d.box(0,.16,0,9.7,.32,11.6,NIGHT,DIM)
  d.box(0,.56,0,8.86,.56,10.7,DARK,HOT)
  const round=i===1||i===6
  const levels=Math.floor(h/1.7)
  for(let j=0;j<levels;j++){
    const y=.84+j*1.7
    const color=j%3===0?ICE:MIST
    const w=i===0||i===3?8-j*.66:8
    if(round){
      const r=i===6&&j<3?2.34:3.83
      d.drum(0,y,0,r,1.63,DARK,color)
      d.ring(0,y+.4,0,r+.04,j%3===1?HOT:DIM)
    }else{
      d.box(0,y+.81,0,w,1.62,8.41,DARK,color)
      for(let u=0;u<6;u++){
        const x=w*(u-2.5)/6
        d.box(x,y+.8,4.25,w*.102,.83,.05,(i*7+j*3+u)%5===0?HOT:NIGHT,DIM)
        d.box(w*.5+.04,y+.8,(u-2.5)*1.34,.06,.85,.91,(u+j)%7===0?FIRE:NIGHT,DIM)
      }
    }
  }
  const roof=.84+levels*1.7
  if(i===2){
    for(let j=0;j<6;j++)d.box((j-2.5)*1.34,roof+.68,0,1.2,1.34,8.6,j%2?DARK:NIGHT,HOT)
  }else if(i===4){
    for(let j=0;j<6;j++)d.drum(0,roof+j*.49,0,4.2-j*j*.135,.42,DARK,j%2?MIST:HOT)
  }else if(i===7||i===5){
    d.box(0,roof+1.33,0,7.48,2.65,3.27,DARK,HOT)
    for(let j=0;j<5;j++)d.box((j-2)*1.27,roof+1.28,1.72,.76,1.36,.05,j%2?HOT:ICE,null)
  }else{
    d.box(0,roof+.74,0,3.7,1.45,4,DARK,DIM)
    d.wire([[0,roof+1.3,0],[0,roof+3.65,0]],MIST)
    d.dot(0,roof+3.65,0,HOT,1.59)
  }
  const node=d.finish()
  node.position.set(sites[i][0],0,sites[i][1])
  return node
}

export function projectScene(base,surface){
  const group=new T.Group(),district=new T.Group()
  base.add(group);group.add(district)
  const blocks=projects.map((_,i)=>block(district,i))
  const road=drafting(district)
  road.box(0,-.32,0,48,.49,36,NIGHT,MIST)
  for(const z of [-2.7,2.7])road.wire([[-24,0,z],[24,0,z]],MIST)
  for(const x of [-10.52,.5,11.5])road.wire([[x,0,-17],[x,0,17]],DIM)
  for(let k=0;k<61;k++)road.dot(-23+k*.76,.15,0,k%3===0?HOT:ICE,.46)
  for(let k=-22;k<=22;k++){
    const col=k%5===0?0x334c63:0x182c3b
    road.wire([[-110,-1,k*5],[110,-1,k*5]],col)
    road.wire([[k*5,-1,-110],[k*5,-1,110]],col)
  }
  for(const r of [30,31,45,66])road.ring(0,-.63,0,r,r===31?0x943e20:DIM)
  const ground=road.finish()
  const nodes=[],goals=[],random=seeded(7143)
  // Match each travelling particle to an actual edge of its destination.
  for(const building of blocks){
    const attr=building.children.find(o=>o.isLineSegments).geometry.attributes.position
    for(let k=0;k<3200;k++){
      const i=Math.floor(random()*attr.count/2)*2
      const target=new T.Vector3().fromBufferAttribute(attr,i).lerp(new T.Vector3().fromBufferAttribute(attr,i+1),random())
      const neuron=Math.floor(random()*surface.count)
      nodes.push(surface.getX(neuron),surface.getY(neuron),surface.getZ(neuron))
      goals.push(...target.add(building.position).toArray(),random())
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(nodes,3))
  geo.setAttribute('dest',new T.Float32BufferAttribute(goals,4))
  const uniforms={phase:{value:0}}
  const pixels=new T.Points(geo,new T.ShaderMaterial({
    uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`uniform float phase;attribute vec4 dest;varying vec3 ink;
      void main(){
        float t=smoothstep(.1+.19*dest.w,.85+.15*dest.w,phase);
        float wave=sin(3.141593*t);
        vec3 p=mix(position,dest.xyz,t);
        float phi=dest.w*67.+t*3.3;
        p+=vec3(cos(phi),sin(dest.w*331.),sin(phi))*wave*(4.+dest.w*12.);
        p.y+=12.*wave;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=1.6+2.2*dest.w;
        ink=mix(vec3(.63,.8,1.),vec3(1.,.31,.074),step(.46,dest.w));
        ink*=smoothstep(0.,.13,phase)*(1.-smoothstep(.85,1.,phase));
      }`,
    fragmentShader:`varying vec3 ink;void main(){
      gl_FragColor=vec4(ink*(1.-smoothstep(.07,.52,length(gl_PointCoord-.5))),1.);
    }`
  }))
  pixels.frustumCulled=false
  group.add(pixels)
  const $=id=>document.getElementById(id)
  let selected=-1
  const tags=projects.map(([name],i)=>{
    const b=document.createElement('button')
    b.textContent=String(i+1).padStart(2,'0')
    b.title=name;b.setAttribute('aria-label',name)
    b.onclick=()=>pick(i)
    $('buildings').append(b)
    return b
  })
  function pick(index){
    selected=index
    tags.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
    const [title,intro]=projects[index]||['Projects','Choose a building to explore a project.']
    $('collection-no').textContent=index<0?'Selected work':'Project '+String(index+1).padStart(2,'0')+' / 08'
    const period=document.createElement('span')
    period.className='period';period.textContent='.'
    $('projects-title').replaceChildren(title,period)
    $('projects-title').style.setProperty('--letters',Math.max(9,title.length))
    $('project-intro').textContent=intro
    $('project-reset').hidden=index<0
  }
  $('project-reset').onclick=()=>pick(-1)
  const point=new T.Vector3()
  function layout(vertical,aspect){
    return {angle:.23,pitch:.676,y:5.5,size:Math.max(vertical?97:66,vertical?60/aspect:101/aspect)}
  }
  function draw(phase,time,camera,vertical,alpha){
    group.visible=phase>.001
    if(!group.visible){if(selected>=0)pick(-1);return}
    uniforms.phase.value=phase
    pixels.visible=phase<1
    const power=smooth(.73,.995,phase)
    intensity(ground,power)
    for(let i=0;i<blocks.length;i++){
      const node=blocks[i]
      intensity(node,power*(selected<0||i===selected?1:.25))
      node.position.y=i===selected?1.6:0
      if(alpha>.001){
        point.copy(node.position)
        point.y+=heights[i]+4.6
        district.localToWorld(point).project(camera)
        tags[i].style.left=50*(point.x+1)+'%'
        tags[i].style.top=50*(1-point.y)+'%'
      }
    }
  }
  return {layout,draw}
}
