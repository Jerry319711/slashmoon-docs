'use strict'
;(()=>{
 const videos=[...document.querySelectorAll('[data-ambient]')]
 const stages=[...document.querySelectorAll('.still-life,.robot-stage,.story-heading .artwork,.article-opening,.editorial-photo')]
 const showing=new Set()
 const isOn=()=>!document.hidden&&!reduced&&!window.tourHolding&&!root.classList.contains('menu-visible')&&!document.querySelector('dialog[open]')
 const sync=()=>{
  const run=isOn()
  for(const el of stages)el.classList.toggle('lit',run&&showing.has(el))
  for(const video of videos){
   const play=run&&showing.has(video)
   if(!play){video.pause();continue}
   if(video.paused){
    video.muted=true
    video.play().catch(()=>{})
   }
  }
 }
 const visibility=new IntersectionObserver(entries=>{
  for(const row of entries)row.isIntersecting?showing.add(row.target):showing.delete(row.target)
  sync()
 })
 for(const el of new Set([...videos,...stages]))visibility.observe(el)
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']})
 document.addEventListener('toggle',sync,true)
 document.addEventListener('close',sync,true)
 on(document,'visibilitychange',sync)
 on(window,'pageshow',sync)
 on(window,'pagehide',()=>videos.forEach(v=>v.pause()))
 on(motion,'click',sync)
 on(systemMotion,'change',sync)
 const previews=document.querySelectorAll('.still-life:not(.study-examples,.study-help,.study-features,.study-install)')
 if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  for(const frame of previews){
   let pending=0,dx=0,dy=0
   const place=()=>{
    pending=0
    frame.style.setProperty('--rx',dx+'deg')
    frame.style.setProperty('--ry',dy+'deg')
   }
   frame.addEventListener('pointermove',e=>{
    if(!isOn())return
    const box=frame.getBoundingClientRect()
    dx=(.5-(e.clientY-box.top)/box.height)*8
    dy=((e.clientX-box.left)/box.width-.5)*12
    if(!pending)pending=requestAnimationFrame(place)
   })
   frame.addEventListener('pointerleave',()=>{dx=dy=0;place()})
  }
 }
 const entrance=new IntersectionObserver(entries=>{
  for(const row of entries){
   if(!row.isIntersecting)continue
   entrance.unobserve(row.target)
   if(!isOn())continue
   const part=row.target
   part.animate([{transform:'translateY(18px)',opacity:.16},{transform:'translateY(0)',opacity:1}],{duration:600,easing:'cubic-bezier(.18,.76,.25,1)',delay:part.matches('.story-card')?Math.max(0,[...part.parentNode.children].indexOf(part)%3)*50:0,fill:'backwards'})
  }
 },{rootMargin:'0px 0px -4% 0px'})
 document.querySelectorAll('.road,.panel-tour,.body-copy>h2,.body-copy>p,.story-card,.tool-split,.use-shortcuts,.subcopy,.studio-lead>.still-life').forEach(el=>entrance.observe(el))
 const demo=document.querySelector('.panel-tour')
 if(demo){
  const actions=Array.from(demo.querySelectorAll('[data-step]'))
  const screens=demo.querySelectorAll('.desk-view')
  const notes=demo.querySelectorAll('.chapter-note span')
  function show(i){
   actions.forEach((b,k)=>{
    b.setAttribute('aria-pressed',String(k===i))
    screens[k].setAttribute('aria-hidden',String(k!==i))
    notes[k].hidden=k!==i
   })
  }
  actions.forEach((button,i)=>{
   on(button,'click',()=>show(i))
   on(button,'keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
     const next=(i+(e.key==='ArrowLeft'?-1:1)+actions.length)%actions.length
     e.preventDefault();actions[next].focus();show(next)
    }
   })
  })
 }
 // Visual lengths share one scale per column. Values and sources remain readable without motion.
 const benchmark=document.querySelector('.benchmarks-page .logbook')
 if(benchmark){
  const meters=new IntersectionObserver(entries=>{
   for(const entry of entries)entry.target.classList.toggle('measured',entry.isIntersecting)
  })
  for(const idx of [5,6]){
   const values=Array.from(benchmark.querySelectorAll('.result-line >div:nth-child('+idx+')'))
   const peak=Math.max(...values.map(v=>Number(v.lastChild.textContent)))
   if(!Number.isFinite(peak)||peak<=0)continue
   for(const cell of values){
    cell.classList.add('rate-cell')
    cell.style.setProperty('--rate',Number(cell.lastChild.textContent)/peak)
    meters.observe(cell)
   }
  }
 }
 // Keep the main download dialog independent of the screenshot viewer.
 document.querySelectorAll('.shot-stack,.desk-photo').forEach(el=>{
  const opener=document.createElement('button')
  opener.type='button'
  opener.className='inspect-shot'
  opener.setAttribute('aria-label',document.body.dataset.zoom)
  opener.setAttribute('aria-haspopup','dialog')
  el.before(opener)
  opener.appendChild(el)
  const glyph=document.createElement('span')
  glyph.ariaHidden='true';glyph.textContent='⤢'
  opener.append(glyph)
  on(opener,'click',()=>{
   const picture=el.matches('img')?el:el.querySelector('[aria-hidden=false]')
   if(!picture)return
   const modal=document.createElement('dialog')
   modal.className='screenshot-viewer'
   modal.setAttribute('aria-label',picture.alt)
   const controls=document.createElement('div')
   const caption=document.createElement('strong')
   const close=document.createElement('button')
   close.type='button';close.textContent=document.body.dataset.dismiss+'  ×'
   const track=document.createElement('div')
   track.className='screenshot-scroll'
   const image=document.createElement('img')
   track.append(image)
   const controlsList=el.querySelectorAll('img')
   const list=controlsList.length?[...controlsList]:[picture]
   let index=list.indexOf(picture)
   function loadImage(step){
    index=(index+step+list.length)%list.length
    image.src=list[index].src
    image.alt=list[index].alt
    caption.textContent=image.alt
    track.scrollLeft=track.scrollTop=0
   }
   controls.append(caption)
   if(list.length>1){
    for(const step of [-1,1]){
     const b=document.createElement('button')
     b.type='button'
     b.textContent=step<0?'←':'→'
     const label=()=>b.setAttribute('aria-label',list[(index+step+list.length)%list.length].alt)
     label()
     on(image,'load',label)
     on(b,'click',()=>loadImage(step))
     controls.appendChild(b)
    }
    on(modal,'keydown',e=>{
     if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();loadImage(e.key==='ArrowRight'?1:-1)}
    })
   }
   controls.append(close)
   on(close,'click',()=>modal.close())
   on(modal,'click',e=>{if(e.target===modal)modal.close()})
   on(modal,'close',()=>{modal.remove();opener.focus({preventScroll:true})})
   on(image,'click',()=>{track.classList.toggle('fit-shot')})
   modal.append(controls,track)
   document.body.append(modal)
   modal.showModal()
   loadImage(0)
   close.focus({preventScroll:true})
  })
 })
 const bar=document.querySelector('.reading')
 if(bar){
  const progress=document.createElement('div')
  progress.className='reading-progress'
  progress.ariaHidden='true'
  bar.appendChild(progress)
  let pending
  const render=()=>{
   pending=0
   const r=bar.querySelector('article').getBoundingClientRect()
   progress.style.transform='scaleX('+Math.max(0,Math.min(1,(innerHeight*.45-r.top)/r.height))+')'
  }
  const schedule=()=>{if(!pending)pending=requestAnimationFrame(render)}
  on(window,'scroll',schedule)
  on(window,'resize',schedule)
  render()
 }
})()
