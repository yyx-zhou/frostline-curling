import {delivery, predictPath, stepSheet, aimAt, DT, HACK, clamp} from './physics.js'
import {STONES, finishEnd, settleShot, measureHouse, names} from './rules.js'
import {planOpponent} from './skip.js'
import {render, canvas, pointer, buttons} from './display.js'
import {audio} from './sound.js'

let game, modal = '', held = false, fast = false, dragging = ''

function newMatch(mode = 'solo') {
  game = {mode, totals:[0,0], ends:[], hammer:1, time:0, camera:0, particles:[], replay:null}
  startEnd()
}
function startEnd() {
  Object.assign(game, {rocks:[], shot:0, result:'', resolution:null, replay:null})
  startTurn()
}
function startTurn() {
  const g = game
  g.team = (1 - g.hammer + g.shot) % 2
  g.cpu = g.mode === 'solo' && g.team === 1
  g.phase = g.cpu ? 'thinking' : 'aim'
  g.clock = 0
  g.plan = {weight:60, turn:1, line:aimAt(0,0,60,1)}
  g.camera = 0
  g.trail = []
  g.energy = 1.85
  g.brushing = false
  g.measured = measureHouse(g.rocks)
  g.sweepGain = 0
  g.shooter = null
  held = false
  dragging = ''
}
function launch() {
  const g = game
  g.before = g.rocks.map(s => ({...s}))
  g.shooter = delivery(g.team, g.plan)
  g.rocks.push(g.shooter)
  g.phase = 'flight'
  g.clock = 0
  g.camera = HACK - 255
  g.film = []
  g.tick = 0
  g.impact = false
  held = false
  audio.throwStone()
}
function land() {
  const g = game
  g.brushing = false
  g.phase = 'rest'
  g.clock = 0
  const outcome = settleShot(g.rocks,g.before,g.shot)
  g.rocks = outcome.rocks
  g.result = outcome.result

  g.measured = measureHouse(g.rocks)
  g.replay = {frames:g.film, trail:g.trail, player:g.team, shot:g.shot, plan:g.plan}
}
function advance() {
  game.shot++
  if (game.shot < STONES * 2) return startTurn()
  game.resolution = finishEnd(game)
  game.phase = 'end'
  audio.chime()
}
function replay() {
  if (!game.replay || !['aim','end','thinking','rest'].includes(game.phase)) return
  game.resume = {phase:game.phase,clock:game.clock}
  game.phase = 'replay'
  game.clock = 0
}
function leaveReplay() {
  Object.assign(game, game.resume)
}
function updateFlight(g) {
  const s = g.shooter
  const v = Math.hypot(s.vx,s.vy)
  if (g.tick % 4 === 0) g.film.push({
    rocks:g.rocks.map(r => ({...r})), camera:g.camera, brushing:g.brushing,
    length:g.trail.length, energy:g.energy, gain:g.sweepGain
  })
  g.tick++
  const wants = g.cpu ? g.plan.weight < 61 && g.clock > 1.35 && g.clock < 1.43 : held
  g.brushing = wants && !s.touched && !s.out && g.energy > 0 && v > 4
  if (g.brushing) {
    g.energy = Math.max(0, g.energy - DT)
    g.sweepGain += v * DT * .42
  }
  if (!s.out && !s.touched) {
    g.trail.push({x:s.x,y:s.y,brushed:g.brushing})
  }
  const moving = stepSheet(g.rocks,g.brushing,(a,b,speed)=>{
    if (speed < 8) return
    audio.impact(speed)
    g.impact = true
    for (let i=0;i<17;i++) {
      const t = Math.random()*Math.PI*2, power = 50+Math.random()*115
      g.particles.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,vx:Math.cos(t)*power,vy:Math.sin(t)*power,life:.34})
    }
  })
  if (g.impact || s.y < 210) g.measured = measureHouse(g.rocks)
  if (!g.impact && !s.out) g.camera = Math.max(0,s.y - 255)
  else g.camera = Math.max(0,g.camera - DT*580)
  if ((!moving && g.camera === 0) || g.clock > 15) land()
}
function update(g) {
  g.time += DT
  g.clock += DT
  for (const p of g.particles) { p.life -= DT; p.x += p.vx*DT; p.y += p.vy*DT }
  g.particles = g.particles.filter(p=>p.life>0)
  if (g.phase === 'thinking') {
    if (g.clock >= .38 && g.clock-DT < .38) g.plan = planOpponent(g)
    if (g.clock > 1.18) launch()
  } else if (g.phase === 'flight') updateFlight(g)
  else if (g.phase === 'rest' && g.clock > 1.28) advance()
  else if (g.phase === 'replay' && g.clock * 24 >= g.replay.frames.length) leaveReplay()
}
function frameState() {
  const g = game
  if (g.phase === 'replay') {
    const frame = g.replay.frames[Math.floor(g.clock * 24)]
    return {...g,...frame,plan:g.replay.plan,shot:g.replay.shot,team:g.replay.player,trail:g.replay.trail.slice(0,frame.length),
      shooter:frame.rocks.at(-1),measured:measureHouse(frame.rocks)}
  }
  if (g.phase === 'aim' || g.phase === 'thinking') {
    g.prediction = predictPath(delivery(g.team,g.plan),g.rocks)
  } else if (g.phase === 'flight' && !g.shooter.touched && !g.shooter.out) {
    g.prediction = predictPath(g.shooter,g.rocks.slice(0,-1),g.brushing ? g.energy : 0)
  } else g.prediction = null
  return g
}

function changeWeight(value) {
  game.plan.weight = clamp(Math.round(value * 10)/10,22,100)
}
function handleAction(id) {
  const g = game
  if (id === 'sound') audio.toggle()
  else if (id === 'help' || id === 'menu') modal = modal === id ? '' : id
  else if (id === 'close') modal = ''
  else if (id === 'solo' || id === 'local') {newMatch(id);modal=''}
  else if (modal) return
  else if (id === 'replay') replay()
  else if (id === 'go') {
    if (g.phase === 'aim') launch()
    else if (g.phase === 'flight' && !g.cpu) held = true
    else if (g.phase === 'replay') leaveReplay()
    else if (g.phase === 'rest') advance()
    else if (g.phase === 'end') {
      if (g.resolution.final) newMatch(g.mode)
      else {g.hammer = g.resolution.nextHammer; startEnd()}
    } else fast = true
  } else if (g.phase === 'aim') {
    if (id === 'guard' || id === 'draw' || id === 'hit') {
      changeWeight({guard:40,draw:60,hit:84}[id])
      g.plan.line = aimAt(0,id === 'guard'?260:0,g.plan.weight,g.plan.turn)
    } else if (id === 'left' || id === 'right') {
      const sign = id === 'left' ? -1 : 1
      if (g.plan.turn !== sign) g.plan.line *= -1
      g.plan.turn = sign
    } else if (id === 'minus' || id === 'plus') {
      g.plan.turn = clamp(Math.round((g.plan.turn + (id === 'plus' ? .25 : -.25))*4)/4,-1.5,1.5)
    }
  }
}
function adjust(id) {
  if (game.phase !== 'aim' || modal) return
  if (id === 'weight') changeWeight(22 + (pointer.x-1037)*78/196)
  if (id === 'ice') {
    const x = (pointer.x-640)/1.28, y = (pointer.y-300)/1.28
    game.plan.line = aimAt(x,y,game.plan.weight,game.plan.turn)
  }
}
function locate(e) {
  const rect = canvas.getBoundingClientRect()
  pointer.x = (e.clientX-rect.left)*1280/rect.width
  pointer.y = (e.clientY-rect.top)*800/rect.height
  const target = buttons.findLast(b=>pointer.x>=b.x && pointer.x<b.x+b.w &&
    pointer.y>=b.y && pointer.y<b.y+b.h)
  pointer.id = target?.id || (!modal && game.phase==='aim' && Math.abs(pointer.x-640)<318?'ice':'')
  canvas.style.cursor = pointer.id==='ice'?'crosshair':pointer.id?'pointer':'default'
}
canvas.onpointerdown = e => {
  if (e.button !== 0) return
  audio.unlock()
  canvas.setPointerCapture(e.pointerId)
  locate(e)
  dragging = pointer.id
  if (dragging === 'weight' || dragging === 'ice') adjust(dragging)
  else if (!dragging && !modal && game.phase==='flight' && !game.cpu) held=true
  else handleAction(dragging)
}
canvas.onpointermove = e => {locate(e); if (dragging) adjust(dragging)}
canvas.onpointerup = canvas.onpointercancel = () => {held=false;fast=false;dragging=''}
canvas.onwheel = e => {
  e.preventDefault()
  if (!modal && game.phase==='aim') changeWeight(game.plan.weight-Math.sign(e.deltaY))
}
window.onkeydown = e => {
  const k = e.code
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (k === 'Space' || k.startsWith('Arrow')) e.preventDefault()
  audio.unlock()
  if (e.repeat && !k.startsWith('Arrow')) return
  if (k === 'Escape') {
    if (game.phase === 'replay' && !modal) leaveReplay()
    else modal = modal ? '' : 'menu'
    return
  }
  if (modal) {if (k==='Space' || k==='Enter' || k==='KeyH') modal='';return}
  const action = {Space:'go',Enter:'go',KeyH:'help',KeyM:'sound',KeyR:'replay',
    Digit1:'guard',Digit2:'draw',Digit3:'hit',KeyQ:'left',KeyE:'right',
    BracketLeft:'minus',BracketRight:'plus'}[k]
  if (action) handleAction(action)
  else if (k==='KeyF') fast=true
  else if (game.phase==='aim') {
    const delta = e.shiftKey ? .2 : 1
    if (k==='ArrowRight' || k==='ArrowLeft') {
      game.plan.line=clamp(game.plan.line+(k==='ArrowLeft'?-1:1)*delta*3,-345,345)
    }
    if (k==='ArrowUp' || k==='ArrowDown') changeWeight(game.plan.weight+(k==='ArrowUp'?1:-1)*delta)
  }
}
window.onkeyup = e => {
  if (['Space','Enter'].includes(e.code)) held=false
  if (['Space','Enter','KeyF'].includes(e.code)) fast=false
}
window.onblur = () => {
  held=false;fast=false;dragging=''
  if (!modal && game.phase==='flight') modal='menu'
}
newMatch()
let last=performance.now(), debt=0
function play(time) {
  const elapsed = Math.min(.1,(time-last)/1000)
  last=time
  if (!modal) {
    debt += elapsed*(fast?4:game.cpu?1.68:1)
    while (debt>=DT) {update(game);debt-=DT}
  }
  const g=frameState()
  audio.track(g,modal)
  const status = modal || g.phase
  const desc = [status,'end '+(g.ends.length+(g.phase==='end'?0:1)),names[g.team],
    'delivery '+(Math.min(10,g.shot+1)), 'score '+g.totals.join(' to '),
    names[g.hammer]+' hammer',g.brushing?'sweeping':'','H for help'].filter(Boolean).join(', ')
  if (canvas.ariaLabel!==desc) canvas.ariaLabel=desc
  render(g,modal,audio.muted)
  requestAnimationFrame(play)
}
requestAnimationFrame(play)


