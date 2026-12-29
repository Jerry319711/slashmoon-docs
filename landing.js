'use strict'
const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 const phone=innerWidth<981
 if(!phone||!target.classList.contains('moli-reel')){
   const start=phone?{opacity:.76,transform:'translateY(10px)'}:{opacity:.05,transform:'translateY(34px)'}
   short(target,[start,{opacity:1,transform:'none'}],phone?330:850)
 }
 observer.unobserve(target)
}),{threshold:.09})
all('.heading,.moli-reel,.selector,.sources,.faq>div,.end h2').forEach(el=>observer.observe(el))
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(n,max))
const hero=$('.hero'),steps=all('#system .copy article')
const assembly=$('.assembly video'),sample=$('.portfolio video'),ribbon=$('.studio canvas')
const panels=all('[data-stage]'),scenes=all('.portfolio figure')
const usage=$('#usage'),fmt=new Intl.NumberFormat(root.lang)
function total(){
 $('#daily').textContent=fmt.format(+usage.value)
 $('#volume').textContent=fmt.format(usage.value*30)
 usage.style.setProperty('--usage',(usage.value-usage.min)/(usage.max-usage.min)*100+'%')
}
on(usage,'input',total);total()
let ticket,t=0,last=0,selected=-1,scene=0
function surface(c){
 const w=c.clientWidth,h=c.clientHeight,k=Math.min(2,devicePixelRatio||1)
 const ctx=c.getContext('2d')
 if(c.width!==Math.round(w*k)||c.height!==Math.round(h*k)){c.width=Math.round(w*k);c.height=Math.round(h*k)}
 ctx.setTransform(k,0,0,k,0,0);ctx.clearRect(0,0,w,h)
 return [ctx,w,h]
}
function architecture(){
 const position=steps.map(el=>Math.abs(el.getBoundingClientRect().top+el.clientHeight*.42-innerHeight*(innerWidth<761?.635:.53)))
 const index=position.indexOf(Math.min(...position))
 if(index===selected||document.activeElement===usage&&usage.matches(':active'))return
 selected=index
 steps.forEach((el,i)=>el.classList.toggle('active',i===index))
 panels.forEach((p,i)=>p.hidden=i!==index)
 Array.from(panels[index].children).forEach((el,j)=>short(el,[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],520,50*j))
}
all('.use-cases button').forEach((b,n)=>on(b,'click',()=>{
 scene=n
 all('.use-cases button').forEach((e,i)=>e.setAttribute('aria-pressed',String(i===n)))
 all('.descriptions p').forEach((e,i)=>e.hidden=i!==n)
 scenes.forEach((e,i)=>e.hidden=i!==n)
 short($('.descriptions'),[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}])
 short(scenes[n],[{opacity:.2,clipPath:'inset(0 0 12% 0 round 18px)'},{opacity:1,clipPath:'inset(0 0 0 0 round 18px)'}],760)
 sample.controls=reduced
 request()
}))
function waves(){
 const [ctx,w,h]=surface(ribbon)
 for(let j=0;j<88;j++){
  const z=j/87
  const level=Math.abs(Math.sin(j*5.12)*.42+Math.sin(j*.345+t*4)*.3+Math.cos(j*.75-t*2)*.23)
  const bar=3+h*.85*level*Math.pow(Math.sin(z*Math.PI),.54)
  ctx.fillStyle=z<dynamicPlayhead()?'#edb588':'#aaa9ac'
  ctx.beginPath();ctx.roundRect(j*w/88,(h-bar)*.5,w/153,bar,3);ctx.fill()
 }
 function dynamicPlayhead(){return reduced?.48:(t%3)/3}
}
const track=$('.track'),progress=$('#progress'),marquee=$('.logo-stage')
const visibleParts=new Set()
if(!assembly.paused){
  visibleParts.add(assembly)
  assembly.dataset.running='true'
}
const inView=new IntersectionObserver(rows=>{
 for(const row of rows){
   if(row.isIntersecting)visibleParts.add(row.target)
   else visibleParts.delete(row.target)
 }
 request()
})
for(const item of [assembly,sample,ribbon,track,marquee])inView.observe(item)
function visible(el){return visibleParts.has(el)}
let previousRatio=-1,previousWave=0
function playAmbient(clip,enabled){
 const run=enabled&&!reduced&&!document.hidden&&!window.tourHolding
 if(clip.dataset.running===String(run))return
 clip.dataset.running=String(run)
 if(run){clip.muted=true;clip.play().catch(()=>{if(clip.dataset.running==='true')clip.controls=true})}
 else clip.pause()
}
function draw(now){
 ticket=null
 const unobscured=!root.classList.contains('menu-visible')&&!document.querySelector('dialog[open]')
 const moving=unobscured&&!reduced&&!window.tourHolding&&!document.hidden
 const ratio=clamp(scrollY/(root.scrollHeight-innerHeight||1))
 t+=moving?Math.min((now-last)/1000,.075):0;last=now
 if(visible(track))architecture()
 if(scene===2&&visible(ribbon)){
   if(!moving||now-previousWave>=30){waves();previousWave=now}
   if(moving)request()
 }
 if(ratio!==previousRatio){progress.style.transform='scaleX('+ratio+')';previousRatio=ratio}
 marquee.classList.toggle('resting',!moving||!visible(marquee))
 playAmbient(assembly,unobscured&&visible(assembly))
 playAmbient(sample,unobscured&&scene===1&&visible(sample))
 if(reduced&&!sample.controls)sample.controls=true
}
function request(){if(!ticket)ticket=requestAnimationFrame(draw)}
on(window,'resize',request)
window.addEventListener('scroll',request,{passive:true})
on(document,'visibilitychange',request)
document.addEventListener('toggle',request,true)
document.addEventListener('close',request,true)
on(motion,'click',request)
on(systemMotion,'change',request)
new MutationObserver(request).observe(root,{attributes:true,attributeFilter:['class']})
on(window,'load',request)
request()

;(()=>{
 const control=document.querySelector('.station-control')
 if(!control)return
 function label(){
   control.setAttribute('aria-label',reduced?control.dataset.play:control.dataset.pause)
 }
 on(control,'click',()=>motion.click())
 on(motion,'click',label)
 on(systemMotion,'change',label)
 label()
})()
