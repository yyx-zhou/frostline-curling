import {HOUSE, HOG, R, distance} from './physics.js'

export const STONES = 5
export const ENDS = 4
export const names = ['Foxes', 'Owls']

export function measureHouse(rocks) {
  const inPlay = rocks.filter(r => !r.out && distance(r) <= HOUSE + R)
    .sort((a,b) => distance(a) - distance(b))
  if (!inPlay.length) return {team:null, points:0, counting:[]}
  const team = inPlay[0].team
  const opponent = inPlay.find(r => r.team !== team)
  const limit = opponent ? distance(opponent) - .01 : Infinity
  const counting = inPlay.filter(r => r.team === team && distance(r) < limit)
  return {team:counting.length ? team : null, points:counting.length, counting}
}

export function settleShot(rocks, before, shotNumber) {
  const stone = rocks.at(-1)
  // Three-rock free guard rule. A violation restores every original position.
  const violation = shotNumber < 3 && before.some((r,i) =>
    r.team !== stone.team && r.y > 0 && distance(r) > HOUSE + R && rocks[i].out)
  if (violation) return {rocks:before, result:'Guard restored'}
  const hogged = !stone.touched && stone.y + R >= HOG
  if (hogged) stone.out = true
  const removed = rocks.slice(0,-1).filter(r => r.out && r.team !== stone.team).length
  let result = 'Draw'
  if (removed >= 2) result = 'Double takeout'
  else if (removed) result = 'Takeout'
  else if (hogged) result = 'Short of hog'
  else if (stone.out) result = 'Out of play'
  else if (distance(stone) <= R) result = 'On the button'
  else if (stone.touched) result = 'Hit & roll'
  else if (distance(stone) > HOUSE + R) result = 'Guard'
  return {rocks:rocks.filter(r => !r.out), result}
}

export function finishEnd(match) {
  const score = measureHouse(match.rocks)
  const {team, points} = score
  const nextHammer = points ? 1 - team : match.hammer
  if (points) match.totals[team] += points
  match.ends.push({team, points, hammer:match.hammer})
  const final = match.ends.length >= ENDS && match.totals[0] !== match.totals[1]
  return {score, nextHammer, final}
}
