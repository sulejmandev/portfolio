import {Container, Sprite, Texture, WebGLRenderer} from 'pixi.js'
import type {Art,Layer} from './plates'

// Use the same GSAP tick for camera, art and input. No independent Pixi clock.
export class Panorama {
  private renderer=new WebGLRenderer<HTMLCanvasElement>()
  private stage=new Container()
  private sprites=new Map<string,Sprite>()
  get canvas(){ return this.renderer.canvas }
  async init(canvas:HTMLCanvasElement){
    await this.renderer.init({canvas, width:1, height:1, resolution:1, backgroundColor:0x081325, antialias:false, powerPreference:'low-power'})
  }
  render(layers:Layer[],art:Art,width:number,height:number,scale:number){
    const r=this.renderer
    if(r.width!==width||r.height!==height)r.resize(width,height)
    this.stage.scale.set(scale)
    this.stage.removeChildren()
    for(const {key,frame,alpha,tint} of layers){
      let sprite=this.sprites.get(key)
      if(!sprite){
        sprite=new Sprite(Texture.from(art[key]))
        this.sprites.set(key,sprite)
      }
      sprite.position.set(frame.x,frame.y)
      sprite.width=frame.w;sprite.height=frame.h
      sprite.tint=tint;sprite.alpha=alpha
      this.stage.addChild(sprite)
    }
    r.render(this.stage)
  }
}
