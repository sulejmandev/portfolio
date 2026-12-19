import {Howl,Howler} from 'howler'

export class Sound {
  private music?:Howl
  private enabled=false
  constructor(private button:HTMLButtonElement){
    button.onclick=()=>{
      this.music??=new Howl({src:['/assets/rooftops.mp3'],html5:location.protocol==='file:',loop:true,volume:.25,
        onplayerror:()=>this.toggle(false),onloaderror:()=>this.toggle(false)})
      this.toggle(!this.enabled)
      if(this.enabled)this.music.play()
    }
  }
  private toggle(enabled:boolean){
    this.enabled=enabled
    if(!enabled)this.music?.pause()
    this.button.setAttribute('aria-pressed',String(enabled))
    this.button.querySelector('use')!.setAttribute('href',enabled?'#volume':'#mute')
  }
  tick(){
    const ctx=Howler.ctx
    if(!this.enabled||!ctx||ctx.state!=='running')return
    const osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime
    osc.type='triangle'
    osc.frequency.setValueAtTime(550,now)
    osc.frequency.setValueAtTime(825,now+.035)
    gain.gain.setValueAtTime(.048,now)
    gain.gain.exponentialRampToValueAtTime(.001,now+.105)
    osc.connect(gain).connect(ctx.destination)
    osc.start(now)
    osc.stop(now+.12)
  }
}
