export const ids=['home','about','experience','skills','projects','contact'] as const
export type Chapter=typeof ids[number]
export type Art=Record<string,HTMLImageElement>
export interface Frame {
  g:CanvasRenderingContext2D
  w:number
  h:number
  portrait:boolean
  clock:number // seconds, frozen with reduced motion
  walk?:number // seconds along the reversible walk, absent at a reading stop
  backward?:boolean
  reduced:boolean
  art:Art
  // Small original chibi character with his cat. Position is the sole of his shoe.
  hero:(x:number,y:number,height:number,options?:{
    face?:'left'|'right'
    pose?:'stand'|'walk'|'sit'
    phase?:number // distance in cycles
    cat?:boolean
    alpha?:number
  })=>void
}
export interface SceneHost {
  root:HTMLElement // a full-screen section with id matching its chapter
  go:(id:Chapter,index?:number)=>void
  // Show an accessible dialog. Calling with no action shows a Close button.
  detail:(data:{kicker:string; title:string; body:HTMLElement; action?:{label:string;run:()=>void}})=>void
  terminal:()=>void
  invalidate:()=>void
  // Keep URL in sync with in-scene choices. Use 0-based indexes, undefined for chapter default.
  select:(index?:number)=>void
}
export interface Scene {
  draw:(frame:Frame)=>void
  // Only called on deliberate navigation to this scene, including direct links.
  enter?:(index?:number)=>void
}
export type Factory=(host:SceneHost)=>Scene
