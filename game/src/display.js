import {canvas,c,box,circle,poly,oval,path,local,gradient,glow,label,sparkle,white,mist,navy,mint,gold,teamColors,deep} from './paint.js'
import {drawRink} from './rink.js'
import {drawPlay,stone} from './action.js'
import {names,STONES,ENDS} from './rules.js'
import {distance,HOG,HACK} from './physics.js'

export {canvas}
export const buttons=[], pointer={x:-1,y:-1,id:''}
function area(id,x,y,w,h) {buttons.push({id,x,y,w,h})}
function panel(x,y,w,h) {
  box(x,y+6,w,h,17,'#0412299c')
  box(x,y,w,h,16,gradient(x,y,x+30,y+h,'#193a57','#102641','#0a1932'),'#07192f',3)
  box(x+2,y+2,w-4,h-4,14,null,'#6893ad92',1.4)
  box(x+12,y+6,w-24,1,0,'#b4e4f431')
}
function button(id,x,y,w,h,title,active=false,size=15) {
  area(id,x,y,w,h)
  const hover=pointer.id===id, color=active===true ? mint:active
  box(x,y+3,w,h,8,active?'#091729':'#07182a')
  box(x,y,w,h,8,active?color:hover?'#365679':'#203c58',hover?white:active?color:'#456485',1.3)
  label(title,x+w/2,y+h/2,size,active?navy:white,'center','900',.25,w-10)
}
function emblem(team,x,y,k) {
  local(x,y,k,0,()=>{
    const tint=teamColors[team], shadow=deep[team]
    poly([-25,-16,0,-28,25,-16,23,10,0,29,-23,10],navy)
    poly([-22,-15,0,-25,22,-15,20,9,0,25,-20,9],tint)
    poly([-20,1,0,10,20,1,19,9,0,23,-19,9],shadow)
    if(!team) {
      poly([-20,-20,-6,-12,6,-12,20,-20,16,-1,20,6,0,20,-20,6,-16,-1],white)
      poly([-18,-17,-7,-10,7,-10,18,-17,13,-1,19,5,8,4,0,15,-9,4,-19,5,-13,-1],tint)
      poly([-12,-2,-4,2,-5,5],navy)
      poly([12,-2,4,2,5,5],navy)
      poly([-4,11,4,11,0,16],navy)
    } else {
      poly([-20,-15,0,-8,20,-15,16,5,0,18,-16,5],white)
      for(let i of [-1,1]){
        circle(i*8,0,7,navy)
        circle(i*8,0,4,tint)
        circle(i*8,0,2,navy)
        poly([0,1,i*19,-14,i*5,-10],navy)
      }
      poly([-4,6,0,3,4,6,0,13],shadow)
    }
  })
}
function hammer(x,y,col) {
  local(x,y,1,.65,()=>{
    box(-2,-5,4,16,1,col)
    box(-9,-8,18,7,1,col)
  })
}
function heading() {
  local(148,111,1,-.085,()=>{
    poly([-137,-25,137,-25,130,25,-131,30],'#081832')
    label('FROSTLINE',0,6,59,'#207196','center','display',1,253)
    label('FROSTLINE',0,1,59,white,'center','display',1,253)
    box(-93,29,186,27,2,'#0b1b33')
    label('CURLING',0,42,19,mint,'center','900',5)
    for(let i of [-1,1])sparkle(i*79,42,8,gold)
  })
}
function scoreboard(g) {
  panel(17,200,262,350)
  const n=g.ends.length+(g.phase==='end'||g.resume?.phase==='end'&&g.phase==='replay'?0:1)
  label(n>ENDS?'EXTRA END':'END',35,230,16,mist,'left','900',1)
  label(String(n).padStart(2,'0'),n>ENDS?147:84,230,29,white,'left','tall')
  if(n<=ENDS)label('/ 04',121,232,16,mist)
  label('SCORE',259,230,15,white,'right','900',1.5)
  for(let i=0;i<2;i++){
    const y=255+i*91, active=g.team===i && g.phase!=='end', tint=teamColors[i]
    box(27,y,241,83,8,active?'#28435b':'#091b33',active?tint:'#38506b',active?2:1)
    box(28,y+9,4,65,2,tint)
    emblem(i,59,y+40,.89)
    label(names[i].toUpperCase(),87,y+23,26,tint,'left','display',.5,103)
    if(g.hammer===i){
      hammer(96,y+48,gold)
      label('HAMMER',110,y+47,13,gold,'left','900',.4)
    } else label(g.mode==='solo'?(i?'CPU':'YOU'):'PLAYER '+(i+1),88,y+47,13,mist,'left','900',.7)
    const thrown=Math.floor(g.shot/2)+((g.shot%2 && i!==g.hammer)?1:0)
    for(let j=0;j<5;j++) {
      const x=94+j*19
      const left=j>=thrown && !(j===thrown && active && ['rest','flight'].includes(g.phase))
      if(left) {
        box(x-6,y+65,13,6,2,tint)
        box(x-3,y+61,7,3,1,tint)
      } else box(x-5,y+67,11,3,1,'#45617b')
    }
    box(199,y+8,60,67,6,'#020e22','#375471')
    label(g.totals[i],229,y+42,53,white,'center','tall',0,52)
    box(201,y+41,56,1,0,'#18345385')
  }
  const shift=Math.max(0,n-4)
  label('END',37,459,13,mist,'left','900',1)
  for(let i=0;i<2;i++) {
    circle(47,487+i*28,6,teamColors[i])
    label(names[i].slice(0,3).toUpperCase(),62,487+i*28,13,white)
  }
  for(let j=0;j<4;j++){
    const x=120+j*41, end=g.ends[j+shift]
    if(j+1+shift===n)box(x-17,445,34,86,6,'#385c7599')
    label(j+1+shift,x,459,14,mist,'center')
    for(let i=0;i<2;i++)label(end?(end.team===i?end.points:0):'–',x,487+i*28,19,white,'center','tall')
  }
}
function measurePanel(g) {
  panel(17,573,262,104)
  const {team,points,counting}=g.measured
  label('IN THE HOUSE',35,597,13,mist,'left','900',1.6)
  if(points){
    label(names[team]+'  +'+points,35,630,26,teamColors[team],'left','900')
    label(Math.round(distance(counting[0]))+' cm',258,632,19,white,'right','bold')
    label('Closest to the button',35,655,14,mist)
  } else {
    label('Open house',35,629,24,white)
    label('Land inside the rings to score.',35,655,14,mist)
  }
}
function controls(g,muted) {
  button('menu',18,731,86,43,'Menu')
  button('help',111,731,59,43,'Help')
  button('sound',177,731,102,43,muted?'Sound off':'Sound on')
  if(!g.replay && g.phase==='aim') label('Hold Space after release to sweep',1131,752,14,white,'center','bold',0,255)
  if(g.replay && g.phase!=='replay' && g.phase!=='flight')button('replay',1007,735,255,39,'▷   Replay last shot     R')
}
function rightTitle(g) {
  panel(999,44,264,108)
  emblem(g.team,1038,98,1.02)
  label(g.mode==='solo'?(g.team?'CPU  /  OWLS':'YOU  /  FOXES'):'P'+(g.team+1)+'  /  '+names[g.team].toUpperCase(),1075,76,14,teamColors[g.team],'left','900',1)
  label(g.shot>=9?'LAST STONE':'STONE  '+(1+Math.floor(g.shot/2))+' / 5',1075,112,30,white,'left','display',0,171)
}
function callShot(g) {
  const {weight,turn,line}=g.plan
  const ready=g.phase==='aim'
  panel(999,174,264,365)
  label('SHOT CALL',1018,205,24,white,'left','display',1)
  const kind=weight<46?'guard':weight<69?'draw':'hit'
  for(const [index,id] of ['guard','draw','hit'].entries()) {
    button(id,1015+index*79,232,73,37,['Guard','Draw','Hit'][index],kind===id,15)
  }
  label('WEIGHT',1019,302,14,mist,'left','900',1)
  label(Number(weight.toFixed(1))+'%',1242,301,24,white,'right','tall')
  const x=1037+(weight-22)*196/78
  box(1037,333,196,8,4,'#071731')
  box(1037,333,x-1037+.1,8,4,mint)
  for(let j=0;j<=10;j++)box(1036+j*19.6,348,1.5,j%5?4:8,1,mist)
  circle(x,337,10,white,'#0a526a',2)
  area('weight',1016,319,231,42)
  label('CURL',1019,383,14,mist,'left','900',1)
  label(turn===0?'STRAIGHT':Math.abs(turn)+'× '+(turn<0?'LEFT':'RIGHT'),1242,383,16,mint,'right','900')
  button('left',1015,406,73,38,'↶  Q',turn<0,19)
  button('minus',1095,406,34,38,'−',false,21)
  button('plus',1135,406,34,38,'+',false,21)
  button('right',1176,406,71,38,'E  ↷',turn>0,19)
  label('LINE',1019,477,14,mist,'left','900',1)
  const angle=Math.atan(line/HACK)*180/Math.PI
  label((angle>0?'+':'')+angle.toFixed(1)+'°',1242,477,22,white,'right','tall')
  label('Click ice to aim   /   ↑ ↓ weight',1131,512,14,mist,'center','bold',0,230)
  if(!ready)buttons.splice(-8)
  button('go',1000,562,262,62,ready?'DELIVER   [SPACE]':'FAST FORWARD',gold,20)
  const target=g.prediction
  if(target) {
    panel(999,645,264,71)
    label('FORECAST',1018,666,13,mist,'left','900',1)
    const text=target.contact?'Contact  ·  '+names[target.contact.team]:target.stop.out?'Through the back':Math.round(distance(target.stop))+' cm from pin'
    label(text,1018,693,18,white)
  }
}
function liveShot(g) {
  const s=g.shooter, replay=g.phase==='replay', rest=g.phase==='rest'
  const sweep=g.brushing, speed=Math.hypot(s.vx,s.vy)/100
  panel(999,174,264,365)
  label(replay?'REPLAY':rest?'SHOT RESULT':'LIVE SHOT',1019,204,15,mist,'left','900',2)
  circle(1234,204,6,sweep?mint:'#f45b56')
  label(rest?g.result.toUpperCase():s.touched?'CONTACT':sweep?'SWEEPING':'GLIDING',1017,249,37,sweep?mint:white,'left','display',.3,228)
  label('SWEEP RESERVE',1019,300,14,mist,'left','900',1)
  label(g.energy.toFixed(1)+'s',1242,299,19,white,'right')
  for(let i=0;i<21;i++)box(1019+i*10.8,322,8,25,2,g.energy/1.85>i/21?mint:'#354e68')
  for(const [i,[k,v]] of [['Carry','+'+Math.round(g.sweepGain)+' cm'],['Speed',speed.toFixed(2)+' m/s'],['Weight',Math.round(g.plan.weight)+'%'],['Curl',s.spin===0?'Straight':s.spin>0?'Right ↷':'↶ Left']].entries()) {
    label(k,1019,383+i*38,17,mist)
    label(v,1242,383+i*38,19,i===0?mint:white,'right','900')
  }
  button('go',1000,562,262,62,replay?'EXIT REPLAY':rest?'CONTINUE':g.cpu?'HOLD TO SPEED UP':sweep?'SWEEPING…':'HOLD   [SPACE]',sweep?mint:gold,20)
  box(1000,641,262,52,10,'#081c34e8')
  label(rest?'R   /   Watch replay':g.cpu?'F   /   Fast forward':'Sweep for carry & less curl',1131,666,16,white,'center')
}
function resultCard(g) {
  const winner = g.resolution.score
  box(393,657,494,102,15,'#0a1a34ef','#396782',2)
  label(g.resolution.final?'FULL TIME':'END '+g.ends.length+'   /   MEASUREMENT',640,683,15,mist,'center','900',2)
  const closest=winner.counting[0]
  const text=closest ? names[winner.team].toUpperCase()+'   +'+winner.points+'     /     '+Math.round(distance(closest))+' CM TO PIN' : 'NO STONES SCORING'
  label(text,640,724,29,closest?teamColors[winner.team]:white,'center','display',1,455)
  const {score,nextHammer,final}=g.resolution
  panel(999,174,264,370)
  label(final?'FINAL SCORE':'END '+g.ends.length+' COMPLETE',1131,210,18,mist,'center','900',1)
  const team=final?Number(g.totals[1]>g.totals[0]):score.team
  if(team!==null) emblem(team,1131,294,1.88)
  else hammer(1131,294,gold)
  label(team===null?'BLANK END':names[team].toUpperCase()+(final?' WIN':' +'+score.points),1131,382,37,teamColors[team]||white,'center','display',0,231)
  label(g.totals.join('  –  '),1131,435,40,white,'center','tall')
  label(final?'Match complete':names[nextHammer]+' have hammer',1131,499,17,gold,'center')
  button('go',1000,562,262,62,final?'REMATCH':g.ends.length>=ENDS?'EXTRA END':'NEXT END',gold,20)
}
function menu(modal,g) {
  buttons.length=0
  box(0,0,1280,800,0,'#05162bd4')
  if(modal==='help') {
    panel(317,90,646,620)
    label('FIELD GUIDE',361,152,45,mint,'left','display')
    const tips=[
      ['01   Call a shot','1 Guard blocks the lane. 2 Draw scores. 3 Hit clears a rival.'],
      ['02   Set the handle','Q / E choose curl. [ and ] trim spin. Set weight with ↑ ↓.'],
      ['03   Pick a line','Click the ice or use ← →. Shift gives finer adjustments.'],
      ['04   Release & sweep','Tap Space to throw. Hold it again to go longer and curl less.'],
      ['05   Protect the front','First three shots cannot remove an opposing free guard.'],
      ['06   Count the rings','Score one per rock closer than their best, touching the house.'],
      ['07   Keep the hammer','Last throw is hammer. Score and it passes. Blank and it stays.']
    ]
    for(const [i,[title,body]] of tips.entries()){
      label(title,362,212+i*60,18,gold)
      label(body,362,238+i*60,16,white,'left','500',0,560)
    }
    button('close',359,635,560,48,'BACK TO THE ICE',mint)
  } else {
    panel(419,143,442,513)
    label('FROSTLINE',640,218,56,white,'center','display')
    label('4 ENDS    /    5 STONES PER TEAM',640,272,15,mist,'center','900',1.5)
    button('close',461,320,358,59,'RESUME',mint,19)
    label('START A NEW MATCH',640,426,14,mist,'center','900',1)
    button('solo',461,460,358,55,'Foxes  vs  CPU Owls',false,18)
    button('local',461,532,358,55,'Two players  ·  Local',false,18)
    label('New matches replace the current score.',640,619,14,mist,'center')
  }
}
export function render(g,modal,muted) {
  buttons.length=0
  drawRink(g.camera,g.time)
  drawPlay(g)
  heading()
  scoreboard(g)
  measurePanel(g)
  rightTitle(g)
  if (g.phase==='end') resultCard(g)
  else if (g.phase==='aim'||g.phase==='thinking') callShot(g)
  else liveShot(g)
  controls(g,muted)
  if (modal) menu(modal,g)
}


