import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,directionFor,stops,at,time,fromScroll,fromDrag,progress,ramp,stairs,tread,stairPosition,roomStart,roomEnd} from '../src/path.ts'
import {seat,risePose,turnPose,departure} from '../src/rise.ts'
import {stride} from '../src/actors.ts'
import {readFileSync,existsSync} from 'node:fs'

test('Each stop maps back to itself at different screen heights',()=>{
  assert.equal(stops.at(-1),'platform')
  for(const h of [320,390,660,720,844,1080]){
    for(const id of stops){
      const px=Math.round(progress(time[id])*h*20)
      const value=fromScroll(px/(h*20))
      assert.equal(at(value),id)
      assert.ok(Math.abs(value-time[id])<.003)
    }
  }
})
test('A planted foot remains still throughout ground contact',()=>{
  for(const side of [0,1]){
    const start=side*.5
    for(let i=0;i<=50;i++){
      const p=i/100
      const foot=stride(start+p,side)
      assert.ok(Math.abs(foot.x+108*p-27)<.00001)
      assert.equal(Math.abs(foot.y),0)
    }
  }
})
test('Each staircase support lands on the matching painted step',()=>{
  for(let i=0;i<stairs.length;i++){
    const point=stairPosition(i)
    assert.equal(point.y,tread(point.x))
  }
})
test('Forward and reverse tracking cover the same path',()=>{
  for(let i=0;i<100;i++){
    const x=i/100
    assert.ok(Math.abs(ramp(x,0,1)+ramp(1-x,0,1)-1)<.00001)
  }
})
test('Local assets, ids and chapter targets resolve',()=>{
  const html=readFileSync('index.html','utf8')
  const main=readFileSync('src/main.ts','utf8')
  const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),x=>x[1])
  assert.equal(ids.length,new Set(ids).size)
  for(const [,id] of main.matchAll(/\bget(?:<\w+>)?\('([^']+)'\)/g))assert.ok(ids.includes(id),id)
  for(const [,id] of html.matchAll(/data-go="([^"]+)"/g))assert.ok(stops.includes(id),id)
  for(const [,keys] of main.matchAll(/world.load\(\[([^\]]+)\]/g)){
    for(const k of keys.replaceAll("'","").split(','))assert.ok(existsSync('public/assets/'+k+'.webp'),k)
  }
  assert.ok(existsSync('public/Sulejman-CV.pdf'))
})


test('Scrolling reaches intermediate frames and reverses at the same distance',()=>{
  for(let i=1;i<2048;i++){
    const p=i/2048
    assert.ok(Math.abs(progress(fromScroll(p))-p)<1e-10)
  }
  const midway=fromDrag(time.home,180,14400)
  assert.ok(midway>time.home && midway<time.window)
  assert.ok(Math.abs(fromDrag(midway,-180,14400)-time.home)<1e-10)
  assert.equal(fromDrag(time.home,-1e5,14400),time.home)
  assert.equal(fromDrag(time.home,1e5,14400),time.platform)
})
test('A half screen of touch movement either way keeps the desk in view',()=>{
  for(const height of [390,660,720,844,1080]){
    for(const delta of [-.5,-.15,.05,.3,.5]){
      const t=fromDrag(time.about,height*delta,height*20)
      assert.ok(t>roomStart && t<roomEnd)
      assert.equal(at(t),'about')
    }
  }
})
test('The loading view leads directly to a static rooftop and then to the window',()=>{
  assert.deepEqual(stops.slice(0,3),['home','window','about'])
  assert.equal(progress(time.home),0)
  assert.equal(fromScroll(0),time.home)
  const html=readFileSync('index.html','utf8')
  assert.match(html,/role="progressbar"/)
  assert.doesNotMatch(html,/Skip intro|moon\.webp/)
  const world=readFileSync('src/world.ts','utf8')
  assert.doesNotMatch(world,/idlePose|descent\(|this\.terrace\(/)
  for(const name of ['sky','phone'])assert.ok(readFileSync('public/assets/'+name+'.webp').equals(readFileSync('dist/assets/'+name+'.webp')))
  assert.equal(readFileSync('public/assets/den.webp').equals(readFileSync('dist/assets/den.webp')),true)
})


{
  const {chair:position,deskStand:stand,door}=time
  test('Desk uses the drawn seat height and both soles stay planted through lift',()=>{
    const scale=seat.height/172
    const start=risePose(0)
    const soles=p=>p.feet.map(([x,y])=>[p.x-x*scale,p.floor+(y+9)*scale])
    assert.ok(Math.abs(start.floor+(start.hipY+8)*scale-seat.top)<.001)
    const feet=soles(start)
    for(let i=0;i<=100;i++){
      const p=risePose(i/100)
      for(const [k,[x,y]] of soles(p).entries()){
        assert.ok(Math.abs(x-feet[k][0])<.001)
        assert.equal(y,seat.floor)
      }
    }
    assert.equal(risePose(.23).hipY,start.hipY)
    assert.ok(risePose(.23).lean>start.lean)
    assert.equal(risePose(1).lean,0)
  })
  test('Seated character lifts first, then pivots, then walks to its own doorway',()=>{
    const upright=risePose(1)
    for(let t=position;t<=door;t+=.01){
      const pose=departure(t)
      if(pose.lift<1)assert.ok(pose.pivot<=0)
      if(pose.pivot<1)assert.equal(pose.distance,0)
      if(pose.pivot>=0&&pose.pivot<1)assert.equal(pose.x,upright.x)
    }
    assert.equal(departure(stand).q,0)
    assert.equal(departure(door).q,1)
    assert.ok(Math.abs(departure(door).x-1350)<.1)
    assert.ok(departure(stand+.2).x>upright.x)
  })
}
test('The turn always keeps a foot in contact with the ground',()=>{
  for(let i=0;i<=100;i++)assert.ok(turnPose(i/100).feet.some(([,y])=>Math.abs(y+9)<.001))
})
test('Every stage accepts both arrow axes and a switch to scroll without drift',()=>{
  for(const segment of stops.slice(0,-1)){
    const begin=time[segment]+.15
    const ahead=advance(begin,directionFor('ArrowRight'),.2)
    assert.ok(ahead>begin)
    assert.equal(advance(begin,directionFor('ArrowDown'),.2),ahead)
    assert.equal(advance(ahead,0,2),ahead)
    for(const key of ['ArrowLeft','ArrowUp'])assert.ok(Math.abs(advance(ahead,directionFor(key),.2)-begin)<.00001)
    const dy=progress(begin)-progress(ahead)
    assert.ok(Math.abs(fromDrag(ahead,dy*20000,20000)-begin)<.00001)
  }
  assert.equal(advance(time.platform,1,1),time.platform)
  assert.equal(advance(time.home,-1,1),time.home)
})
