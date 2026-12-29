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
 reduced=setting?setting==='off':systemMotion.matches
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
