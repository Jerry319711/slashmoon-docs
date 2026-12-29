;(()=>{
 const show=video=>{video.poster=video.dataset.preview;delete video.dataset.preview}
 const clips=document.querySelectorAll('video[data-preview]')
 if(!('IntersectionObserver' in window)){clips.forEach(show);return}
 const lazy=new IntersectionObserver(rows=>{for(const row of rows)if(row.isIntersecting){
   show(row.target);lazy.unobserve(row.target)
 }},{rootMargin:'650px 0px'})
 clips.forEach(video=>lazy.observe(video))
})()
;
'use strict'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const on=(el,type,fn)=>el.addEventListener(type,fn)
const root=document.documentElement
function preference(key,value) {
 try{if(value===undefined)return localStorage.getItem(key);localStorage.setItem(key,value)}catch{}
}
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)')
const motion=$('#motion')
let reduced
function updateMotion(){
 const setting=preference('mn-motion')
 reduced=setting?setting==='off':(systemMotion.matches||navigator.connection?.saveData===true||['slow-2g','2g'].includes(navigator.connection?.effectiveType))
 root.classList.toggle('reduced',reduced)
 root.classList.toggle('opt-in',setting==='on')
 motion.title=reduced?motion.dataset.animate:motion.dataset.reduce
 motion.setAttribute('aria-label',motion.title)
 if(reduced)document.getAnimations().filter(a=>!a.animationName).forEach(a=>a.cancel())
}
updateMotion()
on(systemMotion,'change',()=>{updateMotion();window.request?.()})
on(motion,'click',()=>{preference('mn-motion',reduced?'on':'off');updateMotion();window.request?.()})
const short=(el,frames,ms=500,delay=0)=>{if(!reduced)return el.animate(frames,{duration:ms,delay,easing:'cubic-bezier(.19,1,.22,1)',fill:'backwards'})}
const langs=$('#langs'),locale=$('#locale'),links=$('#links'),burger=$('#navtoggle')
function menus(menu=''){
 if(menu===''&&langs.hidden&&!links.classList.contains('open'))return
 langs.hidden=menu!=='lang'
 locale.setAttribute('aria-expanded',String(!langs.hidden))
 links.classList.toggle('open',menu==='nav')
 burger.setAttribute('aria-expanded',String(menu==='nav'))
}
on(locale,'click',()=>menus(langs.hidden?'lang':''))
on(burger,'click',()=>menus(links.classList.contains('open')?'':'nav'))
on(document,'click',e=>{if(!e.target.closest('#locale,#navtoggle'))menus()})
on(document,'keydown',e=>{
 if(e.key==='Escape'){
  if(!langs.hidden)locale.focus()
  else if(links.classList.contains('open'))burger.focus()
  menus()
 }
})
all('#langs a').forEach(a=>on(a,'click',()=>{preference('mn-language',a.lang);a.hash=location.hash}))

;
'use strict'
;(()=>{
 const reveal=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
   reveal.unobserve(target)
   short(target,[{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],640)
  }
 },{threshold:.12})
 all('.world-row,.example,.product-shot,.benefit,.signature,.finish').forEach(b=>reveal.observe(b))
 all('.copy-text').forEach(b=>{
  const text=b.querySelector('span'),original=text.textContent
  let timeout
  on(b,'click',async()=>{
   const content=b.previousElementSibling
   try{await navigator.clipboard.writeText(content.textContent);text.textContent=b.dataset.done}
   catch{window.getSelection().selectAllChildren(content);text.textContent=b.dataset.fail}
   clearTimeout(timeout);timeout=setTimeout(()=>text.textContent=original,2500)
  })
 })
 const clip=$('.reel video')
 if(clip){
   let seen=false
   function sync(){
    clip.controls=reduced
    if(!document.hidden&&seen&&!reduced)clip.play().catch(()=>clip.controls=true)
    else clip.pause()
   }
   new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;sync()}).observe(clip)
   on(motion,'click',sync);on(document,'visibilitychange',sync);on(systemMotion,'change',sync)
 }
})()

;(()=>{
 const search=$('.filter input')
 const copy=$('.share-article')
 if(copy){
  let timer
  const label=copy.textContent
  on(copy,'click',async()=>{
    const url=$('link[rel=canonical]').href
    try{
      await navigator.clipboard.writeText(url)
      copy.textContent=copy.dataset.success
      clearTimeout(timer);timer=setTimeout(()=>copy.textContent=label,2000)
    }catch{
      const manual=$('.manual-link')
      manual.hidden=false;manual.value=url;manual.select()
    }
  })
  const links=all('.read-grid aside a')
  const meter=$('.memory-widget')
  if(meter){
    const choose=b=>{
      all('[data-need]').forEach(a=>a.setAttribute('aria-pressed',String(a===b)))
      meter.querySelector('output').textContent=b.dataset.need
      meter.querySelector('i').style.transform='scaleX('+Math.min(1,+b.dataset.ratio)+')'
      meter.classList.toggle('over',+b.dataset.ratio>1)
    }
    all('[data-need]').forEach(b=>on(b,'click',()=>choose(b)))
    choose($('[data-need][aria-pressed=true]'))
  }
  const slider=$('.token-widget input')
  if(slider)on(slider,'input',()=>{
    $('.token-widget output').textContent=Number(slider.value).toLocaleString(root.lang)
    $('.token-widget b').textContent=(slider.value*30).toLocaleString(root.lang)
  })
  const track=()=>{
    const article=$('.reading article').getBoundingClientRect()
    $('#progress').style.transform='scaleX('+Math.min(1,Math.max(0,(innerHeight-article.top)/article.height))+')'
    let idx=all('.body-copy h2').findLastIndex(h=>h.getBoundingClientRect().top<innerHeight*.36)
    links.forEach((a,i)=>a.setAttribute('aria-current',String(i===Math.max(0,idx))))
  }
  on(window,'scroll',track);track()
 }
 if(!search)return
 const only=$('#original-only')
 let group=3,original=false
 const normalize=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,'')
 const items=all('[data-kind]').map(el=>({el,haystack:normalize(el.textContent+(el.dataset.topic||''))}))
 const update=(write=true)=>{
  const q=search.value.trim()
  const terms=q.split(/\s+/).map(normalize)
  let count=0
  for(const {el,haystack} of items){
   el.hidden=original&&el.hasAttribute('data-wire')||group!==3&&+el.dataset.kind!==group||!terms.every(t=>haystack.includes(t))
   if(!el.hidden)count++
  }
  for(const el of all('.front-left, .frontpage aside'))el.hidden=!el.querySelector('[data-kind]:not([hidden])')
  $('.nothing').hidden=count>0
  only.setAttribute('aria-pressed',String(original))
  $('.result-line').hidden=group===3&&!q&&!original
  $('.result-line output').textContent=$('[data-filter="'+group+'"]').textContent+' · '+count
  all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.filter===group)))
  if(write){
    const state=new URLSearchParams()
    if(original)state.set('original','1')
    if(group!==3)state.set('topic',group)
    if(q)state.set('q',q)
    history.replaceState(null,'',location.pathname+location.search+(state.size?'#'+state:''))
  }
 }
 const restore=()=>{
   const params=new URLSearchParams(location.hash.slice(1)),id=Number(params.get('topic'))
   original=params.get('original')==='1'
   group=[4,5,6,7,8,9].includes(id)?id:3
   search.value=(params.get('q')||'').slice(0,96)
   update(false)
 }
 on(only,'click',()=>{original=!original;update()})
 all('[data-filter]').forEach(b=>on(b,'click',()=>{group=Number(b.dataset.filter);update();short($('.frontpage'),[{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],280)}))
 on(search,'input',ev=>{if(!ev.isComposing)update()})
 on(search,'compositionend',()=>update())
 on($('.result-line button'),'click',()=>{search.value='';group=3;original=false;update();search.focus()})
 on(window,'hashchange',restore);restore()
})()

;(()=>{
 const lab=$('.rate-lab')
 if(!lab)return
 const rows=JSON.parse(lab.dataset.runs),select=lab.querySelector('select')
 const inputs=lab.querySelectorAll('input'),outputs=lab.querySelectorAll('output')
 const rates=lab.querySelectorAll('b'),link=lab.querySelector('a')
 const fmt=new Intl.NumberFormat(root.lang,{maximumFractionDigits:2})
 const render=()=>{
   const row=rows[Number(select.value)]
   for(const i of [0,1]){
     const field=inputs[i],v=field.valueAsNumber
     rates[i].textContent=fmt.format(row[i])+' tok/s'
     outputs[i].textContent=field.validity.valid&&Number.isFinite(v)?fmt.format(v/row[i])+' s':'—'
   }
   outputs[2].textContent=Array.from(inputs).every(el=>el.validity.valid&&Number.isFinite(el.valueAsNumber))?fmt.format(inputs[0].valueAsNumber/row[0]+inputs[1].valueAsNumber/row[1])+' s':'—'
   for(const button of lab.querySelectorAll('.rate-presets button'))button.setAttribute('aria-pressed',String(inputs[0].value===button.dataset.input&&inputs[1].value===button.dataset.output))
   link.href=row[2]
   link.textContent=[row[4],row[5],row[3]].join(' · ')+' ↗'
 }
 for(const button of lab.querySelectorAll('.rate-presets button'))on(button,'click',()=>{
   inputs[0].value=button.dataset.input
   inputs[1].value=button.dataset.output
   render()
 })
 on(lab,'input',render);on(lab,'change',render);render()
})()

;(()=>{
 const panel=$('.observations')
 if(!panel)return
 const rows=all('.source-list>div'),query=panel.querySelector('input')
 const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 const labels=rows.map(row=>normalize(row.textContent))
 const sync=()=>{
   const terms=query.value.split(/\s+/).map(normalize).filter(Boolean)
   let count=0
   rows.forEach((el,i)=>{el.hidden=!terms.every(q=>labels[i].includes(q));if(!el.hidden)count++})
   panel.querySelector('output').value=count+' / '+rows.length
 }
 on(query,'input',sync);sync()
})()

;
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

;
'use strict'
;(()=>{
 const tabs=all('.sample-tabs button')
 const panels=all('.sample-panel')
 const movie=$('.sample-clip video')
 if(movie){
   tabs.forEach((tab,i)=>on(tab,'click',()=>{
     if(tab.getAttribute('aria-pressed')==='true')return
     movie.pause()
     tabs.forEach((b,j)=>{
       b.setAttribute('aria-pressed',String(i===j))
       panels[j].hidden=i!==j
     })
     const panel=panels[i]
     short(panel,[{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'none'}],350)
     if(panel.contains(movie)&&!reduced&&movie.getBoundingClientRect().top<innerHeight){
       movie.currentTime=0
       movie.play().catch(()=>{})
     }
   }))
   const stop=()=>{if(reduced||document.hidden)movie.pause()}
   on(document,'visibilitychange',stop)
   on(motion,'click',stop)
   on(systemMotion,'change',stop)
   new IntersectionObserver(([entry])=>{
     if(!entry.isIntersecting&&!document.fullscreenElement)movie.pause()
   }).observe(movie)
 }
 const setup=$('#setup-film')
 if(setup){
   const chapters=all('.setup-steps button')
   const mark=()=>{
     const current=chapters.findLast(b=>+b.dataset.time<=setup.currentTime+.01)
     chapters.forEach(b=>b.setAttribute('aria-current',String(b===current)))
   }
   on(setup,'timeupdate',mark)
   on(setup,'seeked',mark)
   chapters.forEach(b=>on(b,'click',()=>{
     setup.currentTime=+b.dataset.time
     setup.play().catch(()=>{})
     const rect=setup.getBoundingClientRect()
     if(rect.top<80||rect.bottom>innerHeight)setup.scrollIntoView({block:'center',behavior:reduced?'instant':'smooth'})
   }))
 }
 const bill=$('#bill')
 if(bill){
   const currency=bill.querySelector('select')
   const fields=Array.from(bill.querySelectorAll('input'))
   const outputs=bill.querySelectorAll('output')
   const sum=()=>{
     const valid=fields.some(f=>f.value!=='')&&fields.every(f=>f.validity.valid)
     const [monthly,api,cost]=fields.map(f=>Number(f.value))
     const net=monthly+api-cost
     const money=new Intl.NumberFormat(root.lang,{style:'currency',currency:currency.value,maximumFractionDigits:2})
     outputs.forEach((out,i)=>{out.value=valid?money.format(Number((net*(i?12:1)).toFixed(2))||0):'—'})
   }
   on(bill,'input',sum)
   on(bill,'change',sum)
   sum()
 }
})()

;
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

;
'use strict'
;(()=>{
async function supportRequest(url,init){
 // Reuse the serialized payload (ticket key / message nonce) on ambiguous network failures.
 for(let i=0;i<3;i++){
  if(init.signal.aborted)throw init.signal.reason
  try{
   const req={...init}
   if(AbortSignal.any)req.signal=AbortSignal.any([init.signal,AbortSignal.timeout(url.endsWith('/support')?13500:6500)])
   const path=new URL(url,location.origin).pathname
   const target=i===1&&path.startsWith('/api/')?'https://3ec639a6.slashmoon-desk.pages.dev'+path:url
   const response=await fetch(target,req)
   if(response.status<500||i===2)return response
  }catch(err){if(init.signal.aborted||i===2)throw err}
  await new Promise(done=>setTimeout(done,500*(1+i)+Math.random()*350))
 }
}
 const dialog=$('#support')
 if(!dialog)return
 const [l,docs,revision,ai]=JSON.parse($('#help-labels').textContent)
 const form=$('#help-form'),input=form.querySelector('input')
 const answer=$('#help-answer'),nav=$('.support-nav')
 const loopback=false
 const api='https://slashmoon-desk.pages.dev/api/support'
 let abort
 const doc=id=>docs.find(row=>row.id===id)
 const normalize=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 // Route common intents first. Otherwise compare the text with the local question titles.
 const rules=[
 ['human',/人工|联系|聯絡|客服|工单|退款|退費|发票|發票|human|contact|support|refund|billing|rechnung|erstatt|reembolso|rembourse|invoice|someone|personne|atendimento|contato|kontakt|返金|担当者|問い合わせ|환불|상담|문의/],
 ['signature',/sha ?256|签名|簽章|簽名|signature|signatur|firma |assinatura|smartscreen|署名|서명/],
 ['update',/升级|更新失敗|更新失败|回退|還原|回滚|update|upgrade|rollback|mise a jour|atualiza|actualiza|aktualis|アップデート|업데이트/],
 ['memory',/内存不足|显存不足|顯示記憶體不足|显存不够|释放显存|清理显存|out of memory|oom\b|memoire insuffisante/],
 ['download',/下载.{0,5}(失败|中断|卡|慢)|download (failed|stalled|interrupted)/],
 ['slow',/回答慢|生成慢|很慢|slow replies|replies slow/],
 ['load',/oom|out of memory|not enough|load fail|won t load|cannot load|crash|不足|不够|不夠|加载|載入|爆显存|清理|释放|釋放|闪退|啟動失敗|启动失败|memory full|speicher knapp|startet nicht|ne demarre|insuffisant|falta de memoria|no arranca|nao abre|メモリ不足|起動し|부족|실행 실패/],
 ['privacy',/隐私|隱私|上传|上傳|离线|離線|断网|联网|privacy|private|offline|without (?:an? )?internet|sans internet|sin internet|sem internet|ohne internet|upload|privac|datos|daten|donnees|hors ligne|confidential|プライバシ|オフライン|개인|오프라인/],
 ['cost',/价格|價格|多少钱|多少錢|费用|費用|付费|付費|免费|免費|收费|收費|订阅|訂閱|token|额度|額度|price|cost|cout|pay|free|quota|abonn|abos|pr[eix]+s|grat|kosten|preco|precio|tarif|bezahl|無料|料金|무료|요금/],
 ['mac',/apple|macos|macbook|\bmac\b|苹果|蘋果|\bm[1-9]\b|統合メモリ|통합 메모리/],
 ['speed',/prefill|速度|测速|跑分|benchmark|slow|schnell|langsam|vitesse|velocidad|velocidade|속도/],
 ['linux',/linux|ubuntu|rocm|debian/],
 ['eight',/(?:^|\s|[^0-9])8 ?g(b|o|ib)? ?(显存|顯示記憶體|vram|de vram)|vram ?8 ?g/],
 ['gpu',/无独显|没有独显|没独显|沒有獨顯|集显|核显|cpu only|no gpu|without a gpu|sans carte|sin grafica|sem placa|ohne grafikkarte|内蔵|내장/],
 ['uncensored',/uncensored|无审核|無審核|无限制|sin censura|sans censure|sem censura/],
 ['creative',/生图|画图|繪圖|图片|圖片|视频|影片|剪辑|comfy|image|video|bilder|画像|영상/],
 ['cloud',/云端|云模型|雲端|cloud|api only|nube|nuvem/],
 ['hardware',/什么模型|什麼模型|能跑|跑得动|电脑配置|推荐|推薦|选型|配置推荐|内存|记忆体|顯示卡|显卡|显存|硬件|rtx|gpu|radeon|\brx ?\d|vram|\bram\b|how much memory|hardware|amd|cpu|my pc|mon pc|meu pc|mi pc|meinem pc|モデル選|내 pc/],
 ['trial',/下载|下載|试用|試用|安装|安裝|怎么用|windows|download|install|trial|essai|tester|teste|prueba|instala|インストール|설치/]
 ]
 const features=s=>{const t=normalize(s).replace(/ /g,'');return new Set(Array.from(t.slice(1),(_,i)=>t.slice(i,i+2)))}
 const index=docs.map(row=>[row,features(row.q)])
 function find(q){
   const text=normalize(q)
   const exact=docs.find(d=>normalize(d.q)===text)
   if(exact)return exact
   for(const [id,rx] of rules)if(rx.test(text))return doc(id)
   const f=features(q)
   let best=.44,match
   for(const [row,g] of index){
    const same=[...f].filter(t=>g.has(t)).length
    const score=2*same/(f.size+g.size)
    if(same>=3&&score>best){best=score;match=row}
   }
   return match
 }
 function node(parent,tag,text,cls){
   const n=document.createElement(tag);parent.append(n)
   if(text)n.textContent=text
   if(cls)n.className=cls
   return n
 }
 function button(label,fn,cls){
   const b=node(nav,'button',label,cls)
   on(b,'click',fn);return b
 }
 function start(title){
   answer.replaceChildren();nav.replaceChildren()
   const h=node(answer,'h2',title);h.tabIndex=-1
   form.hidden=true
   if(dialog.open)h.focus({preventScroll:true})
   $('.support-body').scrollTop=0
   short(answer,[{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}],220)
 }
 const original=input.placeholder
 let turns=[],profile={},useSpecs=false
 function resetChat(){turns=[];profile={};useSpecs=false;input.placeholder=original;dialog.classList.remove('talking')}
 function hardware(){
   const panel=node(answer,'details','','support-spec')
   const summary=node(panel,'summary',ai[10])
   const group=node(panel,'div','','spec-fields')
   const fields={}
   const initial=Object.keys(profile).length?profile:{
     os:$('#machine')?['win','mac','linux'][Array.from(all('[data-platform]')).findIndex(b=>b.getAttribute('aria-pressed')==='true')]:'other',
     cpu:$('#cpu')?.value,ramTotal:$('#ram')?.value,gpu:$('#gpu')?.value,vramTotal:$('#vram')?.value
   }
   for(const [k,title] of Object.entries({os:ai[18],cpu:'CPU',ramTotal:'RAM · GiB',freeRam:ai[11]+' · GiB',gpu:'GPU',vramTotal:'VRAM · GiB',freeVram:ai[12]+' · GiB',diskFree:ai[13]+' · GiB'})){
    const label=node(group,'label',title)
    const el=fields[k]=node(label,k==='os'?'select':'input')
    if(k==='os')for(const [v,t] of Object.entries({other:ai[19],win:'Windows',mac:'Apple Silicon',linux:'Linux'}))node(el,'option',t).value=v
    else if(k==='cpu'||k==='gpu'){el.maxLength=72;el.pattern='[\\p{L}\\p{N} \\(\\)®™+.,_\\-]{1,72}'}
    else {el.type='number';el.step='any';el.min=0;el.max=1048576}
    el.value=initial[k]??''
   }
   function os(){for(const k of ['gpu','vramTotal','freeVram'])fields[k].parentElement.hidden=fields.os.value==='mac'}
   on(fields.os,'change',os);os()
   const check=(text,checked)=>{
    const lab=node(panel,'label','','help-mode'),box=node(lab,'input')
    box.type='checkbox';box.checked=checked;node(lab,'span',text);return box
   }
   const active=check(ai[14],!!profile.busy)
   const include=check(ai[10],useSpecs);include.id='spec-include'
   const state=()=>{summary.textContent=(include.checked?'✓ ':'')+ai[10]}
   on(include,'change',state);state()
   for(const el of Object.values(fields))on(el,'input',()=>{include.checked=true;state()})
   on(active,'change',()=>{include.checked=true;state()})
   return ()=>{
    useSpecs=include.checked
    if(!useSpecs){profile={};return {}}
    const next={}
    for(const [k,el] of Object.entries(fields)){
     if(el.parentElement.hidden||!el.value.trim())continue
     el.setCustomValidity('')
     if(!el.checkValidity()){panel.open=true;el.reportValidity();return null}
     next[k]=el.type==='number'?Number(el.value):el.value.trim()
    }
    for(const [a,b] of [['freeRam','ramTotal'],['freeVram','vramTotal']]){
     if(next[a]>next[b]){panel.open=true;fields[a].setCustomValidity(ai[17]);fields[a].reportValidity();return null}
    }
    if(active.checked)next.busy=true
    return profile=next
   }
 }
 let readDevice
 function transcript(){
   answer.replaceChildren();nav.replaceChildren()
   dialog.classList.add('talking')
   for(const t of turns){
    node(answer,'div',t.q,'user-line')
    node(answer,'small',t.note,'ai-state')
    node(answer,'p',t.text)
   }
 }
 function conversation(question,out,sources){
   const t={q:question,note:ai[3],text:out.answer}
   if(out.diagnosis)Object.assign(t,{issue:out.diagnosis.issue,step:out.diagnosis.step})
   if(t.issue==='solved'){turns=[];profile={};useSpecs=false}
   if(useSpecs&&out.diagnosis)for(const k of ['freeRam','freeVram','diskFree']){
    const v=out.diagnosis.facts?.[k]
    if(typeof v==='number'&&k in profile)profile[k]=v
   }
   turns=[...turns.slice(-4),t]
   transcript()
   const a=node(answer,'a',ai[6]+' ↗','ask-link');a.href=sources[0].url;on(a,'click',()=>dialog.close())
   readDevice=hardware()
   form.hidden=false;input.placeholder=ai[15]
   button(l[11],()=>contact(sources[0].q),'ask-choice')
   button(ai[16],home,'ask-contact')
   const body=$('.support-body')
   body.scrollTop=body.scrollHeight
   input.focus({preventScroll:true})
 }
 function askMode(){
   if(location.protocol!=='https:')return
   const label=node(answer,'label','','help-mode')
   const toggle=node(label,'input');toggle.type='checkbox';toggle.id='help-ai';toggle.checked=enabled
   node(label,'strong',ai[0]+(loopback?' · '+ai[9]:''))
   const privacy=node(answer,'small',enabled?ai[1]:l[2])
   readDevice=hardware()
   const spec=answer.querySelector('.support-spec')
   spec.hidden=!enabled
   if(enabled)privacy.textContent=T[19]+' '+ai[1]
   on(toggle,'change',()=>{enabled=toggle.checked;privacy.textContent=enabled?T[19]+' '+ai[1]:l[2];if(!enabled)resetChat();spec.hidden=!enabled})
 }
 let enabled=location.protocol==='https:'
 async function ask(question,hit){
   lastQuestion=question
   if(!enabled||hit?.id==='human'){respond(hit);return}
   if(/(?:\b(?:sk-|mn-[lw]1\.|ghp_|github_pat_|bearer\s+)\S+|[\w.+-]+@[\w.-]+\.[a-z]{2,}|[a-z]:[\\/]|\/(?:users|home)\/|\b1[3-9]\d{9}\b|(?:password|token|api[_ -]?key|密码|密钥)\s*[=:：]\s*\S+)/i.test(question)){
    start(ai[5]);button(l[22],home,'ask-contact');return
   }
   const device=readDevice?.()
   if(device===null){input.value=question;return}
   const prior=turns.slice(-4).map(({q,issue,step})=>({q,issue,step}))
   abort?.abort()
   const task=abort=new AbortController()
   const timer=setTimeout(()=>task.abort(),33000)
   transcript();node(answer,'div',question,'user-line');node(answer,'small',ai[2],'ai-wait')
   form.hidden=true;$('.support-body').scrollTop=$('.support-body').scrollHeight;answer.setAttribute('aria-busy','true')
   button(l[16],()=>{abort=null;task.abort();home()},'ask-contact')
   try{
    const res=await supportRequest(api,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',signal:task.signal,body:JSON.stringify({lang:root.lang,question,version:revision,history:prior,device})})
    if(res.status===422&&dialog.open&&abort===task){start(ai[5]);button(l[22],home,'ask-contact');return}
    if(!res.ok)throw Error('support')
    const out=await res.json()
    if(abort!==task||!dialog.open)return
    if(out.version!==revision)throw Error('revision')
    if(out.kind==='human'){contact();return}
    if(out.kind==='unknown'){respond(null,ai[8]);return}
    const sources=out.ids.map(doc)
    if(out.kind!=='ai'||!sources.length||sources.some(x=>!x)||typeof out.answer!=='string'||!out.answer)throw Error('offline')
    conversation(question,out,sources)
   }catch{if(abort===task&&dialog.open)respond(hit,ai[4])}
   finally{clearTimeout(timer);if(!abort||abort===task)answer.removeAttribute('aria-busy')}
 }
 function topics(){
   for(const id of ['hardware','load','cost','trial'])button(doc(id).q,()=>ask(doc(id).q,doc(id)),'ask-choice')
   button(T[0],()=>contact(),'ask-choice');button(T[1],myTickets,'ask-contact')
 }
 function home(){
   lastQuestion=''
   resetChat()
   input.value=''
   start(l[1]);askMode();form.hidden=false;topics()
 }
 const phrases={
 'zh-CN':'提交工单|我的工单|使用查询码|使用帮助|故障反馈|功能建议|提交后将保存问题、分类和语言，供云端 AI 与客服跟进。本浏览器会记住查询码。请勿填写密码或私人信息。|确认提交|待处理|客服已回复|已解决|补充说明|查询码仅限本人使用，请保存。任何拿到它的人都能查看这张工单。|复制查询码|刷新进度|确认解决|未能提交或读取，请检查网络与查询码。|你|技术支持|使用服务端本地模型。|取回工单|重新打开',
 'zh-TW':'提交工單|我的工單|使用查詢碼|使用說明|故障回報|功能建議|僅儲存下方文字與語言供客服跟進。請勿填入密碼或個資。|確認提交|待處理|客服已回覆|已解決|補充說明|請保存查詢碼並保密，持有者可讀取此工單。|複製查詢碼|重新整理|確認解決|請檢查網路或查詢碼。|你|技術支援|使用伺服器端本機模型。|取回工單|重新開啟',
 en:'Submit a ticket|My tickets|Use a recovery code|Help|Report a bug|Feature request|Only this text and your language are saved for support. Leave out secrets and personal details.|Submit|Open|Support replied|Resolved|Send follow-up|Keep the code private. Anyone with it can read this ticket.|Copy private code|Refresh|Mark resolved|Check the connection or recovery code and retry.|You|Support|Uses a model on our server.|Retrieve ticket|Reopen',
 de:'Ticket erstellen|Meine Tickets|Zugriffscode|Hilfe|Fehler|Vorschlag|Gespeichert werden nur Text und Sprache. Keine privaten Daten eingeben.|Absenden|Offen|Beantwortet|Gelöst|Ergänzen|Zugriffscode geheim halten. Er ermöglicht das Lesen des Tickets.|Code kopieren|Aktualisieren|Als gelöst markieren|Verbindung und Code prüfen.|Du|Support|Modell auf unserem Server.|Ticket abrufen|Wieder öffnen',
 fr:'Créer un ticket|Mes tickets|Code privé|Aide|Signaler un bug|Suggestion|Seuls le texte et la langue sont conservés. Aucune donnée privée.|Envoyer|Ouvert|Réponse reçue|Résolu|Compléter|Gardez le code secret. Il donne accès au ticket.|Copier le code|Actualiser|Marquer résolu|Vérifiez la connexion et le code.|Vous|Support|Modèle sur notre serveur.|Retrouver le ticket|Rouvrir',
 es:'Crear ticket|Mis tickets|Código privado|Ayuda|Error|Sugerencia|Solo se guardan el texto y el idioma. No incluyas datos privados.|Enviar|Abierto|Respondido|Resuelto|Añadir detalles|Guarda el código en secreto. Permite leer el ticket.|Copiar código|Actualizar|Marcar resuelto|Revisa la conexión y el código.|Tú|Soporte|Modelo en nuestro servidor.|Recuperar ticket|Reabrir',
 pt:'Criar chamado|Meus chamados|Código privado|Ajuda|Erro|Sugestão|Só guardamos o texto e o idioma. Não inclua dados privados.|Enviar|Aberto|Respondido|Resolvido|Complementar|Guarde o código em segredo. Ele permite ler o chamado.|Copiar código|Atualizar|Marcar resolvido|Verifique a conexão e o código.|Você|Suporte|Modelo no nosso servidor.|Recuperar chamado|Reabrir',
 ja:'チケットを作成|マイチケット|照会コード|使い方|不具合|機能の要望|本文と言語のみ保存します。個人情報は入力しないでください。|送信|対応待ち|返信あり|解決済み|追記|コードで内容を閲覧できます。第三者に教えないでください。|コードをコピー|更新|解決にする|接続とコードをご確認ください。|あなた|サポート|当社サーバーのモデルを利用します。|チケットを取得|再開',
 ko:'문의 등록|내 문의|조회 코드|이용 안내|오류 신고|기능 제안|내용과 언어만 저장합니다. 개인정보를 제외해 주세요.|제출|처리 중|답변 완료|해결됨|추가 문의|코드로 문의 내용을 볼 수 있습니다. 타인에게 공유하지 마세요.|코드 복사|새로 고침|해결 완료|연결과 코드를 확인하세요.|나|고객 지원|서버의 모델을 사용합니다.|문의 조회|다시 열기'
 }
 const T=(phrases[root.lang]||phrases.en).split('|');T[19]=({"zh-CN":"问题将发送到云端客服。工单查询码会保存在本浏览器，请勿在公用设备提交。","zh-TW":"問題將傳至雲端客服。請保管好工單查詢碼。","en":"Questions go to our cloud support service.","ko":"질문은 클라우드 지원 서비스로 전송됩니다.","ja":"質問はクラウドサポートへ送信されます。","es":"La consulta se envía al soporte en la nube.","de":"Die Frage wird an unseren Cloud-Support gesendet.","fr":"Question transmise au support en ligne.","pt":"A pergunta é enviada ao suporte na nuvem."})[root.lang]
 const storeName='sm.tickets.1'
 let saved=[],lastQuestion=''
 try{saved=JSON.parse(localStorage.getItem(storeName)||'[]').filter(e=>/^[0-9a-f]{64}$/.test(e.key)&&Number.isInteger(e.id))}catch{}
 function remember(key,id){
  saved=[{key,id},...saved.filter(x=>x.key!==key)].slice(0,25)
  try{localStorage.setItem(storeName,JSON.stringify(saved))}catch{}
 }
 function action(title,op,params,done,style='ask-choice'){
  const feedback=node(answer,'small','','ticket-error')
  feedback.setAttribute('role','alert')
  const b=button(title,async()=>{
   if(b.disabled)return
   const body=params()
   if(!body)return
   b.disabled=true
   feedback.textContent=''
   try{
    const r=await supportRequest('https://slashmoon-desk.pages.dev/api/tickets/'+op,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(26000),body:JSON.stringify(body)})
    if(!r.ok)throw r.status
    const data=await r.json()
    if(!Number.isInteger(data.id))throw Error()
    remember(body.key,data.id)
    if(dialog.open&&b.isConnected)done(data,body.key)
   }catch(e){feedback.textContent=e===422?ai[5]:T[16];feedback.scrollIntoView({block:'nearest'})}
   finally{b.disabled=false}
  },style)
  return b
 }
 function editor(label,initial=''){
  const text=node(answer,'textarea')
  text.value=initial;text.spellcheck=false;text.maxLength=1800;text.required=true
  text.placeholder=label;text.setAttribute('aria-label',label)
  return text
 }
 function contact(topic){if(location.protocol!=='https:'){location.assign('https://support.slashmoon.com/desk/');return}
  const summary=turns.length?turns.slice(-3).map(t=>t.q).join('\n'):lastQuestion||topic||''
  resetChat();start(T[0])
  const type=node(answer,'select','','ticket-type')
  type.setAttribute('aria-label',T[0])
  ;['help','bug','request'].forEach((v,i)=>node(type,'option',T[i+3]).value=v)
  const text=editor(l[18],summary)
  node(answer,'small',T[6])
  const key=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('')
  action(T[7],'create',()=>text.reportValidity()&&{key,lang:root.lang,text:text.value,category:type.value,consent:true},showTicket,'ticket-send')
  button(T[1],myTickets,'ask-choice')
  if(dialog.dataset.contact){
   const a=node(nav,'a',l[23]+' ↗','ask-contact')
   a.href=dialog.dataset.contact;a.target='_blank';a.rel='noopener noreferrer'
  }
  button(l[16],home,'ask-contact')
 }
 function myTickets(){if(location.protocol!=='https:'){location.assign('https://support.slashmoon.com/desk/');return}
  resetChat();start(T[1])
  const code=node(answer,'input','','ticket-type')
  code.type='password';code.placeholder=T[2];code.autocomplete='off';code.maxLength=64;code.required=true;code.pattern='[0-9a-f]{64}'
  code.setAttribute('aria-label',T[2])
  action(T[20],'get',()=>code.reportValidity()&&{key:code.value},showTicket)
  for(const {id,key} of saved)action('SM-'+id,'get',()=>({key}),showTicket)
  button(l[16],home,'ask-contact')
 }
 function showTicket(row,key){
  resetChat()
  start('SM-'+row.id+'  ·  '+({open:T[8],waiting:T[9],resolved:T[10]})[row.state])
  for(const m of row.messages){
   node(answer,'small',(m.side==='support'?T[18]:m.side==='ai'?ai[3]:m.side==='faq'?T[18]+' · FAQ':T[17])+' · '+new Date(m.at).toLocaleString(root.lang),'ai-state')
   node(answer,'p',m.body,'ticket-line')
  }
  const text=editor(T[11])
  if(row.state==='open'&&row.messages.at(-1)?.side==='customer'){
   const notice=node(answer,'small',ai[2],'ai-wait')
   let tries=0
   const refresh=async()=>{
    if(!dialog.open||!text.isConnected||text.value||++tries>22){notice.remove();return}
    try{
     const r=await supportRequest('https://slashmoon-desk.pages.dev/api/tickets/get',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key}),credentials:'omit',redirect:'error',signal:AbortSignal.timeout(5000)})
     if(!r.ok){notice.textContent=T[16];return}
     const updated=await r.json()
     if(updated.messages.length>row.messages.length&&text.isConnected&&!text.value&&dialog.open){showTicket(updated,key);return}
    }catch{}
    setTimeout(refresh,1700)
   }
   setTimeout(refresh,1200)
  }
  const nonce=crypto.randomUUID()
  action(row.state==='resolved'?T[21]:T[11],'reply',()=>text.reportValidity()&&{key,text:text.value,nonce},showTicket,'ticket-send')
  node(answer,'small',T[12])
  const copy=button(T[13],async()=>{
   try{await navigator.clipboard.writeText(key);copy.textContent=l[15]}
   catch{const c=node(answer,'input','','ticket-type');c.value=key;c.readOnly=true;c.select()}
  },'ask-choice')
  action(T[14],'get',()=>({key}),showTicket)
  if(row.state!=='resolved')action(T[15],'resolve',()=>({key}),showTicket)
  button(T[1],myTickets,'ask-contact')
  button(l[16],home,'ask-contact')
 }

 function respond(row,note,sources=[]){
   resetChat()
   if(row?.id==='human'){contact();return}
   if(!row){start(note||l[9]);askMode();form.hidden=false;topics();return}
   start(row.q);if(note)node(answer,'small',note,'ai-state');node(answer,'p',row.answer)
   const a=node(answer,'a',(row.id==='hardware'?l[25]:l[10])+' ↗','ask-link')
   a.href=row.url
   on(a,'click',()=>dialog.close())
   for(const other of sources.slice(1)){
    if(other.url===row.url)continue
    const link=node(answer,'a',other.q+' ↗','ask-link')
    link.href=other.url;on(link,'click',()=>dialog.close())
   }
   button(l[11],()=>contact(row.q),'ask-choice')
   button(l[22],home,'ask-contact')
 }
 on(form,'submit',e=>{
  e.preventDefault()
  if(input.value.trim()&&!form.hidden){const q=input.value.trim();input.value='';ask(q,find(q))}
 })
 function openHelp(){
   if(dialog.open)return
   home();dialog.showModal()
   if(innerWidth>760)input.focus()
 }
 all('.ask-open').forEach(b=>on(b,'click',openHelp))
 function deepLink(){if(location.hash==='#help')openHelp()}
 on(window,'hashchange',deepLink);deepLink()
 on($('.ask-close'),'click',()=>dialog.close())
 on(dialog,'close',()=>{lastQuestion='';resetChat();readDevice=null;abort?.abort();abort=null;if(location.hash==='#help')history.replaceState(null,'',location.pathname+location.search);answer.replaceChildren();nav.replaceChildren();input.value=''})
 on(dialog,'click',e=>{
  if(e.target!==dialog)return
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 })
})()

;
'use strict'
;(()=>{
 const small=matchMedia('(max-width:980px)')
 const fitLabels={'zh-CN':'按配置选模型','zh-TW':'依規格選模型',en:'Find a model',ja:'モデルを選ぶ',ko:'모델 찾기',de:'Modell finden',es:'Elegir modelo',fr:'Quel modèle ?',pt:'Ver modelos'}
 for(const entry of all('.finish a[href="#planner"]')){
   const normal=entry.textContent
   const adapt=()=>entry.textContent=small.matches?(fitLabels[root.lang]||normal):normal
   on(small,'change',adapt)
   adapt()
 }
 const shade=document.createElement('div')
 shade.className='menu-shade';shade.hidden=true
 document.body.append(shade)
 for(const a of all('.hero a[href="#planner"],.finish a[href="#planner"]'))on(a,'click',e=>{
   if(!small.matches||e.metaKey||e.ctrlKey||!$('#planner'))return
   e.preventDefault()
   if(location.hash!=='#planner')history.pushState(null,'','#planner')
   const planner=$('#planner')
   planner.scrollIntoView({block:'start',behavior:'instant'})
   planner.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
   short(planner.querySelector('.estimate'),[{opacity:.7,transform:'translateY(8px)'},{opacity:1,transform:'none'}],300)
 })
 const icon=burger.querySelector('path'),original=icon.getAttribute('d')
 const menuState=()=>{
   const open=small.matches&&(!langs.hidden||links.classList.contains('open'))
   shade.hidden=!open
   root.classList.toggle('menu-visible',open)
   icon.setAttribute('d',links.classList.contains('open')?'M6 6l12 12M18 6L6 18':original)
   for(const node of all('main,footer,button.floating-help'))node.inert=open
 }
 new MutationObserver(menuState).observe(document.querySelector('header'),{attributes:true,subtree:true,attributeFilter:['aria-expanded']})
 on(window,'pageshow',e=>{if(e.persisted)menus()})
 menuState()
 on(small,'change',()=>{menus();menuState()})
 on(document,'focusin',e=>{if(!shade.hidden&&!e.target.closest('header'))menus()})
 // Scroll direction controls the floating help button, never the site navigation.
 let protect
 function protectControls(){
   protect?.disconnect()
   root.classList.remove('keep-clear')
   if(!small.matches)return
   const busy=new Set()
   protect=new IntersectionObserver(rows=>{
     for(const row of rows)row.isIntersecting?busy.add(row.target):busy.delete(row.target)
     root.classList.toggle('keep-clear',busy.size>0)
   },{rootMargin:'-'+Math.max(0,innerHeight-100)+'px 0px 0px 0px'})
   for(const el of all('.hero .intro .actions,.projector,#machine button[type=submit],#setup-film'))protect.observe(el)
 }
 protectControls()
 on(window,'resize',protectControls)
 let y=scrollY
 on(window,'scroll',()=>{
   if(Math.abs(scrollY-y)<12)return
   root.classList.toggle('reading-down',small.matches&&scrollY>y&&scrollY>90&&scrollY+innerHeight<root.scrollHeight-50)
   y=scrollY
 })
 const dialog=$('.camp-light')
 if(dialog){
   for(const btn of all('.camp [data-view]'))btn.addEventListener('click',()=>{
     const img=dialog.querySelector('img')
     if(btn.dataset.view==='still'&&!img.hasAttribute('src'))img.src=img.dataset.src
   },true)
 }
 const strip='.filter .tabs,.sample-tabs,.use-cases'
 for(const group of all(strip))on(group,'click',e=>{
   const b=e.target.closest('button')
   if(!b||!small.matches||group.scrollWidth<=group.clientWidth)return
   group.scrollBy({left:b.getBoundingClientRect().left-group.getBoundingClientRect().left+(b.clientWidth-group.clientWidth)/2,behavior:reduced?'instant':'smooth'})
 })
 function swipe(el,buttons,attr){
   if(!el)return
   let origin,consumed=false
   el.addEventListener('touchstart',e=>{
     consumed=false
     origin=small.matches&&e.touches.length===1&&!e.target.closest('input,a,.transport,.sample-clip,.copy-text')?e.touches[0]:null
   },{passive:true})
   el.addEventListener('touchcancel',()=>origin=null,{passive:true})
   el.addEventListener('touchend',e=>{
     if(!origin||!e.changedTouches.length)return
     const last=e.changedTouches[0],dx=last.clientX-origin.clientX,dy=last.clientY-origin.clientY
     origin=null
     if(Math.abs(dx)<50||Math.abs(dx)<Math.abs(dy)*1.65)return
     consumed=true
     const current=buttons.findIndex(b=>b.getAttribute(attr)==='true')
     const next=buttons[current+(dx<0?1:-1)]
     if(!next)return
     next.click()
     const pane=el.matches('.sample-panel')?$('.sample-panel:not([hidden])'):el
     short(pane,[{transform:'translateX('+(dx<0?18:-18)+'px)',opacity:.67},{transform:'none',opacity:1}],300)
   },{passive:true})
   el.addEventListener('click',e=>{if(consumed&&e.isTrusted){e.preventDefault();e.stopImmediatePropagation();consumed=false}},true)
 }
 all('.sample-panel').forEach(el=>swipe(el,all('.sample-tabs button'),'aria-pressed'))
 const chapters=all('.reel-steps button')
 if(chapters.length){
   const names={'zh-CN':'规划 写作 生图 视频 音乐','zh-TW':'規劃 寫作 生圖 影片 音樂',en:'Plan Write Image Video Music',ja:'計画 執筆 画像 動画 音楽',ko:'계획 작성 이미지 영상 음악',fr:'Plan Texte Image Vidéo Son',de:'Plan Text Bild Video Musik',es:'Plan Texto Imagen Vídeo Audio',pt:'Plano Texto Imagem Vídeo Som'}[root.lang].split(' ')
   const caption=document.createElement('div')
   caption.className='reel-caption'
   $('.reel-steps').after(caption)
   const update=()=>{
     const b=chapters.find(el=>el.getAttribute('aria-current')==='true')
     if(!b)return
     const title=document.createElement('strong')
     title.textContent=b.querySelector('span').firstChild.textContent
     caption.replaceChildren(title,b.querySelector('small').textContent)
   }
   const observe=new MutationObserver(update)
   chapters.forEach((el,i)=>{
     el.querySelector('b').dataset.label=names[i]
     observe.observe(el,{subtree:true,attributes:true,attributeFilter:['aria-current'],childList:true})
   })
   update()
   swipe($('.projector'),chapters,'aria-current')
 }
 document.dispatchEvent(new Event("molidesk:ready"))
})()
