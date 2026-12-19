import * as T from 'three'

// The visitor moves along +X. Positive Z is on their right.
// Each shop retains its own right-handed coordinates, facing the roadway.
export const sites=[
  {id:'e-shobak',title:'e-shobak',x:0,right:true,enter:.74,leave:4.19},
  {id:'badna-mi',title:'Badna Mi',x:36,right:false,enter:4.15,leave:6.45},
  {id:'kahoul',title:'KAHOUL',x:52,right:true,enter:6.39,leave:8.57},
  {id:'oauth',title:'OAUTH',x:68,right:false,enter:8.51,leave:9.99},
  {id:'marketplace',title:'Marketplace',x:84,right:true,enter:9.93,leave:11.46},
  {id:'pc-paleh',title:'PC Paleh',x:100,right:false,enter:11.4,leave:12.88},
  {id:'cash-station',title:'Cash Station',x:116,right:true,enter:12.8,leave:14.82},
  {id:'bss',title:'BSS',x:132,right:false,enter:14.74,leave:16.97}
]
export const siteAt=x=>sites.find(store=>store.x===x)
export const faceZ=store=>store.right?16:-7

export function storefront(parent,x,originalZ=0){
  const site=siteAt(x)
  const root=new T.Group()
  root.name=site.id
  root.userData.shop=site
  root.position.set(x,0,faceZ(site)+(site.right?originalZ:-originalZ))
  if(site.right)root.rotation.y=Math.PI
  parent.add(root)
  return root
}

// Camera closeups are authored in the same space as the shop furnishings.
export function interior(x,at,eye,look,fov){
  const site=siteAt(x)
  const toWorld=([dx,y,dz])=>[x+(site.right?-dx:dx),y,faceZ(site)+(site.right?-dz:dz)]
  return [at,toWorld(eye),toWorld(look),fov]
}

// Fade just the luminous trim and signs. Content screens and people keep
// their original colors. Each material gets the uniform of its own shop.
export function facadeLights(scene){
  const lights=[]
  scene.traverse(group=>{
    const site=group.userData.shop
    if(!site)return
    const power={value:0}
    lights.push({site,power})
    group.traverse(part=>{
      const m=part.material
      if(!m||part.userData.action||!(m.vertexColors||part.userData.lettering))return
      m.onBeforeCompile=shader=>{
        shader.uniforms.approach=power
        shader.fragmentShader='uniform float approach;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec3 col=diffuseColor.rgb;
          float warm=smoothstep(.038,.28,col.r-col.b);
          float signLight=${part.userData.lettering?'smoothstep(.11,.48,max(col.r,col.b))':'0.'};
          float level=max(col.r,max(col.g,col.b));
          vec3 tint=mix(vec3(.68,.815,.95),vec3(1.,.258,.046),approach);
          vec3 lit=tint*level*(.72+.67*approach);
          diffuseColor.rgb=mix(col,lit,max(warm,signLight));
        `)
      }
      m.customProgramCacheKey=()=>part.userData.lettering?'store-sign':'store-lights'
    })
  })
  return p=>{
    for(const {site,power} of lights){
      const rise=T.MathUtils.smoothstep(p,site.enter,site.enter+.36)
      const fall=T.MathUtils.smoothstep(p,site.leave,site.leave+.34)
      power.value=rise*(1-fall)
    }
  }
}
