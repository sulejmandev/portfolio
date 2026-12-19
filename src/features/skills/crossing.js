import * as T from 'three'
import { seeded } from '../../shared/drawing.js'
import { overviewCentre } from '../../shared/overview.js'

// Project the regional view onto a local coordinate system. One unit here
// represents 500 m until the map gives way to the neural view.
export const mapScale = 1 / 500
export function buildCrossing(parent, data, surface) {
  const group = new T.Group()
  group.visible = false
  parent.add(group)
  const random = seeded(7637)
  const uniform = { phase: { value: 0 }, clock: { value: 0 } }
  // Every point begins at a road light and lands on an actual fold of
  // the brain. Scroll progress is the only driver of this correspondence.
  const from = [],
    to = []
  const x0 = overviewCentre.x,
    z0 = overviewCentre.z
  for (let i = 0; i < data.lights.length; i += 12) {
    const x = data.lights[i],
      z = data.lights[i + 1]
    const u = (x - x0) * mapScale,
      v = (z - z0) * mapScale
    if (Math.abs(u) > 116 || Math.abs(v) > 126) continue
    const j = Math.floor(random() * surface.count)
    from.push(u, (data.height(x, z) * 3.2 + 70) * mapScale, v)
    to.push(surface.getX(j), surface.getY(j), surface.getZ(j), random())
  }
  const geom = new T.BufferGeometry()
  geom.setAttribute('position', new T.Float32BufferAttribute(from, 3))
  geom.setAttribute('target', new T.Float32BufferAttribute(to, 4))
  const paths = new T.Points(
    geom,
    new T.ShaderMaterial({
      uniforms: uniform,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `attribute vec4 target;uniform float phase,clock;varying vec3 color;
    void main(){
      float s=target.w;
      float gather=smoothstep(.495+.1*s,.844+.099*s,phase);
      float arc=sin(gather*3.141593);
      vec3 p=mix(position,target.xyz,gather);
      p.xz+=arc*vec2(-p.z,p.x)*.46;
      p.y+=arc*(s-.44)*59.;
      vec3 c=mix(vec3(.57,.8,1.),vec3(1.,.35,.074),step(.56,s));
      color=c*(.27+.55*s)*(.86+.14*sin(clock*1.16+s*158.));
      color*=smoothstep(.43,.559,phase)*(1.-smoothstep(.811,.958,phase));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      gl_PointSize=mix(2.45,5.4,step(.94,s))*(1.-.31*gather);
    }`,
      fragmentShader: `varying vec3 color;void main(){
      float r=length(gl_PointCoord-.5);
      gl_FragColor=vec4(color*(exp(-r*r*26.)+.13*max(0.,1.-2.*r)),1.);
    }`,
    }),
  )
  paths.frustumCulled = false
  group.add(paths)
  return (phase, clock) => {
    group.visible = phase > 0.43 && phase < 0.963
    uniform.phase.value = phase
    uniform.clock.value = clock
  }
}
