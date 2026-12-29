(()=>{
 // Keep the header and motion preference live before the rest of the page arrives.

 const small=matchMedia('(max-width:980px)')
 const intro=$('.hero .intro')
 // Fetch and decode only the visible hero while the rest of the page streams.
 const movie=$('.assembly video')
 if(small.matches&&!location.hash&&!reduced&&!document.hidden&&movie.getBoundingClientRect().top<innerHeight){
   movie.muted=true
   // Give a low-bandwidth connection a buffer before the first moving frame.
   movie.preload='auto'
   const start=()=>{
     if(!movie.buffered.length||movie.buffered.end(0)<.85)return
     movie.removeEventListener('progress',start)
     movie.removeEventListener('canplaythrough',start)
     if(!reduced&&!document.hidden&&langs.hidden&&!links.classList.contains('open')&&movie.getBoundingClientRect().bottom>0)movie.play().catch(()=>{})
   }
   movie.addEventListener('progress',start)
   movie.addEventListener('canplaythrough',start)
   const stop=()=>{if(reduced||document.hidden||links.classList.contains('open')||!langs.hidden)movie.pause()}
   const watch=new MutationObserver(stop)
   watch.observe(root,{attributes:true,attributeFilter:['class']})
   watch.observe(burger,{attributes:true,attributeFilter:['aria-expanded']})
   watch.observe(locale,{attributes:true,attributeFilter:['aria-expanded']})
   document.addEventListener('visibilitychange',stop)
   document.addEventListener('molidesk:ready',()=>{
      movie.removeEventListener('progress',start)
      movie.removeEventListener('canplaythrough',start)
      watch.disconnect()
      document.removeEventListener('visibilitychange',stop)
   },{once:true})
 }
 const labels={'zh-CN':'按配置选模型','zh-TW':'依規格選模型',en:'Find a model',ja:'モデルを選ぶ',ko:'모델 찾기',de:'Modell finden',es:'Elegir modelo',fr:'Quel modèle ?',pt:'Ver modelos'}
 const action=intro.querySelector('a.primary')
 const normal=action.textContent
 const adapt=()=>action.textContent=small.matches?(labels[root.lang]||normal):normal
 adapt()
 on(small,'change',adapt)
 let pending
 function earlyTap(e){
   const hit=e.target.closest('.open-demo,#tour,a[href="#planner"]')
   if(!hit||e.metaKey||e.ctrlKey)return
   e.preventDefault()
   pending?.removeAttribute('aria-busy')
   pending=hit
   hit.setAttribute('aria-busy','true')
 }
 document.addEventListener('click',earlyTap,true)
 const cancelPending=()=>{
   pending?.removeAttribute('aria-busy')
   pending=null
 }
 const removeHandler=()=>{
   document.removeEventListener('click',earlyTap,true)
   document.removeEventListener('pointerdown',cancelPending,true)
   if(pending){
     pending.removeAttribute('aria-busy')
     if(!document.hidden&&!links.classList.contains('open')&&langs.hidden)pending.click()
     pending=null
   }
 }
 document.addEventListener('pointerdown',cancelPending,true)
 document.addEventListener('molidesk:ready',removeHandler,{once:true})
 window.addEventListener('load',()=>{if(!window.request){cancelPending();removeHandler()}},{once:true})
})()
