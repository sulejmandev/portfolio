import * as T from 'three'
import { ridges } from '../../shared/ridges.js'

function instrument(contact = false) {
  const canvas = document.createElement('canvas')
  const W = 2016,
    H = 1120
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  ctx.translate(W / 2, H / 2)
  const white = '#cedde7',
    orange = '#ff7839',
    slate = '#687d91'
  function line(x, y, u, v, tone, width = 2) {
    ctx.strokeStyle = tone
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(u, v)
    ctx.stroke()
  }
  function label(text, x, y, size, col, align = 'left') {
    ctx.fillStyle = col
    ctx.font = `500 ${size}px monospace`
    ctx.textAlign = align
    ctx.fillText(text, x, y)
  }
  ctx.fillStyle = '#05090e'
  ctx.fillRect(-W / 2, -H / 2, W, H)
  for (let x = -24; x <= 24; x++)
    for (let y = -13; y <= 13; y++) {
      ctx.fillStyle = '#28333d'
      ctx.fillRect(x * 41 - 1, y * 41 - 1, 2.5, 2.5)
    }
  for (let i = 0; i < 180; i++) {
    const a = (i * Math.PI) / 90,
      r = i % 15 ? 505 : 498
    if (Math.abs(Math.cos(a)) < 0.37) continue
    line(
      r * Math.cos(a),
      r * Math.sin(a),
      514 * Math.cos(a),
      514 * Math.sin(a),
      i % 15 ? '#364654' : slate,
      2,
    )
  }
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) {
      const x = s * 428,
        y = k * 452
      line(x, y, x - s * 55, y, white, 3)
      line(x, y, x, y - k * 55, white, 3)
      line(790 * s, -4 + 269 * k, 790 * s, 4 + 269 * k, slate)
      line(790 * s - 4, 269 * k, 790 * s + 4, 269 * k, slate)
    }
    for (let j = -10; j <= 10; j++) {
      const y = j * 20
      line(882 * s, y, (j % 5 ? 870 : 846) * s, y, j % 5 ? slate : white, 2)
    }
  }
  ctx.fillStyle = orange
  ctx.fillRect(-915, -467, 15, 15)
  label('SULEJMAN.DEV', -875, -448, 31, white)
  label(contact ? 'CONTACT   /   06' : 'ID   /   02', 912, -448, 31, slate, 'right')
  label('IRBID   JO', -912, 469, 26, slate)
  for (let i = 0; i < 37; i++) {
    const x = 650 + i * 7
    line(x, 437, x, 468, i % 6 ? slate : orange, 1 + ((i * i) % 4))
  }
  if (contact) {
    const outline = '#f6f4ec'
    for (const k of [-1, 1]) {
      line(-280, k * 168, 280, k * 168, outline, 9)
      line(k * 280, -168, k * 280, 168, outline, 9)
      line(k * 280, -168, 0, 51, orange, 11)
      line(k * 280, 168, k * 88, -11, outline, 8)
    }
    ctx.fillStyle = orange
    ctx.beginPath()
    ctx.arc(280, -168, 38, 0, Math.PI * 2)
    ctx.fill()
    label('hello@sulejman.dev', 0, 294, 56, white, 'center')
  }
  const tx = new T.CanvasTexture(canvas)
  tx.anisotropy = 4
  return tx
}

// Both the scan line and the points are attached to the actual monitor.
// Scrubbing back reverses exactly the same formation, even mid-sweep.
export function identityScreen() {
  const uniforms = {
    lift: { value: 0 },
    clearGlass: { value: 0 },
    panel: { value: instrument() },
    time: { value: 0 },
    form: { value: 0 },
    scan: { value: 0.05 },
    power: { value: 0 },
    resolution: { value: 800 },
  }
  const display = new T.Mesh(
    new T.PlaneGeometry(1.596, 0.89),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `varying vec2 p;
      void main(){
        p=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `varying vec2 p;
      uniform sampler2D panel;
      uniform float time,form,scan,power,clearGlass;
      void main(){
        vec2 uv=(p-.5)*vec2(1.596,.89);
        vec3 hud=texture2D(panel,p).rgb;
        float x=abs(uv.x),dist=abs(uv.y-scan);
        float powered=smoothstep(.02,.25,form);
        float width=.375+.05*cos(uv.y*6.);
        float beam=(1.-smoothstep(width-.005,width,x))*exp(-dist*520.);
        float trail=exp(-dist*26.-(x*x*4.));
        float edge=exp(-length(vec2(x-width,dist))*110.);
        float halo=exp(-dot(uv,uv)*7.);
        vec3 c=hud*(.14+.86*power)+vec3(.011,.02,.029)*halo;
        c+=vec3(1.,.325,.073)*(beam*.96+trail*.18+edge*1.12+halo*.065)*powered;
        c+=vec3(.016,.024,.028)*smoothstep(.14,.86,p.y)*power;
        c*=1.-.058*sin(uv.y*1500.);
        gl_FragColor=vec4(mix(c,vec3(.027,.039,.059),clearGlass),1.);
      }`,
    }),
  )
  const cloud = new T.Points(
    ridges(),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `attribute vec4 seed,goal;
      uniform float lift;
      uniform float form,scan,time,resolution;
      varying vec3 shade;
      void main(){
        float k=smoothstep(.0,.44,form-seed.x*.21-(.39-position.y)*.43);
        float spark=step(.982,seed.z);
        float scatter=(1.-k)*(.55+.45*seed.y)+spark*.21;
        vec3 p=position;
        vec2 spread=vec2((seed.xy-.5)*vec2(1.37,.794));
        p.xy=mix(p.xy,spread,scatter);
        p.xy+=vec2(sin(time+seed.x*43.),cos(time+seed.z*53.))*.026*scatter;
        p.z+=seed.y*.026*scatter;
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        float beam=exp(-abs(p.y-scan)*24.);
        float scale=resolution*projectionMatrix[1][1]/max(.2,-2.*v.z);
        float dotSize=(.0059+seed.z*.0021+beam*.0016)*scale;
        gl_PointSize=clamp(dotSize,1.38,10.);
        float fade=mix(.32,1.,smoothstep(.5,2.55,dotSize));
        float flicker=.91+.09*sin(time*1.4+seed.x*63.);
        vec3 orange=vec3(1.,.34,.075);
        float hi=smoothstep(.85,.99,seed.w);
        vec3 steel=vec3(.76,.88,1.);
        shade=mix(orange,steel,.93*smoothstep(-.022,.11,p.y-scan)+.04);
        shade+=vec3(.91,.52,.26)*beam;
        shade=mix(shade,orange,spark+.0);
        shade*=mix(.68,1.18,seed.y)*(.26+.74*k)*smoothstep(0.,.32,form)*fade*flicker*(1.-hi*.34);
        if(lift>0.){
          // Interpolate the two projections in screen space as the desk gives
          // way to the distant terrain. The destination is a world coordinate.
          vec4 dest=projectionMatrix*viewMatrix*vec4(goal.xyz,1.);
          float blend=smoothstep(.04*seed.x,.84,lift);
          vec2 src=gl_Position.xy/gl_Position.w;
          vec2 end=dest.xy/dest.w;
          vec2 normal=vec2(-src.y,src.x);
          vec2 screen=mix(src,end,blend)+normal*.21*sin(blend*3.14159);
          gl_Position=vec4(screen,.0,1.);
          gl_PointSize=mix(gl_PointSize,clamp(resolution*.0035,1.9,4.5),blend);
          vec3 ink=mix(steel*.88,vec3(1.,.455,.115),goal.w);
          shade=mix(shade,ink,blend)*(1.-smoothstep(.78,1.,lift));
        }
      }`,
      fragmentShader: `varying vec3 shade;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(shade*(1.-smoothstep(.145,.516,r)),1.);
      }`,
    }),
  )
  cloud.frustumCulled = false
  display.add(cloud)
  const profile = uniforms.panel.value,
    contact = instrument(true)
  function message(on) {
    uniforms.panel.value = on ? contact : profile
    cloud.visible = !on
  }
  return { display, cloud, uniforms, message }
}
