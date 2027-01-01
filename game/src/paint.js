export const canvas = document.querySelector('canvas')
export const c = canvas.getContext('2d',{alpha:false})
export const white='#f5fbff', mist='#a0bdd5', navy='#0a1a34', mint='#55f2dc', gold='#ffcb4a'
export const teamColors=['#ff504d','#ffca27']
export const deep=['#ae1838','#c16a05']
export const tau = Math.PI*2
export function box(x,y,w,h,r,fill,stroke,width=1) {
  c.beginPath()
  c.roundRect(x,y,w,h,r)
  if (fill) {c.fillStyle=fill;c.fill()}
  if (stroke) {c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
export function oval(x,y,rx,ry,color,outline,width=1) {
  c.beginPath()
  c.ellipse(x,y,rx,ry,0,0,tau)
  if(color){c.fillStyle=color;c.fill()}
  if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke()}
}
export function circle(x,y,r,color,outline,width=1) {oval(x,y,r,r,color,outline,width)}
export function path(points,color,width=1,closed=false) {
  c.beginPath()
  for (let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1])
  if (closed) {c.closePath();c.fillStyle=color;c.fill()}
  else {c.lineWidth=width;c.strokeStyle=color;c.stroke()}
}
export const poly=(points,color)=>path(points,color,0,true)
export function gradient(x,y,a,b,...colors) {
  const paint=c.createLinearGradient(x,y,a,b)
  colors.forEach((v,i)=>paint.addColorStop(i/(colors.length-1),v))
  return paint
}
export function glow(x,y,r,color) {
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color)
  g.addColorStop(1,color.slice(0,7)+'00')
  circle(x,y,r,g)
}
export function label(str,x,y,size,color=white,align='left',font='bold',spacing=0,max=1200) {
  c.font = font==='display' ? 'italic '+size+'px Impact, "Arial Black", sans-serif' :
    font==='tall' ? size+'px Impact, "Arial Narrow", sans-serif' :
    font+' '+size+'px "Segoe UI", Arial, sans-serif'
  c.textAlign=align
  c.textBaseline='middle'
  c.letterSpacing=spacing+'px'
  c.fillStyle=color
  c.fillText(str,x,y,max)
  c.letterSpacing='0px'
}
export function local(x,y,scale,angle,draw) {
  c.save()
  c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
  draw()
  c.restore()
}
export function randomSource(seed) {
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
export function sparkle(x,y,r,col) {
  poly([x,y-r,x+r*.2,y-r*.2,x+r*.72,y,x+r*.2,y+r*.2,x,y+r,x-r*.2,y+r*.2,x-r*.72,y,x-r*.2,y-r*.2],col)
}
