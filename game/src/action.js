import {c,box,circle,poly,oval,path,local,gradient,glow,label,sparkle,white,navy,mint,gold,teamColors,deep,randomSource,tau} from './paint.js'
import {R, distance} from './physics.js'

export function stone(s) {
  if (s.out) return
  const tint=teamColors[s.team], dark=deep[s.team]
  local(s.x,s.y,1,0,()=>{
    oval(1.6,4,17.6,15.7,'#09204033')
    circle(.5,2,15.7,'#15243b')
    circle(0,0,15,gradient(-9,-14,9,12,'#ffffff','#819ab2','#2e3e54','#5a6a80'),'#23344a',1.2)
    const rng=randomSource(5)
    for(let i=0;i<72;i++){
      const a=rng()*tau,r=11+rng()*3
      circle(Math.cos(a)*r,Math.sin(a)*r,rng()*.6,i%2?'#f2ffffaa':'#15273b8c')
    }
    circle(0,-1.3,12.5,dark,'#132239',.9)
    circle(0,-2.6,11.7,gradient(-4,-13,5,8,'#fff3c9',tint,tint,dark))
    circle(0,-2.3,9.5,null,'#ffffff87',.7)
    local(0,-2.4,1,s.angle,()=>{
      box(-8.4,-2,18,6,2.5,'#100f2699')
      box(-8.8,-3.8,17,5.8,2.4,dark,'#501e29',.8)
      box(-8.4,-4.3,16.3,4.5,2,tint)
      box(-7.3,-4,13,1.3,1,'#ffffde')
      circle(5,-2,1.4,'#fff4ba')
    })
  })
}
function player(x,y,side,team,t,brushing) {
  const swing=Math.sin(t*25+(side<0?0:Math.PI)), leg=Math.sin(t*14)
  const col=teamColors[team], shade=deep[team]
  local(x,y,1,0,()=>{
    c.scale(side,1)
    const hand=brushing ? -58+swing*17 : -31+swing*3
    const tip=brushing ? -15+side*5 : -42
    oval(1,7,18,25,'#1936523f')
    for (const i of [-1,1]) {
      local(i*9,13+leg*6*i,1,i*.19,()=>{
        box(-5,-6,10,27,4,'#142745')
        box(-5,8,10,12,4,'#273a55','#09162f',1.6)
        box(-3,10,6,2,1,'#d9ecff')
      })
    }
    path([-4,-4,hand,tip],'#152742',3.4)
    path([-3,-5,hand,tip-1],'#e1f4f9',1.1)
    local(hand,tip,1,swing*.15,()=>{
      box(-10,-4,20,9,2,'#14213b')
      box(-9,-4,18,5,2,brushing?mint:col)
      box(-7,-3,14,1,1,'#ffffff')
    })
    local(0,0,1,-.45+leg*.07,()=>{
      box(-15,-14,30,32,11,'#0f2140')
      box(-13,-13,26,27,9,shade)
      box(-13,-16,26,24,8,col)
      box(-12,4,24,3,0,white)
      box(-3,9,6,3,1,navy)
    })
    for (const i of [-1,1]){
      const a=hand*(i<0?.42:.22)
      path([i*11,-4,i*14,-12,a,-10+i*3],navy,11)
      path([i*11,-5,i*14,-13,a,-11+i*3],col,8)
      circle(a,-10+i*3,5.3,'#182741')
    }
    circle(-6,-7,12,'#10233d')
    circle(-8,-8,11,white)
    circle(-7,-10,10,shade)
    circle(-7,-11,9,col)
    path([-15,-13,-9,-10,-2,-9,1,-8],white,3)
    circle(-5,-13,4,white)
  })
}
function trail(samples) {
  if (samples.length < 2) return
  const points=samples.flatMap(p=>[p.x,p.y])
  path(points,'#328ab528',22)
  path(points,'#ffffff9c',3)
  let start=-1
  for(let i=0;i<=samples.length;i++){
    if(samples[i]?.brushed) {
      if(start<0) start=i
    } else if(start>=0) {
      const segment=points.slice(2*start,2*i)
      path(segment,'#29bee957',41)
      path(segment,'#06caeba8',34)
      path(segment,'#ebffff93',28)
      const strokes=[]
      for(let j=start;j<i;j++){
        const p=samples[j]
        const x=p.x+Math.sin(j*.50)*14
        strokes.push(x,p.y)
        if(j%4===0) {
          path([p.x-17,p.y+3,p.x+17,p.y-3],'#009bbc80',1.2)
          if (j%12===0) sparkle(p.x+Math.sin(j*6.2)*23,p.y,4,white)
        }
      }
      path(strokes,'#258dc05e',6)
      path(strokes,'#fffffff5',4)
      start=-1
    }
  }
}
function guide({points,stop,contact},team,t) {
  const p=points.flatMap(s=>[s.x,s.y])
  c.setLineDash([7,7])
  c.lineDashOffset=t*13
  path(p,'#143453bb',4.2)
  path(p,white,2)
  c.setLineDash([])
  if (stop.out) return
  circle(stop.x,stop.y,R+3,'#ffffff80',navy,1.5)
  circle(stop.x,stop.y,R,null,teamColors[team],2.5)
  path([stop.x-6,stop.y,stop.x+6,stop.y],navy,1.5)
  path([stop.x,stop.y-6,stop.x,stop.y+6],navy,1.5)
  if (contact) {
    const dir=Math.atan2(contact.y-stop.y,contact.x-stop.x)
    local(contact.x,contact.y,1,dir,()=>{
      path([19,0,58,0],navy,4)
      path([19,0,58,0],gold,2.3)
      poly([66,0,54,-6,54,6],gold)
    })
  }
}
function showMeasurement({counting}, rocks) {
  c.save()
  c.setLineDash([3,4])
  for(const r of counting) {
    path([0,0,r.x,r.y],navy,3)
    path([0,0,r.x,r.y],gold,1.5)
  }
  c.restore()
  counting.forEach((r,i)=>{
    const angles=Array.from({length:12},(_,j)=>j*Math.PI/6-Math.PI/3)
    const positions=angles.map(a=>[r.x+29*Math.cos(a),r.y+29*Math.sin(a)])
    const [x,y]=positions.find(([x,y])=>rocks.every(s=>s===r||Math.hypot(s.x-x,s.y-y)>32))||positions[0]
    circle(x,y,11,navy,gold,1.8)
    label(i+1,x,y,13,gold,'center','900')
  })
}
export function drawPlay(g) {
  c.save()
  c.beginPath()
  c.rect(322,0,636,800)
  c.clip()
  c.translate(640,300-g.camera*1.28)
  c.scale(1.28,1.28)
  c.lineJoin=c.lineCap='round'
  trail(g.trail)
  if (g.prediction && g.phase!=='replay') guide(g.prediction,g.team,g.time)
  if (['aim','rest','end','thinking'].includes(g.phase)) {
    for (const r of g.measured.counting) {
      circle(r.x,r.y,18+Math.sin(g.time*3),null,white,2)
      circle(r.x,r.y,20+Math.sin(g.time*3),null,deep[r.team],1.3)
    }
  }
  if (g.phase==='end') showMeasurement(g.measured,g.rocks)
  for(const r of g.rocks) stone(r)
  for(const p of g.particles) sparkle(p.x,p.y,Math.max(.1,p.life*13),white)
  const s=g.shooter
  if (s && !s.out && !s.touched && ['flight','replay'].includes(g.phase) && Math.hypot(s.vx,s.vy)>22) {
    for(const side of [-1,1]) {
      const x=s.x+side*58,y=s.y-24
      if(Math.abs(x)>227 || g.rocks.some(r=>r!==s && !r.out && Math.hypot(x-r.x,y-r.y)<49))continue
      player(x,y,side,s.team,g.time,g.brushing)
    }
    if (g.brushing) {
      glow(s.x,s.y-34,30,'#31fafa8e')
      for(let j=0;j<14;j++){
        const a=g.time*5+j*1.2
        sparkle(s.x+Math.cos(a)*24,s.y-34+Math.sin(a*2)*11,2+Math.cos(a)*1.5,white)
      }
    }
  }
  c.restore()
}

