import {aimAt, delivery, distance, stepSheet, clamp, HOUSE, R} from './physics.js'
import {measureHouse, settleShot} from './rules.js'

function evaluatePosition(rocks, team, remaining, hammer) {
  const score = measureHouse(rocks)
  let value = score.points * (score.team === team ? 1 : -1) * (remaining ? 8 : 100)
  for (const rock of rocks) {
    const d = distance(rock)
    const us = rock.team === team
    if (d < HOUSE + R) {
      const covered = rocks.some(g => g.y > rock.y + 40 && Math.abs(rock.x - g.x) < R * 1.7)
      value += (us ? 1 : -1) * (4 - d / 62 + (covered && remaining ? 2 : 0))
    } else if (rock.y > HOUSE && us && remaining >= 4) {
      value += (hammer === team ? Math.abs(rock.x) > 46 : Math.abs(rock.x) < 46) ? 2 : .2
    }
  }
  return value
}

// Try actual in-turns, out-turns and nose / glancing hits on independent sheets.
export function planOpponent(match) {
  const {rocks, shot, team, hammer} = match
  const choices = []
  for (const turn of [-1, 1]) {
    for (const [x,y] of [[0,0],[40,28],[-42,28],[0,56],[78,-12],[-78,-12],[0,230]]) {
      const weight = 60 - y / (y < 0 ? 15 : 13)
      choices.push({line:aimAt(x,y,weight,turn), weight, turn})
    }
    for (const rock of rocks) {
      if (rock.team === team && rock.y < 90) continue
      for (const offset of [0, -13, 13]) {
        const weight = offset ? 76 : 84
        const line = aimAt(rock.x+offset,rock.y+30,weight,turn)
        choices.push({line,weight,turn})
      }
    }
  }
  let best, high = -Infinity
  for (const plan of choices) {
    const board = [...rocks.map(r => ({...r})), delivery(team,plan)]
    for (let i = 0; i < 1800; i++) if (!stepSheet(board)) break
    const outcome = settleShot(board,rocks,shot)
    const merit = evaluatePosition(outcome.rocks,team,9-shot,hammer) + Math.random() * 2
    if (merit > high) { high = merit; best = plan }
  }
  // Imperfect release, particularly on hard hits.
  best.line += (Math.random() - .5) * (best.weight > 70 ? 29 : 21)
  best.weight = clamp(best.weight + (Math.random() - .5) * 2.8, 22, 100)
  return best
}
