import {clamp} from './path'
export type Art=Record<string,HTMLImageElement>
export interface Box {x:number;y:number;w:number;h:number}
export const X=(r:Box,u:number)=>r.x+u*r.w
export const Y=(r:Box,v:number)=>r.y+v*r.h
export function camera(W:number,H:number,ratio:number,z=1,u=.5,v=.5,fx=.5,fy=.5):Box{
  const w=Math.max(W,H*ratio)*z,h=w/ratio
  return {x:clamp(W*fx-u*w,W-w,0),y:clamp(H*fy-v*h,H-h,0),w,h}
}
export const focus=(w:number,h:number,u:number,v:number,x:number,y:number)=>({x:x-w*u,y:y-h*v,w,h})
export type Layer={key:string,frame:Box,alpha:number,tint:number}
export class Plates{
  art:Art={}
  frames:Layer[]=[]
  canvas=document.createElement('canvas')
  fg=document.createElement('canvas')
  ctx=this.fg.getContext('2d')!
  base=this.canvas.getContext('2d',{alpha:false})!
  gpu?:import('./renderer').Panorama
  w=1;h=1;scale=1
  constructor(readonly root:HTMLElement,readonly requestFrame:()=>void){
    root.append(this.canvas,this.fg)
    this.resize()
  }
  async enableGPU(){
    try {
      const {Panorama}=await import('./renderer')
      const surface=document.createElement('canvas')
      const gpu=new Panorama()
      await gpu.init(surface)
      surface.addEventListener('webglcontextlost',()=>this.fallback())
      surface.addEventListener('webglcontextrestored',()=>this.requestFrame())
      this.gpu=gpu
      this.canvas.replaceWith(surface)
      this.requestFrame()
    }catch{this.fallback()}
  }
  fallback(){
    if(this.gpu)this.gpu.canvas.replaceWith(this.canvas)
    this.gpu=undefined
    this.requestFrame()
  }
  resize(){
    const w=this.root.clientWidth,h=this.root.clientHeight
    if(!w||!h)return
    this.w=w;this.h=h
    this.scale=Math.min(devicePixelRatio,1920/Math.max(w,h),Math.sqrt(2300000/(w*h)))
    for(const canvas of [this.fg,this.canvas]){
      canvas.width=Math.round(w*this.scale)
      canvas.height=Math.round(h*this.scale)
      canvas.getContext('2d')!.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
    }
  }
  async load(keys:string[],onDecode:(total:number)=>void){
    await Promise.all(keys.map(async key=>{
      const img=new Image()
      img.src='/assets/'+key+'.webp'
      await img.decode()
      this.art[key]=img
      onDecode(keys.length)
    }))
  }
  begin(){
    this.frames.length=0
    this.ctx.clearRect(0,0,this.w,this.h)
  }
  plate(key:string,frame:Box,alpha=1,tint=0xffffff){
    if(alpha>0)this.frames.push({key,frame,alpha,tint})
  }
  paint(){
    if(this.gpu){
      try{this.gpu.render(this.frames,this.art,this.fg.width,this.fg.height,this.scale);return}
      catch{this.fallback()}
    }
    const g=this.base
    g.fillStyle='#081325';g.fillRect(0,0,this.w,this.h)
    for(const {key,alpha,frame:{x,y,w,h},tint} of this.frames){
      g.globalAlpha=alpha
      g.drawImage(this.art[key],x,y,w,h)
      if(tint!==0xffffff){
        g.globalCompositeOperation='multiply'
        g.fillStyle='#'+tint.toString(16).padStart(6,'0')
        g.fillRect(x,y,w,h)
        g.globalCompositeOperation='source-over'
      }
    }
    g.globalAlpha=1
  }
}
