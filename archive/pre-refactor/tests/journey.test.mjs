import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {project,unproject,trackLength,walkLink,walkTime,stageName,atTime,walkingTime} from '../src/journey.ts'
import {ids} from '../src/scene.ts'
import {projects,stations,skills,about} from '../src/data.ts'
import {address,camera,stepFrom,resolveRoute,exposure,transition,images,last,titles} from '../src/journey.ts'

test('Exactly six chapters have a screen, navigation label and reachable address',()=>{
  assert.deepEqual(ids,['home','about','experience','skills','projects','contact'])
  assert.equal(titles.length,ids.length)
  const html=readFileSync('index.html','utf8')
  assert.deepEqual(Array.from(html.matchAll(/<section id="(\w+)"/g),match=>match[1]),ids)
  const names=Array.from(html.matchAll(/\sid="([^"]+)"/g),match=>match[1])
  assert.equal(names.length,new Set(names).size)
  for(const id of ids){
    assert.equal(resolveRoute('#'+id).id,id)
    assert.ok(readFileSync('src/scenes/'+id+'.ts').length)
  }
})

test('Each room item, station, device and building has its own deep link',()=>{
  const routes=new Set()
  for(const [chapter,entries] of Object.entries({about,experience:stations,skills,projects})){
    entries.forEach((_,i)=>{
      const key=address(chapter,i)
      assert.deepEqual(resolveRoute('#'+key),{id:chapter,index:i})
      assert.ok(!routes.has(key))
      routes.add(key)
    })
  }
  assert.equal(routes.size,25)
  assert.equal(resolveRoute('#e-shobak').index,4)
  assert.equal(resolveRoute('#cash-station').index,7)
  assert.equal(resolveRoute('#stop-5').index,4)
})
test('Old links lead to existing chapters, without adding more scenes',()=>{
  for(const [link,chapter] of Object.entries({window:'about',walk:'experience',platform:'experience',street:'projects',sunrise:'contact',unknown:'home'})){
    assert.equal(resolveRoute('#'+link).id,chapter)
  }
})
test('Leaving the wheel still holds the view and moving back retraces each edge',()=>{
  const samples=Array.from({length:501},(_,i)=>i/100)
  function frame(position){
    const {a,b,p}=camera(position)
    assert.ok(p>=0&&p<=1)
    if(p>0&&p<1){
      assert.equal(stepFrom(position,1),b)
      assert.equal(stepFrom(position,-1),a)
      const style=transition(a,p)
      assert.ok(!JSON.stringify(style).includes('NaN'))
      return style
    }
    return p===1?b:a
  }
  assert.deepEqual(samples.map(frame),samples.toReversed().map(frame).reverse())
  for(let i=0;i<=last;i++){
    assert.equal(frame(i-.25),i)
    assert.equal(frame(i+.25),i)
    assert.equal(stepFrom(i,-1),Math.max(0,i-1))
    assert.equal(stepFrom(i,1),Math.min(last,i+1))
  }
})
test('The two casts never appear at the same time',()=>{
  for(let i=0;i<=1000;i++){
    const p=i/1000
    assert.equal(exposure(p,true)*exposure(p,false),0)
  }
  assert.ok(exposure(0,false)>.99&&exposure(1,true)>.99)
})
test('Reduced motion selects a whole chapter even at half travel',()=>{
  for(let i=0;i<last;i++){
    assert.equal(camera(i+.49,true).p,0)
    assert.equal(camera(i+.50,true).p,1)
    assert.equal(stepFrom(i+.51,-1,true),i)
  }
})
test('Sample employment and engineering links are consistent',()=>{
  assert.equal(stations.length,5)
  assert.ok(stations.every(item=>item.sample&&item.period===''))
  assert.deepEqual(skills.map(s=>s[4]===null?s[5]:projects[s[4]].name),
    ['MARKETPLACE','OAUTH','KAHOUL','OAUTH','Badna Mi','Self-hosted services','MARKETPLACE','Portfolio terminal'])
  assert.equal(skills[3][2],'Node.js, NestJS, Python, C++, Golang')
  assert.match(projects[4].intro,/tickets/)
  assert.match(projects[6].intro,/water stations/)
  assert.match(projects[7].intro,/PlayStation/)
  assert.ok(projects.every(p=>p.example&&/[\u0600-\u06ff]/.test(p.ar)))
})
test('The active assets contain just the used paintings and the original CV',()=>{
  const assets=readdirSync('public/assets').filter(f=>f.endsWith('.webp'))
  assert.deepEqual(assets.sort(),images.map(i=>i+'.webp').sort())
  for(const file of assets){
    assert.equal(readFileSync('public/assets/'+file).toString('ascii',8,12),'WEBP')
  }
  assert.deepEqual(readFileSync('public/Sulejman-CV.pdf'),readFileSync('dist/Sulejman-CV.pdf'))
})

test('Wheel, keyboard and touch positions agree over the longer walking route',()=>{
  assert.equal(project(last),trackLength)
  for(let k=0;k<=5000;k++){
    const n=k/1000
    assert.ok(Math.abs(n-unproject(project(n)))<1e-10)
  }
  for(let n=0;n<=1000;n++){
    const t=n/1000*walkingTime
    assert.ok(Math.abs(walkTime(atTime(t))-t)<1e-10)
  }
  assert.ok(project(2)-project(1)>6)
})
test('Walk landmarks round-trip in order, while shortcuts still lead to chapters',()=>{
  let previous=1
  for(const tag of ['chair','door','stairs','walk','arch','platform','train','boarding','turn','aisle','seat']){
    const position=walkLink('#'+tag)
    assert.ok(position>previous&&position<2)
    assert.equal(stageName(walkTime(position)),tag)
    assert.equal(stepFrom(position,1),2)
    assert.equal(stepFrom(position,-1),1)
    previous=position
  }
  for(const tag of ids)assert.equal(walkLink(tag),undefined)
})
