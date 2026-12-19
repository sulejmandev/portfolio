import * as T from 'three'
import {seeded} from '../src/models.js'

const TAU=2*Math.PI,rad=Math.PI/180
// Cyclic cubic interpolation avoids a change of speed at the stride boundary.
function cycle(keys,p){
  const n=keys.length,x=p*n,i=Math.floor(x),f=x-i
  const a=keys[(i+n-1)%n],b=keys[i%n],c=keys[(i+1)%n],d=keys[(i+2)%n]
  return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
}
export function athlete(root){
  const random=seeded(87649)
  const runner=new T.Group()
  runner.position.y=-11.8
  runner.scale.setScalar(.126)
  root.add(runner)
  const pivot=(parent,x=0,y=0,z=0)=>{
    const group=new T.Group()
    parent.add(group)
    group.position.set(x,y,z)
    return group
  }
  // Cross sections in centimetres. The runner has articulated shoulders,
  // hips, elbows, knees and ankles. Each part has its own sampled surface.
  const light=new T.ShaderMaterial({
    uniforms:{pixelScale:{value:Math.min(devicePixelRatio,1.75)}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`attribute vec3 seed;uniform float pixelScale;
      varying vec3 ink;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        vec3 n=normalize(normalMatrix*normal);
        float rim=1.-abs(dot(n,normalize(-eye.xyz)));
        float facing=max(0.,dot(n,normalize(vec3(.27,.86,.39))));
        float fleck=smoothstep(.885,1.,seed.x);
        vec3 snow=mix(vec3(.3,.52,.73),vec3(.96,.98,1.),facing*.72+fleck*.28+rim*.4);
        float ember=max(seed.z,step(.965,seed.y));
        ink=mix(snow,vec3(1.,.295,.065),ember);
        ink*=.16+.46*facing+rim*rim*.91+.73*fleck+.38*ember;
        ink*=.56+.44*seed.y;
        eye.z+=.023;
        gl_Position=projectionMatrix*eye;
        gl_PointSize=(1.27+fleck*1.34+.21*ember)*pixelScale;
      }`,
    fragmentShader:`varying vec3 ink;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(ink*(1.-smoothstep(.16,.52,d)),1.);
      }`
  })
  const under=new T.MeshBasicMaterial({color:0x091522,side:T.DoubleSide,polygonOffset:true,polygonOffsetUnits:1,polygonOffsetFactor:1})
  const orange=new T.MeshBasicMaterial({color:0x731d08,side:T.DoubleSide})
  // [height, offset in the direction of travel, depth radius, width radius]
  function surface(parent,profile,count,band=()=>0,isOrange=false){
    const N=42,verts=[],ind=[]
    for(const [y,x,r,w] of profile)for(let i=0;i<N;i++)
      verts.push(x+Math.cos(TAU*i/N)*r,y,Math.sin(TAU*i/N)*w)
    for(let j=0;j<profile.length-1;j++)for(let i=0;i<N;i++){
      const a=j*N+i,b=j*N+(i+1)%N
      ind.push(a,a+N,b,b,a+N,b+N)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    geo.setIndex(ind)
    geo.computeVertexNormals()
    parent.add(new T.Mesh(geo,isOrange?orange:under))
    const pts=[],norm=[],data=[],cdf=[]
    const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
    let sum=0
    for(let j=0;j<ind.length;j+=3){
      a.fromArray(verts,3*ind[j]);b.fromArray(verts,3*ind[j+1]);c.fromArray(verts,3*ind[j+2])
      sum+=b.sub(a).cross(c.sub(a)).length()
      cdf.push(sum)
    }
    let j=0
    for(let k=0;k<count;k++){
      const q=(k+random())/count*sum
      while(cdf[j]<q)j++
      const r=Math.sqrt(random()),v=random()*r,na=3*ind[3*j],nb=3*ind[3*j+1],nc=3*ind[3*j+2]
      for(let d=0;d<3;d++){
        for(const [source,out] of [[verts,pts],[geo.attributes.normal.array,norm]])
          out.push((1-r)*source[na+d]+v*source[nb+d]+(r-v)*source[nc+d])
      }
      data.push(random(),random(),isOrange?1:band(pts.at(-3),pts.at(-2),pts.at(-1)))
    }
    const cloud=new T.BufferGeometry()
    for(const [name,list] of [['position',pts],['seed',data],['normal',norm]])cloud.setAttribute(name,new T.Float32BufferAttribute(list,3))
    parent.add(new T.Points(cloud,light))
  }
  const pelvis=pivot(runner),chest=pivot(pelvis),head=pivot(chest,1,59,0)
  surface(chest,[[-6,-1,6,10],[0,-1,12.8,15],[7,-.6,12.3,15.6],[13,.1,11.1,14.3],[19,0,10.4,13.6],[28,-.2,11.4,15.3],[38,0,13,18.3],[43,.48,13.6,18.8],[47,-.3,12.7,18.7],[52,-1.3,10,19.5],[55,-2.4,7.2,14],[58,-2,6.6,7],[63,1,6.1,5.8]],10200,(x,y,z)=>+(Math.abs(y-9)<1.1||Math.abs(x+3+.18*y)<.9&&y>8&&y<44))
  surface(head,[[.1,5,3,2],[1.7,5,5.4,4.7],[4.9,2.7,8.3,6.45],[7,.85,10.42,7.1],[10,.45,10.75,7.72],[12,.52,10.01,7.68],[14.7,.62,10.26,7.83],[18.2,.1,9.94,7.66],[20.8,-1,7.32,6.1],[22.5,-1.72,3.69,3.52],[23,-1,.12,.1]],4050)
  surface(head,[[7.3,10,1,1],[8.9,11.6,2,1.93],[12.9,10,.22,.5]],175)
  for(const side of [-1,1])surface(pivot(head,0,0,7.58*side),[[6.7,-.3,.7,.21],[9.64,-.7,1.56,1.04],[12,-.78,.41,.38]],105)
  const legs=[]
  for(const side of [-1,1]){
    const thigh=pivot(pelvis,0,0,8.67*side),calf=pivot(thigh,0,-43.1),foot=pivot(calf,0,-44.3)
    surface(thigh,[[-47,0,2.1,2.3],[-44,.34,5.4,5.44],[-39,.66,6.04,5.89],[-33,1.2,7.46,6.6],[-24,1.1,9.05,8.2],[-18,.44,9.29,8.73],[-12,-1.3,10.66,9],[-5,-2.86,11.9,8.75],[1,-1.6,11.54,8.87],[7,-.92,7.2,6.2],[9,1,2,2]],4800,(x,y,z)=>+(Math.abs(y+15)<.85||Math.abs(x+3)<1&&y>-15))
    surface(calf,[[-46,-.5,2,2],[-43,-.83,4.3,3.6],[-38,-.41,3.8,3],[-29,-.53,4.2,3.65],[-21,-1,5.93,4.46],[-14,-1.42,6.89,5.22],[-9,-.54,6.22,5.72],[-4,.55,5.43,5.63],[.04,1,5.48,5.05],[4,1.2,2.61,3.1]],3550,(x,y)=>+(Math.abs(y+33)<.64))
    surface(foot,[[-9.1,5.45,11.81,4.26],[-7.5,6.9,14.37,5.22],[-5.2,6.57,14.36,5.06],[-3.27,5.86,12.6,4.92],[-1,2.71,9.57,4.74],[2,.2,6.48,4.42],[4,-.74,3.04,2.71]],2050,(x,y)=>+(y<-7||Math.abs(x-4+y*1.39)<.9))
    const arm=pivot(chest,-.75,49.14,18.26*side),fore=pivot(arm,0,-30.7),hand=pivot(fore,0,-25.6)
    surface(arm,[[-33,0,2.4,2.31],[-30,-.51,4.1,4.03],[-26,0,4.58,4.33],[-19,0,5.79,4.98],[-12,0,6.34,5.34],[-7,0,6.56,6.55],[0,0,7.04,6.6],[4,.05,5.87,5.11],[6.4,0,2,2]],3240,(x,y)=>+(Math.abs(y+8.7)<1.08))
    surface(fore,[[-28,0,2,2],[-22.9,.1,3,2.89],[-17,.4,3.53,3.15],[-10,.9,4.88,4.17],[-5,.48,5.01,4.64],[1,-.39,4.14,3.98],[3.42,.1,2.5,3]],2250,(x,y)=>+(Math.abs(y+22)<1.25))
    surface(hand,[[-12,1,.5,1],[-10.4,1.25,3.03,3.2],[-7,1.3,4.65,3.6],[-4,1,4.39,3.14],[0,0,2.85,2.59],[1.3,0,2,2]],1060)
    legs.push({side,thigh,calf,foot,arm,fore})
  }
  const phase=.875
  return t=>{
    const f=(t*1.34+phase)%1
    const gait=Math.cos((f-.111)*TAU*2)
    pelvis.position.y=92.8-4.51*gait
    chest.rotation.z=-.217+.018*gait
    chest.rotation.y=.16*Math.sin(TAU*(f+.09))
    head.rotation.z=.165-.02*gait
    head.rotation.y=-.7*chest.rotation.y
    for(const {side,thigh,calf,foot,arm,fore} of legs){
      const q=(f+(side<0?.5:0))%1
      const hip=cycle([26,16,-6,-24,-13,16,48,57,45],q)
      const shin=cycle([.5,-20,-40,-69,-107,-103,-66,-20,14],q)
      thigh.rotation.z=hip*rad
      calf.rotation.z=(shin-hip)*rad
      foot.rotation.z=(cycle([-3,0,-14,-53,-89,-83,-48,-19,-4],q)-shin)*rad
      const humerus=cycle([-44,-11,22,33,19,-13,-47,-65,-64],q)
      arm.rotation.z=humerus*rad+.22
      arm.rotation.x=-side*.14
      fore.rotation.z=cycle([79,78,83,93,100,92,85,82,78],q)*rad
    }
  }
}
