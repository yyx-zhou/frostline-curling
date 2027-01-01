import {c,box,circle,poly,oval,path,local,gradient,glow,label,sparkle,randomSource,white,navy,mint,gold} from './paint.js'
import {HOG} from './physics.js'

function fir(x,y,h,tone,snow) {
  local(x,y,h/100,0,()=>{
    box(-2,-26,4,29,0,tone)
    for(let i=4;i>=0;i--){
      const w=11+i*4, t=-99+i*16
      poly([0,t,-w,t+33,-w*.52,t+30,-w*1.12,t+40,0,t+33,w,t+39,w*.6,t+29,w,t+31],tone)
      poly([0,t,-w*.95,t+29,-w*.45,t+24,-w*.53,t+30,0,t+22,w*.7,t+29],snow)
    }
  })
}
function mountains(x,rng) {
  glow(x+155,112,175,'#ffb38895')
  circle(x+160,91,43,'#fff1bc')
  for(let j=0;j<6;j++) {
    const X=x+j*72-16, y=40+rng()*60
    poly([X-125,199,X-37,y+38,X-22,y+31,X,y,X+45,y+43,X+65,y+52,X+148,199],'#395d8d')
    poly([X-105,169,X,y,X+13,y+50,X-1,y+43,X-10,y+70,X-31,y+58],'#98d6ed')
    poly([X-51,y+62,X,y,X+46,y+46,X+16,y+31,X+6,y+34,X,y+18,X-22,y+49,X-22,y+39],'#fff1db')
  }
  for(let i=0;i<68;i++) fir(x+rng()*330,240,56+rng()*100,'#173761','#37628d')
}
function cabin(x,y,k) {
  local(x,y,k,0,()=>{
    glow(0,0,130,'#ff8d3444')
    box(-47,-36,94,54,0,'#432839')
    for(let j=0;j<8;j++)box(-48,-34+j*7,96,2,0,'#764447')
    box(-27,-63,11,23,0,'#5a3941')
    poly([-62,-30,-38,-64,27,-64,60,-30],'#8eb6da')
    poly([-62,-33,-40,-69,25,-69,3,-33],'#d7f5ff')
    poly([5,-30,26,-60,55,-30],'#613c43')
    for(let i=-1;i<=1;i++){
      const a=i*31
      glow(a,-7,29,'#ff9235aa')
      box(a-8,-19,16,21,1,'#ffca64','#462332',2)
      path([a,-19,a,2],'#aa4f27',2)
      path([a-7,-9,a+7,-9],'#aa4f27',2)
    }
    poly([-78,23,-61,12,-23,8,44,15,59,10,83,21,8,33],'#9bc8eb')
  })
}
function twilight() {
  const rng=randomSource(25)
  box(0,0,1280,800,0,gradient(0,0,0,800,'#164276','#685282','#172955','#142d50','#406695'))
  for(const x of [0,960]) {
    for(let i=0;i<140;i++){
      const a=i*2.6+x, b=29+28*Math.sin(i*.059)
      box(a,0,3,b+82,0,gradient(a,0,a,b+82,'#13edbf11','#38edcf6c','#65bfff00'))
    }
    for(let i=0;i<82;i++)circle(x+rng()*314,rng()*132,rng()*1.4,'#e7fcff')
    mountains(x,rng)
    for(let i=0;i<100;i++){
      const y=rng()*555+280
      fir(x+rng()*325,y,76+rng()*137,'#102748','#376096')
    }
    cabin(x+135,698,1.6)
    for(let i=0;i<12;i++) fir(x+rng()*320,850,110+rng()*115,'#0a213e','#376491')
  }
}
function boards() {
  for(const x of [297,958]) {
    box(x-1,0,26,800,0,'#08162e')
    box(x+2,0,19,800,0,gradient(x,0,x+20,0,'#804550','#e29360','#955048'))
    for(let i=0;i<9;i++) {
      const y=100*i
      box(x+2,y-5,19,10,2,'#162b40')
      box(x+3,y-5,17,3,1,'#91b6cb')
      circle(x+11,y,2,'#a5d1cd')
      for(let j=0;j<3;j++) {
        const a=x+11,b=y+j*30+19
        glow(a,b,18,'#ffbd49aa')
        circle(a,b,3.5,'#fff5ba')
      }
    }
    box(x===297?x:x+19,0,5,800,1,'#b0dded')
  }
}
function house() {
  const blue=gradient(-165,-152,148,205,'#1b84bc','#1359ac','#124492')
  const red=gradient(-90,-70,73,88,'#ff6351','#e93543','#c62042')
  circle(0,0,188,null,'#6297bb77',1)
  circle(0,0,183,blue,'#134587',1.2)
  circle(0,0,178,null,'#85cfff80',1)
  circle(0,0,122,'#ecfafc','#f6ffff',2)
  circle(0,0,75,red,'#c83148',1)
  circle(0,0,70,null,'#ffafa880',1)
  circle(0,0,28,'#fbfbf1')
  for(let i=0;i<72;i++) local(0,0,1,i*Math.PI/36,()=>{
    box(-.7,-175,1.4,i%3?3:7,0,'#dbfbff99')
  })
  for(let i=0;i<4;i++)local(0,0,1,i*Math.PI/2,()=>{
    poly([-5,0,0,-21,5,0],'#28599a')
    poly([0,0,0,-21,5,0],'#4e9fc6')
  })
  circle(0,0,4,'#ffffff')
}
function sheet() {
  box(-248,-250,496,1900,0,gradient(-248,0,248,0,'#96c9df','#d4f0fa','#ebfaff','#c9ebf9','#96c8e2'))
  for(const side of [-1,1]){
    box(side*233,-240,1,1880,0,'#3f7d9a4a')
    for(let y=-160;y<1500;y+=40)box(side*239-4,y,8,1,0,'#5289a380')
  }
  box(-248,-184,496,2,0,'#517ea788')
  box(-248,HOG-3,496,6,0,'#d94a59')
  box(-248,HOG-9,496,1,0,'#d94a59')
  for(const side of [-1,1]) {
    label('HOG LINE',side*190,HOG+15,10,'#c3434e','center','900',1.5)
    box(side*23-7,1326,14,40,4,'#28425c')
    box(side*23-6,1328,12,7,2,'#789aaa')
  }
  house()
  box(-.65,-245,1.3,1600,0,'#1435596b')
  box(-248,-.65,496,1.3,0,'#1435596b')
  for(let side of [-1,1]){
    local(213*side,0,1,side*Math.PI/2,()=>{
      label('FROSTLINE',0,0,16,'#4383a596','center','display',3)
    })
    poly([side*18,275,side*31,296,side*44,275],'#558baf60')
  }
  for(const y of [772,1070]) {
    for(let side of [-1,1])for(let i=0;i<4;i++)
      poly([side*(140+i*21),y,side*(150+i*21),y-19,side*(160+i*21),y-19,side*(150+i*21),y],'#22668930')
  }
  label('FROSTLINE',0,939,67,'#24588438','center','display',4)
  label('C U R L I N G',0,993,22,'#2458844a','center','900',4)
}
function pebble() {
  const rng=randomSource(906)
  for(let i=0;i<48000;i++){
    const x=rng()*496-248,y=rng()*1870-250
    circle(x,y,.16+rng()*.67,i%3?'#ffffff42':'#1856921b')
    if(i%25===0)path([x,y,x+rng()*64-32,y+20+rng()*86],i%2?'#ffffff40':'#17528310',.45)
  }
  for(let i=0;i<280;i++){
    const x=rng()*496-248,y=rng()*1820-250
    path([x,y,x+rng()*90-45,y+rng()*44],'#ffffff55',.55)
  }
}
function cache(w,h,paint) {
  const saved=document.createElement('canvas')
  saved.width=w;saved.height=h
  // Use the main context's drawing helpers once, then retain the layer.
  canvasResize(w,h)
  paint()
  saved.getContext('2d').drawImage(c.canvas,0,0)
  canvasResize(1280,800)
  return saved
}
function canvasResize(w,h){c.canvas.width=w;c.canvas.height=h}
const backdrop=cache(1280,800,()=>{twilight(); boards()})
const ice=cache(636,2380,()=>{c.translate(318,300);c.scale(1.28,1.28);sheet();pebble()})
export function drawRink(camera,t) {
  c.drawImage(backdrop,0,0)
  c.drawImage(ice,322,-camera*1.28)
  for(let i=0;i<160;i++) {
    const x=(i*389+18*Math.cos(t*.51+i))%1280
    if(x>322 && x<958)continue
    const y=(i*397+(i%3+1)*10*t)%800
    circle(x,y,(i%4+1)*.55,'#f5fcffae')
  }
}
