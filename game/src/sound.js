const music = new Audio('./frostline.mp3')
music.loop = true
music.volume = .24
let context, output, scrape, bristles
function noise(low, high) {
  const source=context.createBufferSource()
  const clip=context.createBuffer(1,context.sampleRate*2,context.sampleRate)
  const data=clip.getChannelData(0)
  for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1
  source.buffer=clip
  source.loop=true
  const filter=context.createBiquadFilter()
  filter.type='bandpass'
  filter.frequency.value=(high+low)/2
  filter.Q.value=filter.frequency.value/(high-low)
  const gain=context.createGain()
  gain.gain.value=0
  source.connect(filter).connect(gain).connect(output)
  source.start()
  return gain.gain
}
function ring(hz,length,volume,delay=0) {
  if(!context)return
  const osc=context.createOscillator(), gain=context.createGain()
  const start=context.currentTime+delay
  osc.frequency.value=hz
  gain.gain.setValueAtTime(volume,start)
  gain.gain.exponentialRampToValueAtTime(.0001,start+length)
  osc.connect(gain).connect(output)
  osc.start(start)
  osc.stop(start+length)
}
export const audio={
  muted:false,
  unlock(){
    if (!context) {
      context=new AudioContext()
      output=context.createGain()
      output.connect(context.destination)
      scrape=noise(180,1200)
      bristles=noise(1800,5900)
    }
    if(context.state==='suspended') context.resume()
    if(!this.muted && music.paused) music.play().catch(()=>{})
  },
  toggle(){
    this.muted=!this.muted
    output.gain.value=this.muted?0:1
    if(this.muted)music.pause()
    else this.unlock()
  },
  throwStone(){ring(145,.11,.12);ring(380,.065,.045)},
  impact(force){
    const v=Math.min(.31,force/950)
    for(const [f,t,k] of [[318,.13,1],[890,.085,.6],[1432,.045,.44],[2315,.062,.27]])ring(f,t,v*k)
  },
  chime(){ring(554,.55,.09);ring(830,.72,.07,.12)},
  track(g,paused){
    if(!context)return
    const s=g.shooter
    const active=!paused && s && (g.phase==='flight'||g.phase==='replay')
    scrape.setTargetAtTime(active?Math.hypot(s.vx,s.vy)*.00026:0,context.currentTime,.055)
    bristles.setTargetAtTime(active && g.brushing?.11+.09*Math.sin(g.time*36):0,context.currentTime,.018)
  }
}
