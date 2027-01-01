// Sheet coordinates in centimetres. Play runs north, towards y = 0.
export const R = 15, HOUSE = 183, EDGE = 248, HOG = 540, HACK = 1310
export const DT = 1 / 120
export const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
export const distance = s => Math.hypot(s.x, s.y)
const drag = 96

// Weight is calibrated in travel distance. A centre draw is 60, a firm hit 90.
export function range(weight) {
  const d = weight - 60
  return HACK + 10.7 + d * (d > 0 ? 14 + d * .58 : 13)
}

export function delivery(team, {line, weight, turn}) {
  const heading = Math.atan(line / HACK)
  const speed = Math.sqrt(2 * drag * range(weight))
  return {
    team, x: 0, y: HACK, vx: speed * Math.sin(heading),
    vy: -speed * Math.cos(heading), angle: -.7, spin: turn,
    touched: false, out: false
  }
}

export function slideAndCurl(s, brushed) {
  const speed = Math.hypot(s.vx, s.vy)
  if (!speed || s.out) return
  // The running band bites hardest as the rock slows. Brushing warms
  // the pebble ahead, preserving speed and suppressing the late break.
  const decel = drag * (brushed ? .58 : 1)
  const step = Math.min(DT, speed / decel)
  const arc = s.spin * (.013 + .265 / (1 + (speed / 190) ** 2)) * step * (brushed ? .14 : 1)
  const scale = Math.max(0, speed - decel * step - 1e-10) / speed
  const cos = Math.cos(arc), sin = Math.sin(arc)
  const vx = (s.vx * cos - s.vy * sin) * scale
  const vy = (s.vx * sin + s.vy * cos) * scale
  s.x += (vx + s.vx) * step / 2
  s.y += (vy + s.vy) * step / 2
  s.angle += step * s.spin * Math.min(2.5, speed / 78)
  s.vx = vx
  s.vy = vy
  if (Math.abs(s.x) + R >= EDGE || s.y < -HOUSE - R || s.y > HACK + R) {
    s.out = true
    s.vx = s.vy = 0
  }
}

function graniteImpact(a, b, hit) {
  const dx = b.x - a.x, dy = b.y - a.y
  if (Math.abs(dx) >= 2 * R || Math.abs(dy) >= 2 * R) return
  const gap = Math.hypot(dx, dy)
  if (gap >= 2 * R || !gap) return
  const nx = dx / gap, ny = dy / gap
  const overlap = (2 * R - gap) / 2
  a.x -= nx * overlap
  a.y -= ny * overlap
  b.x += nx * overlap
  b.y += ny * overlap
  const approach = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
  if (approach <= 0) return
  const impulse = .963 * approach
  a.vx -= impulse * nx
  a.vy -= impulse * ny
  b.vx += impulse * nx
  b.vy += impulse * ny
  a.spin *= .66
  b.spin *= .66
  a.touched = b.touched = true
  hit?.(a, b, approach)
}

export function stepSheet(rocks, sweep = false, hit) {
  const shooter = rocks.at(-1)
  for (const rock of rocks) slideAndCurl(rock, sweep && rock === shooter && !rock.touched)
  for (let i = 0; i < rocks.length; i++) {
    if (rocks[i].out) continue
    for (let j = 0; j < i; j++) {
      if (!rocks[j].out) graniteImpact(rocks[j], rocks[i], hit)
    }
  }
  return rocks.some(s => !s.out && (s.vx !== 0 || s.vy !== 0))
}

export function predictPath(rock, rocks = [], sweepSeconds = 0) {
  const s = {...rock}, points = [{...s}]
  let contact
  for (let n = 0; n < 1450 && !s.out; n++) {
    slideAndCurl(s, n * DT < sweepSeconds)
    if (n % 6 === 0) points.push({x:s.x, y:s.y})
    contact = rocks.find(r => !r.out && Math.hypot(r.x - s.x, r.y - s.y) < 2 * R)
    if (contact || (!s.vx && !s.vy)) break
  }
  points.push(s)
  return {points, stop:s, contact}
}

// Invert the curved trajectory at a target depth for a broom / mouse call.
export function aimAt(x, y, weight, turn) {
  const path = predictPath(delivery(0, {line:0, weight, turn})).points
  const side = path.find(p => p.y <= y) || path.at(-1)
  return clamp((x - side.x) * HACK / Math.max(600, HACK - side.y), -345, 345)
}

