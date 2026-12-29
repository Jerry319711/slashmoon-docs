'use strict'
;(()=>{
const bar=$('#director'),hold=$('#hold')
const go=$('#tour'), readout=$('#director b'), meter=$('#director i')
const reel=$('.moli-reel'),video=$('#screenplay')
const filmLength=Number(reel.dataset.duration),total=filmLength+32
const times=[0,3,7,...[7,9.5,12,14.5,17,19.5,22,24,25.6,27.2,29,32].map(n=>n+filmLength)]
const clock=s=>[Math.floor(s/60),Math.floor(s%60)].map(n=>String(n).padStart(2,'0')).join(':')
let restoreHardware=null
let part=-1,elapsed=0,shown=false,paused=false,previous=0,frame=0,movement=null,wasReduced=false
const city=all('.use-cases button')
const examples=[{os:'win',cpu:'i3-8100',ram:8,gpu:'None',vram:0},{os:'mac',cpu:'Apple M4',ram:24},{os:'win',cpu:'Ryzen 9 9950X',ram:64,gpu:'RTX 5080',vram:16}]
function center(node,position=.54){
 const bounds=node.getBoundingClientRect()
 return Math.round(clamp(bounds.top+scrollY+bounds.height/2-innerHeight*position,0,root.scrollHeight-innerHeight))
}
function enter(i){
 part=i
 const narrow=innerWidth<761
 let dest=0
 if(i===1)dest=center($(narrow?'.why':'.own'),.5)
 if(i===2){
   dest=center(reel,.51)
   if(video.paused&&!video.ended)video.play().catch(()=>{})
 }
 if(i>=3&&i<=5)dest=center(steps[i-3],narrow?.645:.54)
 if(i>=6&&i<=9){city[i-6].click();dest=center($('.showcase'),.5)}
 if(i>=10&&i<=12){
  restoreHardware??=window.keepHardware()
  window.demoHardware(examples[i-10])
  dest=center($(narrow?'.answer':'.estimate'),.5)
 }
 if(i===13)dest=center($('.finish'),.45)
 if(i!==2)video.pause()
 movement={from:scrollY,to:dest,start:elapsed,duration:i===0?.85:i===13?1.3:1.02}
}
function mark(){
 const played=Math.floor(Math.min(total,elapsed))
 if(readout.dataset.sec!==String(played)){
  readout.dataset.sec=played
  readout.textContent=clock(played)+' / '+clock(total)
 }
 meter.style.transform='scaleX('+clamp(elapsed/total)+')'
}
function tick(now){
 if(!shown||paused)return
 const dt=Math.min(.12,Math.max(0,(now-previous)/1000))
 previous=now; elapsed+=dt
 if(elapsed>=total){finish();return}
 const desired=times.findLastIndex(n=>n<=elapsed)
 if(desired!==part)enter(desired)
 if(movement){
  const p=clamp((elapsed-movement.start)/movement.duration)
  scrollTo({top:movement.from+(movement.to-movement.from)*(1-Math.cos(p*Math.PI))*.5,behavior:'instant'})
  if(p>=1)movement=null
 }
 if(part===2&&Math.abs(video.currentTime-(elapsed-7))>.45&&video.readyState>1)video.currentTime=elapsed-7
 mark()
 frame=requestAnimationFrame(tick)
}
function pause(flag){
 paused=flag;window.tourHolding=paused;request()
 bar.classList.toggle('held',paused)
 hold.setAttribute('aria-label',paused?hold.dataset.go:hold.dataset.stop)
 root.classList.toggle('holding',paused)
 if(paused){
  cancelAnimationFrame(frame)
  if(part===2)video.pause()
 }else{
  if(part===2)video.play().catch(()=>{})
  previous=performance.now()
  request()
  cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)
 }
}
function run(){
 if(shown)return
 wasReduced=reduced
 if(reduced){reduced=false;root.classList.remove('reduced');root.classList.add('opt-in')}
 shown=true;bar.hidden=false;part=-1;elapsed=0
 root.classList.add('touring')
 video.pause();video.currentTime=0;video.preload='auto'
 video.load()
 hold.focus({preventScroll:true});pause(false)
}
function finish(){
 if(!shown)return
 restoreHardware?.();restoreHardware=null
 cancelAnimationFrame(frame);shown=false;window.tourHolding=false
 root.classList.remove('touring','holding')
 if(part===2)video.pause()
 bar.hidden=true
 if(wasReduced)updateMotion()
 request()
}
on(go,'click',run)
on(hold,'click',()=>pause(!paused))
on($('#next'),'click',()=>{
 const next=times[part+1]
 if(next>=total)return finish()
 elapsed=next
 enter(part+1)
 pause(false)
})
on($('#leave'),'click',finish)
function interrupt(e){
 if(!shown||bar.contains(e.target))return
 finish()
}
on(window,'wheel',interrupt)
on(window,'pointerdown',interrupt)
on(window,'keydown',e=>{if(['Escape','ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key))finish()})
on(document,'visibilitychange',()=>{if(document.hidden&&shown)pause(true)})
if(new URLSearchParams(location.search).get('tour')==='1')on(window,'load',run)
})()
