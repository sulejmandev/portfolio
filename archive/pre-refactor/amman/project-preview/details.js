import {projects} from '../../src/data.ts'

export {projects}
const samples=[
  ['Training week',['Day 1','Day 2','Day 3'],[
    [['Round 01','Warm-up'],['Bodyweight squat','3 × 10'],['Reverse lunge','3 × 8']],
    [['Round 01','Conditioning'],['Easy run','10 min'],['Intervals','6 × 30 s']],
    [['Round 01','Mobility'],['Shoulder circles','2 × 12'],['Hip rotation','2 × 8']]
  ]],
  ['Single sign-on',['First app','Second app'],[
    [['App A','Sign-in requested'],['Shared identity','Account verified'],['App A session','Ready']],
    [['App B','Sign-in requested'],['Shared identity','Same account'],['App B permissions','Checked separately']]
  ]],
  ['Storefronts',['Studio','Supply'],[
    [['Canvas tote','12 JD'],['Desk organizer','18 JD'],['Notebook','6 JD']],
    [['Water bottle','9 JD'],['Training mat','15 JD'],['Gym bag','24 JD']]
  ]],
  ['Baloot table',['Team A','Team B'],[
    [['North','Player 1'],['South','Player 3'],['Position','Opposite partners']],
    [['East','Player 2'],['West','Player 4'],['Position','Opposite partners']]
  ]],
  ['Live in Amman',['Concert','Theatre'],[
    [['Evening sessions','Friday · 20:00'],['Venue','Open-air stage']],
    [['The last act','Saturday · 19:30'],['Venue','Main theatre']]
  ]],
  ['Components',['Graphics','Memory'],[
    [['Graphics card','12 GB'],['Condition','Used'],['Asking price','175 JD']],
    [['DDR5 kit','2 × 16 GB'],['Condition','New'],['Asking price','85 JD']]
  ]],
  ['Delivery run',['Drop 01','Drop 02'],[
    [['Full bottles','2 delivered'],['Empty bottles','2 collected'],['Payment','2 coupons']],
    [['Full bottles','1 delivered'],['Empty bottles','1 collected'],['Payment','1 coupon']]
  ]],
  ['Lounge register',['Station 01','Station 02'],[
    [['Console','Ready'],['Session','Not started']],
    [['Console','Running'],['Session','30 min']]
  ]]
]
const $=id=>document.getElementById(id)

export function details(i){
  const p=projects[i],ui=$('example-ui')
  $('dtitle').textContent='Project '+String(i+1).padStart(2,'0')+' / 08'
  $('dcategory').textContent=p.type
  $('dname').textContent=p.name
  $('desc').textContent=p.detail
  $('example').textContent=p.example
  let option=0,step=0
  const [name,labels,values]=samples[i]
  ui.innerHTML='<h4></h4><div class="options"></div><div aria-live="polite" class="body"></div><div class="actions"></div>'
  ui.querySelector('h4').textContent=name
  const body=ui.querySelector('.body'),buttons=ui.querySelector('.actions')
  function button(container,label,run){
    const b=document.createElement('button')
    b.textContent=label;b.onclick=run
    container.append(b)
    return b
  }
  function row(key,value){
    const line=document.createElement('div')
    line.className='row'
    const label=document.createElement('strong'),b=document.createElement('b')
    label.textContent=key;b.textContent=value;line.append(label,b);body.append(line)
  }
  const options=labels.map((v,j)=>button(ui.querySelector('.options'),v,()=>{option=j;step=0;draw()}))
  function draw(){
    options.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===option)))
    body.replaceChildren();buttons.replaceChildren()
    let entries=values[option]
    if(i===7&&step>0)entries=option?[['Console','Stopped'],['Session','30 min'],['Register','Payment due']]:[['Console','Running'],['Session','Started']]
    if(i===1)entries=entries.slice(0,step+1)
    entries.forEach(a=>row(...a))
    if(i===4){
      row('Tickets',String(1+step))
      button(buttons,'−  One',()=>{step=Math.max(0,step-1);draw()})
      button(buttons,'+  One',()=>{step=Math.min(9,step+1);draw()})
    }else if(i===1)button(buttons,['Verify account','Continue to app','Start over'][step],()=>{step=(step+1)%3;draw()})
    else if(i===6||i===7)button(buttons,step?'Reset demo':i===6?'Record delivery':option?'End session':'Start session',()=>{step=1-step;draw()})
    if(i===6&&step)row('Delivery','Recorded in demo')
  }
  draw()
  if(!$('detail').open)$('detail').showModal()
  $('detail').scrollTop=0
}
