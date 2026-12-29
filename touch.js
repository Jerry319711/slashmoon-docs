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
