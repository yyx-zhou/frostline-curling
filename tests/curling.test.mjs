import test from 'node:test'
import assert from 'node:assert/strict'
import {delivery, aimAt, stepSheet, predictPath, distance, HOUSE, R, DT} from '../game/src/physics.js'
import {measureHouse, settleShot, finishEnd} from '../game/src/rules.js'
import {planOpponent} from '../game/src/skip.js'

const resting=(team,x,y)=>({...delivery(team,{line:0,weight:60,turn:0}),x,y,vx:0,vy:0})
function simulate(rocks,seconds=0){
  for(let t=0;t<1800;t++) if(!stepSheet(rocks,t*DT<seconds)) return rocks.at(-1)
  throw Error('Rocks did not settle')
}

test('Both handles reach the button and sweeping changes the line and carry',()=>{
  for (const turn of [-1,1]){
    const plan={line:aimAt(0,0,60,turn),weight:60,turn}
    const rock=delivery(0,plan)
    const plain=simulate([{...rock}])
    assert.ok(distance(plain)<.2)
    const brushed=simulate([{...rock}],.7)
    assert.ok(brushed.y < plain.y-100)
    assert.ok(brushed.x*turn < -20)
    assert.deepEqual(predictPath(rock,[],.7).stop,brushed)
  }
})
test('Takeout transfers momentum and promotes the shooter',()=>{
  const board=[resting(1,0,0),delivery(0,{weight:84,line:0,turn:0})]
  const before=[{...board[0]}]
  simulate(board)
  const outcome=settleShot(board,before,5)
  assert.equal(outcome.result,'Takeout')
  assert.equal(measureHouse(outcome.rocks).team,0)
})
test('An early peel restores the free guard and all displaced rocks',()=>{
  const board=[resting(1,0,249),resting(0,50,0)]
  const moved=[{...board[0],out:true},resting(0,90,5),resting(0,0,240)]
  assert.deepEqual(settleShot(moved,board,2).rocks,board)
  assert.equal(settleShot(moved,board,3).rocks.length,2)
})
test('House counts biters, excludes opposing ties and scores only closer stones',()=>{
  const stone=(team,d)=>resting(team,d,0)
  assert.equal(measureHouse([stone(1,HOUSE+R)]).points,1)
  assert.equal(measureHouse([stone(1,HOUSE+R+.001)]).points,0)
  assert.equal(measureHouse([stone(1,30),stone(0,-30)]).points,0)
  assert.equal(measureHouse([stone(1,3),stone(1,38),stone(0,-50),stone(1,72)]).points,2)
})
test('Blank retains hammer, scoring passes it, a tie extends play',()=>{
  const match={hammer:1,ends:[{},{},{}],rocks:[],totals:[2,2]}
  const blank=finishEnd(match)
  assert.equal(blank.nextHammer,1)
  assert.equal(blank.final,false)
  match.rocks=[resting(1,30,5)]
  const extra=finishEnd(match)
  assert.equal(extra.nextHammer,0)
  assert.equal(extra.final,true)
  assert.deepEqual(match.totals,[2,3])
})
test('Skip takes a playable final shot and leaves the original position untouched',()=>{
  const state={team:1,hammer:1,shot:9,rocks:[resting(0,0,0),resting(0,-109,99)]}
  const copy=structuredClone(state)
  const shot=planOpponent(state)
  assert.deepEqual(state,copy)
  const rock=simulate([...state.rocks,delivery(1,shot)])
  assert.ok(Number.isFinite(rock.x) && Number.isFinite(rock.y))
})
