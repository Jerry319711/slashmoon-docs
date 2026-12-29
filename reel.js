'use strict'
;(()=>{
 const reel=$('.moli-reel'),box=$('.projector'),movie=$('#screenplay'),cover=$('.reel-cover')
 const bar=$('.transport input'),toggle=$('.reel-toggle'),elapsed=$('.reel-time')
 const steps=all('.reel-steps button'),length=Number(reel.dataset.duration)
 const notes=steps.map(el=>{
   const text=el.querySelector('small')
   return {text,lines:[[0,text.textContent],...JSON.parse(text.dataset.lines)]}
 })
 // Mobile framing follows the real cursor and the incoming reply. Fullscreen always shows the entire take.
 const focus=[
   [0,1.8,.35,.38],[2.9,1.46,.35,.35],[5.04,1.18,.50,.50],[6.1,1.51,.665,.555],
   [7.78,1.36,.50,.569],[14.2,1.32,.50,.46],[15.82,1.66,.31,.355],
   [18.567,1.37,.42,.586],[22.6,1.19,.50,.515],[26.4,1.54,.34,.61],[29,1.75,.315,.55],
   [32.2,1.36,.406,.38],[34,1.36,.4,.58],[37.2,1.56,.325,.66],[43.25,1.2,.5,.5],
   [48,1.39,.46,.46],[49.9,1.32,.427,.526],[52.1,1.63,.31,.594],[56.8,1.18,.5,.5],
   [59.2,1.19,.50,.5],[65.567,1.4,.403,.396],[68,1.35,.398,.55],[74,1.25,.42,.5],
   [76.3,1.42,.36,.53],[80.94,1.18,.5,.5]
 ]
 const stamp=n=>[Math.floor(n/60),Math.floor(n%60)].map(s=>String(s).padStart(2,'0')).join(':')
 const guided=()=>root.classList.contains('touring')
 let active=-1,watching=false,inView=false,onScreen=false,auto=!matchMedia('(max-width:980px)').matches&&!navigator.connection?.saveData,started=false,loadId=0
 function show(sec) {
   const idx=Math.max(0,steps.findLastIndex(el=>sec+.012>=Number(el.dataset.start)))
   if(active!==idx){
     steps.forEach((el,i)=>el.setAttribute('aria-current',String(i===idx)))
     active=idx
   }
   const start=Number(steps[idx].dataset.start),end=Number(steps[idx+1]?.dataset.start??length)
   const {text,lines}=notes[idx]
   const note=lines.findLast(([offset])=>sec+.012>=start+offset)?.[1]??lines[0][1]
   if(text.textContent!==note)text.textContent=note
   const [,zoom,x,y]=focus.findLast(([at])=>sec>=at)
   box.style.setProperty('--frame','translate('+(50-100*zoom*x)+'%,'+(50-100*zoom*y)+'%) scale('+zoom+')')
   const fraction=Math.min(1,Math.max(0,(sec-start)/(end-start)))
   reel.style.setProperty('--part',fraction)
   bar.style.setProperty('--cursor',Math.min(100,100*sec/length)+'%')
   bar.value=sec
   elapsed.textContent=stamp(sec)+' / '+stamp(length)
   bar.setAttribute('aria-valuetext',elapsed.textContent)
 }
 function sync(){
   const playing=!movie.paused&&!movie.ended
   box.classList.toggle('running',playing)
   cover.hidden=playing
   toggle.title=playing?toggle.dataset.pause:toggle.dataset.play
   toggle.setAttribute('aria-label',toggle.title)
   if(movie.ended)watching=false
 }
 function play(second){
   const id=++loadId
   if(second!=null){
     if(movie.readyState===0)movie.preload='auto'
     movie.currentTime=second
     show(second)
   }
   movie.play().catch(()=>{if(id===loadId)sync()})
 }
 function manual(second){
   auto=false;watching=true;started=true
   play(second)
 }
 function pause(){
   watching=false
   ++loadId
   movie.pause()
 }
 function flip(){
   auto=false
   if(movie.paused)manual(movie.ended?0:null)
   else pause()
 }
 function visibility(){
   if(guided())return
   if(document.hidden||(!(auto?inView:onScreen)&&!document.fullscreenElement)||auto&&reduced){
     movie.pause()
   }else if(movie.paused&&(watching||auto&&!started)){
     started=true;watching=true
     play()
   }
 }
 new IntersectionObserver(([entry])=>{
   onScreen=entry.isIntersecting&&entry.intersectionRatio>0
   inView=onScreen&&entry.intersectionRatio>=.52
   visibility()
 },{threshold:[0,.52]}).observe(box)
 on(document,'visibilitychange',visibility)
 on(document,'fullscreenchange',visibility)
 on(motion,'click',visibility)
 on(systemMotion,'change',visibility)
 for(const evt of ['play','playing','pause','ended'])on(movie,evt,sync)
 for(const evt of ['timeupdate','seeked','loadedmetadata'])on(movie,evt,()=>show(movie.currentTime))
 for(const hit of [toggle,cover,movie])on(hit,'click',flip)
 on(movie,'keydown',e=>{
   if([' ','Enter','ArrowRight','ArrowLeft'].includes(e.key)){
     e.preventDefault()
     if(e.key.startsWith('Arrow'))movie.currentTime=Math.min(length,Math.max(0,movie.currentTime+(e.key==='ArrowRight'?5:-5)))
     else flip()
   }
 })
 on(bar,'input',()=>{movie.currentTime=Number(bar.value);show(+bar.value)})
 on($('.reel-replay'),'click',()=>manual(0))
 on($('.reel-full'),'click',async()=>{
   try{
     if(document.fullscreenElement)await document.exitFullscreen()
     else if(box.requestFullscreen)await box.requestFullscreen()
     else if(movie.webkitEnterFullscreen)movie.webkitEnterFullscreen()
     else movie.controls=true
   }catch{movie.controls=true}
 })
 steps.forEach(b=>on(b,'click',()=>{
   if(b===steps.at(-1)&&speaker.dataset.explicit!=="true")movie.muted=false
   manual(Number(b.dataset.start))
   if(!inView||box.getBoundingClientRect().top<64)reel.scrollIntoView({block:'center',behavior:reduced?'instant':'smooth'})
 }))
 all('.open-demo').forEach(b=>on(b,'click',()=>{
   const near=Math.abs(box.getBoundingClientRect().top)<innerHeight
   const jump=reduced||(!near&&innerWidth<=980)
   reel.scrollIntoView({block:'center',behavior:jump?'instant':'smooth'})
   if(jump&&!reduced)short(box,[{opacity:.65},{opacity:1}],240)
   manual(0)
   toggle.focus({preventScroll:true})
 }))
 on(movie,'error',()=>{
   cover.hidden=true;movie.controls=true
   box.classList.add('unavailable')
 })
 const speaker=$('.reel-audio')
 function audioState(){
   speaker.classList.toggle('audible',!movie.muted)
   speaker.title=movie.muted?speaker.dataset.on:speaker.dataset.off
   speaker.setAttribute('aria-label',speaker.title)
 }
 on(speaker,'click',()=>{speaker.dataset.explicit='true';movie.muted=!movie.muted;audioState()})
 on(movie,'volumechange',audioState)
 audioState()
 // The three results are the files from this take. Audio starts only on a visitor's request.
 const camp=$('.camp'),sound=camp.querySelector('audio'),song=$('.camp-song')
 const light=camp.querySelector('template').content.firstElementChild.cloneNode(true)
 document.body.append(light)
 const clip=light.querySelector('video'),still=light.querySelector('img')
 function state(){
   song.classList.toggle('listening',!sound.paused)
   song.querySelector('strong').textContent=sound.paused?song.dataset.play:song.dataset.pause
 }
 on(song,'click',()=>{
   if(!sound.paused){sound.pause();return}
   pause()
   sound.play().catch(()=>{state();sound.controls=true})
 })
 for(const event of ['playing','pause','ended'])on(sound,event,state)
 on(sound,'timeupdate',()=>song.style.setProperty('--listened',100*sound.currentTime/(sound.duration||56)+'%'))
 on(movie,'play',()=>sound.pause())
 on(document,'visibilitychange',()=>{if(document.hidden){sound.pause();clip.pause()}})
 for(const card of all('.camp [data-view]'))on(card,'click',()=>{
   pause();sound.pause()
   const video=card.dataset.view==='clip'
   clip.hidden=!video;still.hidden=video
   light.querySelector('p').textContent=card.querySelector('small').textContent
   light.setAttribute('aria-label',card.querySelector('span').firstChild.textContent)
   light.showModal()
   if(video){clip.currentTime=0;clip.play().catch(()=>{})}
 })
 on(light,'click',e=>{if(e.target===light||e.target.closest('button'))light.close()})
 on(light,'close',()=>clip.pause())
 show(0);sync()
})()
