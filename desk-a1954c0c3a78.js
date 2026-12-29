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
/* Local estimates only. Catalog sizes are bytes. RAM and disk counts are binary GB.
   A conservative full load on one device, never the sum of multiple GPUs. */
(function(global){
const GiB=2**30
function estimate(weights,{os='win',ram,vram,disk,goal=0}){
 const unified=os==='mac'
 if(![ram,vram,disk].every(v=>Number.isFinite(v)&&v<=1048576)||ram<=0||disk<=0||vram<0)return {error:'invalid'}
 const system=unified?Math.min(ram-3,ram*.75):ram-Math.max(2,Math.min(16,ram*.18))
 const valid=[]
 for(const m of weights){
  const size=m.bytes/GiB
  const storage=Math.ceil((size*1.15+2)*10)/10
  const reserve=Math.max(2,size*.25)
  const gpu=!unified&&vram>=size+reserve
  const limit=gpu?Math.min(system,vram):system
  if(!gpu&&!unified&&(size>3||(ram<12&&size>1)))continue
  if(limit<size+reserve)continue
  const ctx=[32768,16384,8192,4096,2048].find(n=>n<=(m.cap||8192)&&
    n<=(gpu||unified?32768:16384)&&size+1+(m.kv?m.kv*1.25:256*1024)*n/GiB<=limit)
  if(!ctx)continue
  const need=Math.max(size+reserve,size+1+(m.kv?m.kv*1.25:256*1024)*ctx/GiB)
  const power=unified?'Metal':gpu?'Vulkan':'CPU'
  const priority=goal===1?Math.min(2,m.params):goal===2?m.params:Math.min(35,m.params)
  const tier=goal===2?m.q.includes('Q8')?3:m.q.includes('Q6')?2:1:0
  const score=[priority,tier,goal===1?-size:0,m.source!=='pool'?1:0,goal===0&&m.params<=35?1:0,-size]
  valid.push({...m,gpu,power,size,storage,limit,ctx,need,score})
 }
 if(!valid.length)return {error:'ram'}
 const fits=valid.filter(m=>m.storage<=disk)
 if(!fits.length)return {error:'disk',min:Math.min(...valid.map(m=>m.storage))}
 fits.sort((a,b)=>{for(let i=0;i<a.score.length;i++){const d=b.score[i]-a.score[i];if(d)return d}return 0})
 return {fits}
}
global.estimate=estimate
})(typeof window==='undefined'?module.exports:window)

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
/* Match known Windows release recipes, otherwise show capacity-only results.
   The table contains no local machine identity or paths. */
(function(global){
const GiB=2**30
const nvidia={
 '2060':[6,12],'2070':[8],'2080':[8],'2080ti':[11],
 '3050':[6,8],'3060':[8,12],'3060ti':[8],'3070':[8],'3070ti':[8],'3080':[10,12],'3080ti':[12],'3090':[24],'3090ti':[24],
 '4060':[8],'4060ti':[8,16],'4070':[12],'4070super':[12],'4070ti':[12],'4070tisuper':[16],'4080':[16],'4080super':[16],'4090':[24],
 '5050':[8],'5060':[8],'5060ti':[8,16],'5070':[12],'5070ti':[16],'5080':[16],'5090':[32],'5090d':[24,32]}
function gpuKind(str){
 const s=str.toLowerCase().replace(/\s|®|™|[-_]/g,'')
 if(/^(?:none|keine|ninguna|aucune|nenhuma|cpu|cpuonly|igpu|无独显|无|無|無獨顯|なし|없음|0|集显|集成显卡|核显|inteluhd.*|inteliris.*)$/.test(s))return {none:true,allowed:[0]}
 const num=s.match(/^(?:nvidia)?(?:geforce)?(?:rtx)?(\d{4}(?:ti)?(?:super|d)?)(?:\d+g[b]?)?$/)?.[1]
 if(num&&Object.hasOwn(nvidia,num))return {allowed:nvidia[num],route:num.startsWith('50')?'12.0':num.startsWith('40')?'8.9':'',known:true}
 const rx=s.match(/^(?:amd)?(?:radeon)?rx([679]\d{3}(?:xtx?|gre)?)$/)?.[1]
 const cards={'6600':[8],'6600xt':[8],'6700xt':[12],'6800':[16],'6800xt':[16],'6900xt':[16],'7600':[8],'7600xt':[16],'7700xt':[12],'7800xt':[16],'7900xt':[20],'7900xtx':[24],'9070xt':[16],'9070':[16],'9060xt':[8,16]}
 if(rx&&cards[rx])return {known:true,allowed:cards[rx],amd:true}
 if(rx)return {amd:true}
 return {}
}
// Memory options are the union across machines and chip variants, not every SKU.
const apple={
 'M1':[8,16],'M1 Pro':[16,32],'M1 Max':[32,64],'M1 Ultra':[64,128],
 'M2':[8,16,24],'M2 Pro':[16,32],'M2 Max':[32,64,96],'M2 Ultra':[64,128,192],
 'M3':[8,16,24],'M3 Pro':[18,36],'M3 Max':[36,48,64,96,128],'M3 Ultra':[96,256,512],
 'M4':[16,24,32],'M4 Pro':[24,48,64],'M4 Max':[36,48,64,128],
 'M5':[16,24,32],'M5 Pro':[24,48,64],'M5 Max':[36,48,64,128],'M5 Ultra':[96,256,512],
 'M6':[16,24,32],'A18 Pro':[8]
}
function chip(text){
 const clean=text.normalize('NFKC').trim().replace(/^(?:apple\s*)?(?:mac\s*(?:book\s*(?:air|pro|neo)|studio|mini|pro)|imac)?\s*(?:apple\s*)?/i,'').replace(/[\s_-]/g,'').toLowerCase()
 return Object.keys(apple).find(k=>k.replace(' ','').toLowerCase()===clean)
}
// Independent, read-only reference sizes in decimal GB from repository file trees.
// MLX references never enter the Windows installer catalog or claim device verification.
const mlx=[
 ['Qwen3.5 4B',4,3.06],['Qwen3.5 9B',9,5.98],
 ['gpt-oss 20B',20,12.1,'gpt-oss-20b-MXFP4-Q8','MXFP4-Q8'],
 ['Qwen3.5 9B',9,10.5,'Qwen3.5-9B-8bit','8-bit'],
 ['Qwen3.8 27B',27,16.1],['Qwen3.8 27B',27,29.5,'Qwen3.8-27B-8bit','8-bit'],
 ['Qwen3.6 35B-A3B',35,20.4],['Qwen3.6 35B-A3B',35,37.7,'Qwen3.6-35B-A3B-8bit','8-bit'],
 ['Qwen4 35B-A3B',35,32.2],
 ['Gemma 4 26B-A4B',26,15.4,'gemma-4-26b-a4b-it-4bit'],
 ['Glimmer 1.5 30B',30,20.6,'Muse-Glimmer-1.5-30B-oQ4e','oQ4e'],
 ['Glimmer 1.5 30B',30,19.5,'Muse-Glimmer-1.5-30B-MLX-4bit'],
 ['Glimmer 1.5 30B',30,33.44,'Veedy/Muse-Glimmer-1.5-30B-MLX-8bit','8-bit'],
 ['Qwen3.5 122B-A10B',122,131,'Qwen3.5-122B-A10B-8bit','8-bit'],
 ['Qwen3.5 397B-A17B',397,323,'Qwen3.5-397B-A17B-6bit','6-bit'],
 ['Qwen3.5 122B-A10B',122,69.6],['Qwen3.5 397B-A17B',397,224]
].map(([name,params,gb,id,q])=>({name,params,bytes:Math.ceil(gb*1e9),q:q||'4-bit',source:'mlx',
 repo:id?.includes('/')?id:'mlx-community/'+(id||name.replace(' ','-')+'-4bit'),site:'hf',cap:32768,kv:256*1024}))
const identity=name=>name.toLowerCase().replace(/[\s_-]/g,'')
// Compare current generations first. Earlier Qwen3 Next is still usable as an offline fallback.
const legacy=f=>/^Qwen3 Next\b/i.test(f.name)
const sortRows=(a,b)=>Number(legacy(a))-Number(legacy(b))||b.rank-a.rank||a.size-b.size
function alternatives(rows){
 const first=rows[0], seen=new Set([identity(first.name)]), out=[]
 for(const row of rows.slice(1)){
   const id=identity(row.name)
   if(legacy(row)||seen.has(id)||!first.power.endsWith('CPU')&&row.power.endsWith('CPU'))continue
   if(row.name.includes('35B-A3B')&&[first,...out].some(f=>f.name.includes('35B-A3B')))continue
   if(row.size<Math.min(first.size*.23,16)&&out.length>=1)continue
   out.push(row);seen.add(id)
   if(out.length===3)break
 }
 return out
}
// Only add known chat families from an authenticated feed. Never render upstream strings as HTML.
const families=[
 ['unsloth/Qwen3.5-2B-GGUF','Qwen3.5 2B',2],['unsloth/Qwen3.5-4B-GGUF','Qwen3.5 4B',4],
 ['unsloth/Qwen3.5-9B-GGUF','Qwen3.5 9B',9],['unsloth/Qwen3.5-35B-A3B-GGUF','Qwen3.5 35B-A3B',35],
 ['unsloth/Qwen3.6-35B-A3B-GGUF','Qwen3.6 35B-A3B',35],
 ['unsloth/Qwen3.8-27B-GGUF','Qwen3.8 27B',27],['unsloth/gemma-4-26B-A4B-it-GGUF','Gemma 4 26B-A4B',26],
 ['unsloth/gemma-4-E4B-it-GGUF','Gemma 4 E4B',4],
 ['unsloth/Muse-Glimmer-1.5-30B-GGUF','Glimmer 1.5 30B',30],
 ['Qwen/Qwen3-Next-80B-A3B-Instruct-GGUF','Qwen3 Next 80B-A3B',80],
 ['unsloth/Qwen3-Coder-30B-A3B-Instruct-GGUF','Qwen3 Coder 30B-A3B',30]
]
function shortlist(weights,live,current){
 const out=weights.filter(f=>current(f.sha)),seen=new Set(out.map(f=>f.sha))
 for(const row of live?.pool||[]){
  const f=row.file, family=families.find(([repo])=>repo===f?.repo)
  if(!family||row.kind!=='weight'||row.status!=='active'||!current(f.sha)||seen.has(f.sha)||
     !/^[0-9a-f]{64}$/.test(f.sha)||!Number.isSafeInteger(f.size)||f.size<=0||!['hf','ms'].includes(f.site)||
     !/^(?:Q[45]_K_M|Q6_K|Q8_0|IQ4_XS)$/.test(row.version)||!/^[\w.-]+\.gguf$/i.test(f.file)||
     /mmproj|projector|embed|vision|-of-/i.test(f.file)||!f.file.endsWith('-'+row.version+'.gguf'))continue
  const [repo,name,params]=family
  out.push({name,params,bytes:f.size,q:(f.file.includes('-UD-')?'UD-':'')+row.version,repo,site:f.site,sha:f.sha,source:'pool'})
  seen.add(f.sha)
 }
 return out
}
function score(f,chipName){
 // Prefer a viable quantization and a useful context. Do not treat this as a speed benchmark.
 const tier=/Ultra|Max/.test(chipName)?2:/Pro/.test(chipName)?1:0
 const moe=/A\d+B|gpt-oss/.test(f.name)
 const quant=/[68]-bit/.test(f.q)?4:/Q8|Q6/.test(f.q)?2:/IQ4/.test(f.q)?-6:0
 // A parameter count is not a task score. Cap the size bonus within each class.
 const scale=Math.log2(Math.min(f.params,35))*12+(f.params>=100?12:0)+(f.params>=300?14:0)
 // Keep a very tight fit as an alternative when a comfortable option exists.
 const pressure=Math.max(0,((f.size+Math.max(2,f.size*.25))/f.limit-.95)/.05)*12
 return scale - pressure + (f.source==='mlx'?5:0) + (moe?4-tier:0) + quant +
   (/^Qwen4/.test(f.name)?13:/^Qwen3[.]8/.test(f.name)?9:/Glimmer 1\.5/.test(f.name)?7:/^Qwen3[.]|^Gemma 4|Glimmer/.test(f.name)?6:0) +
   Math.log2(f.ctx/4096)*2 - 8*f.need/f.limit - (f.params>14&&!moe&&tier===0?3:0) -
   (/Coder/.test(f.name)?5:0)
}
function match(data,{os,cpu,ram,gpu,vram}){
 const {recipes:r,weights}=data
 const mac=os==='mac',g=gpuKind(gpu||'')
 if(!cpu||(!/[a-z]/i.test(cpu)&&!/^(?:1[0-4]\d{3}|[4-9]\d{3})$/.test(cpu))||!/[0-9]/.test(cpu)||!ram)return {error:6}
 const silicon=mac?chip(cpu):''
 if(mac&&!silicon)return {error:36}
 if(mac&&!apple[silicon].includes(ram))return {error:39,allowed:apple[silicon]}
 if(mac)vram=0
 if(!mac&&(!gpu||vram===null||(!g.none&&!vram)))return {error:7}
 if(!mac&&g.allowed&&!g.allowed.includes(vram))return {error:8}
 if(!Number.isInteger(ram)||ram<1||ram>1048576||!Number.isInteger(vram)||vram<0||vram>1048576)return {error:21}
 const c=cpu.toLowerCase().replace(/[ -]/g,'')
 const fast=/^1[0-4]\d{3}$|^([5-9]\d{3})$|i[3579](?:1[0-4]\d{3}|[89][78]00)|i[579]9[789]00|(?:ryzen|^r)[579](?:[2-9]\d{3})|ultra[579]\d{3}|^m[1-9]/.test(c)
 const unsupported=/snapdragon|arm64|aarch64/i.test(c)
 if(!mac&&unsupported)return {error:19}
 const className=fast?'large':'small'
 const rid=r.ram.findLastIndex(n=>n<=ram)
 const vid=mac?0:r.vram.findLastIndex(n=>n<=vram)
 const table=(name,col)=>rid<0?[]:r.sets[r.routes[name][rid][col]]
 const native=!data.expired&&os==='win'&&g.route&&vram>=16?table(g.route,Number(vram>=22)).filter(([id])=>fast||!['qwen4','mistral5'].includes(id)):[]
 const exact=os==='win'&&(g.known||g.none)
 const client=os==='win'?table(className,vid):[]
 const live=data.expired?null:data.live
 const revoked=new Set(live?.retired||[])
 const active=new Set(live?.pool.filter(w=>w.kind==='weight'&&w.status==='active'&&!revoked.has(w.id)&&!revoked.has(w.file?.sha)).map(w=>w.file?.sha).filter(Boolean)||[])
 const current=sha=>!live||active.has(sha)
 const allowed=([id,key])=>{
  if(!live)return true
  if(live.retired.some(h=>h===r.names[id].sha||h.startsWith(id)))return false
  if(key==='basalt'||key==='strata'){
   if(live.ci.matrix.some(entry=>entry.recipe===id&&entry.engine===key&&['retired','quarantine'].includes(entry.state)))return false
   const e=live.ci.engines?.[key]
   return e?.state==='verified'&&Date.now()/1000-e.checked<604800&&live.ci.matrix.some(entry=>entry.recipe===id&&entry.sha===r.names[id].sha&&entry.engine===key&&entry.release===e.tag&&['gpu_pending','verified','passed'].includes(entry.state))
  }
  if(![...active].some(hash=>hash.startsWith(id)))return false
  return key!=='cpu'||live.tested.some(m=>m.model.sha.startsWith(id)&&m.sample.state==='passed')||['500a8806e8','7485fe6f11','d98cdcbd03'].includes(id)
 }
 const rows=(os!=='win'?[]:[...native,...client]).filter(allowed).map(([id,engine,k])=>{
  const item=r.names[id]
  const special=['strata','basalt'].includes(engine)
  return {id,name:item.name,q:item.q,size:item.bytes/GiB,ctx:k,power:special?engine.toUpperCase():'llama.cpp · '+({cpu:'CPU',vulkan:'Vulkan',metal:'Metal'}[engine]),special,
    use:({mistral5:32,gemma:33})[id]||30}
 })
 if(live&&os==='win'){
  for(const entry of live.tested){
   const {model:m,sample:proof}=entry
   if(proof?.state!=='passed'||proof.backend!=='cpu'||!Number.isSafeInteger(m.size)||m.size<=0||m.size>((fast&&ram>=12)?3:1)*GiB||m.size+3*GiB>ram*GiB||!current(m.sha)||!/^[\p{L}0-9 _.:+-]{1,75}$/u.test(m.name)||!/^[a-z0-9._-]{1,20}$/i.test(m.quant)||!Number.isSafeInteger(proof.ctx)||rows.some(f=>f.name===m.name&&f.q===m.quant))continue
   rows.push({name:m.name,q:m.quant,size:m.size/GiB,ctx:Math.min(8192,proof.ctx)/1024,power:'CPU',generic:true,use:30})
  }
 }
 const pool=shortlist(weights,live,current)
 if(mac&&!silicon.startsWith('A'))pool.push(...mlx.filter(f=>!revoked.has(f.repo)&&!revoked.has(f.name)))
 const generic=(global.estimate||require('./estimate.js').estimate)(pool,{os,ram,vram,disk:1048576})
 const extra=[]
 for(const f of generic.fits||[]){
   if(f.power==='CPU'&&(!fast&&f.size>1||mac))continue
   if(f.power==='CPU'&&rows.length)continue
   if(rows.some(m=>identity(m.name)===identity(f.name)&&m.q===f.q))continue
   extra.push({name:f.name,q:f.q,size:f.size,ctx:f.ctx/1024,power:f.source==='mlx'?'MLX · Metal':'llama.cpp · '+f.power,
      generic:true,rank:score(f,silicon),need:f.need,repo:f.repo,site:f.site,use:/Coder/.test(f.name)?31:f.params<=4?33:30})
 }
 extra.sort(sortRows)
 // Preserve family order. A public test can resolve a close choice of quantization
 // within one MLX family, never override capacity checks or promote a different family.
 if(mac&&global.modelEvidence&&global.publicRuns){
   const known=f=>global.modelEvidence.runs(f,{os,ram},silicon,live).matches.some(x=>x.reason===3)
   const visited=new Set()
   for(let i=0;i<extra.length;i++){
     const a=extra[i]
     if(visited.has(a.name)||a.power!=='MLX · Metal')continue
     visited.add(a.name)
     if(known(a))continue
     const j=extra.findIndex((b,k)=>k>i&&b.name===a.name&&a.power===b.power&&a.rank-b.rank<=4&&known(b))
     if(j>i)[extra[i],extra[j]]=[extra[j],extra[i]]
   }
 }
 // Preserve native and tested install paths. Never let a CPU fallback preempt a fitting GPU.
 const front=rows.filter(f=>!f.power.endsWith('CPU'))
 const cpuRows=rows.filter(f=>f.power.endsWith('CPU'))
 const order=front.length?[...front.filter(f=>f.special),...front.filter(f=>!f.special).slice(0,1),...extra,...front.filter(f=>!f.special).slice(1)]:
   extra.some(f=>!f.power.endsWith('CPU'))?extra.filter(f=>!f.power.endsWith('CPU')):[...cpuRows,...extra]
 if(!order.length)return {error:19}
 return {rows:order,more:alternatives(order),chip:silicon,exact:!data.expired&&exact&&!order[0].generic,fast:fast||mac}
}
global.fitting={gpuKind,match,apple,chip,alternatives}
})(typeof window==='undefined'?module.exports:window)

;
'use strict'
;(()=>{
 if(!document.querySelector('#machine'))return
 const pinned='05f9c8f47908453107a6e01cb4ff44b1ac552d94159b8c3e6941c942943fa75f'
 const urls=['https://raw.githubusercontent.com/Jerry319711/modelnest-catalog/main/index.json','https://cdn.jsdelivr.net/gh/Jerry319711/modelnest-catalog@main/index.json']
 const cache='mn-signed-directory-1',limit=850000
 // Preserve the publisher's JSON numeric literals (including 1.0) for verification.
 function serialize(text){
  const raw=JSON.parse(text,(_,v,src)=>typeof v==='number'?new NumberLiteral(src?.source??String(v)):v)
  function stable(v){
   if(v instanceof NumberLiteral)return v.text
   if(Array.isArray(v))return '['+v.map(stable).join(',')+']'
   if(v!==null&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>stable(k)+':'+stable(v[k])).join(',')+'}'
   return JSON.stringify(v).replace(/[\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))
  }
  return new TextEncoder().encode('ModelNest index v1\n'+stable(raw.doc))
 }
 class NumberLiteral{constructor(text){this.text=text}}
 async function check(text,floor){
  if(!text||text.length>limit)throw Error('size')
  const {doc,signature}=JSON.parse(text),now=Date.now()/1000
  if(doc.schema!==1||!Number.isSafeInteger(doc.revision)||doc.revision<floor||!Number.isInteger(doc.created)||
    doc.created>now+600||!Number.isInteger(doc.expires)||doc.expires<=now||doc.expires>doc.created+604800||
    !Array.isArray(doc.pool)||!Array.isArray(doc.tested)||!Array.isArray(doc.ci?.matrix))throw Error('policy')
  const key=await crypto.subtle.importKey('raw',Uint8Array.from(pinned.match(/../g),x=>parseInt(x,16)),{name:'Ed25519'},false,['verify'])
  if(!await crypto.subtle.verify('Ed25519',key,Uint8Array.from(atob(signature),c=>c.charCodeAt(0)),serialize(text)))throw Error('signature')
  return doc
 }
 async function download(path,floor){
  const r=await fetch(path,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8500)})
  if(!r.ok||Number(r.headers.get('content-length'))>limit)throw Error('fetch')
  const reader=r.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true})
  let size=0,body=''
  while(true){
   const {value,done}=await reader.read()
   if(done)break
   size+=value.length
   if(size>limit){await reader.cancel();throw Error('size')}
   body+=decoder.decode(value,{stream:true})
  }
  const text=body+decoder.decode()
  return {doc:await check(text,floor),text}
 }
 async function stream(data,update){
  let best=data.recipes.revision,doc,busy=false
  const status=document.querySelector('#data-status'),retry=document.querySelector('#refresh')
  function paint(index){
   const date=new Date((doc?.created||data.recipes.created)*1000)
   const expired=Date.now()>1000*(doc?.expires||data.recipes.expires)
   status.textContent=data.status[expired?4:index]+' · '+date.toLocaleString(document.documentElement.lang,{dateStyle:'medium',timeStyle:'short'})
   status.dataset.state=expired?'expired':['offline','checking','live','cached'][index]
   update(expired?null:doc,expired)
  }
  async function refresh(){
   if(busy)return
   busy=true;retry.disabled=true
   try{
    if(!doc)try{doc=await check(localStorage.getItem(cache),best);best=doc.revision}catch{}
    paint(1)
    let delivered=false
    await Promise.allSettled(urls.map(async url=>{
      const {doc:current,text}=await download(url,best)
      if(delivered && current.revision<=best)return
      delivered=true;doc=current;best=current.revision
      try{localStorage.setItem(cache,text)}catch{}
      paint(2)
    }))
    if(!delivered)paint(doc?3:0)
   }finally{retry.disabled=false;busy=false}
  }
  retry.addEventListener('click',refresh)
  window.addEventListener('online',refresh)
  setInterval(()=>{if(!document.hidden)refresh()},900000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()>1000*(doc?.expires||data.recipes.expires))refresh()})
  const watch=new IntersectionObserver(([row])=>{
    if(row.isIntersecting){watch.disconnect();refresh()}
  },{rootMargin:'1500px 0px'})
  watch.observe(document.querySelector('#machine'))
 }
 window.catalogFeed={stream,check}
})()

;
window.publicRuns={"checked":"2026-12-27","rows":[["Gemma 4 26B-A4B","4-bit","M3 Max",96,30,1,73.8,894,"reported","2026-11-22","wec9iu8k"],["Gemma 4 26B-A4B","4-bit","M3 Max",96,30,4,64,978.7,"reported","2026-11-22","tkaxeejv"],["Gemma 4 26B-A4B","4-bit","M3 Max",96,30,8,53.2,971.6,"reported","2026-11-22","s2k9xt7l"],["Gemma 4 26B-A4B","4-bit","M3 Max",96,30,16,41.5,856.2,"reported","2026-11-22","tj9wbbkm"],["Gemma 4 26B-A4B","4-bit","M3 Max",96,30,32,32.7,689.5,"reported","2026-11-22","dgrsicws"],["Gemma 4 26B-A4B","4-bit","M3 Max",96,30,64,19,581.1,"reported","2026-11-22","x69hejvq"],["Gemma 4 26B-A4B","4-bit","M3 Ultra",96,60,4,110.8,1727,"reported","2026-10-11","f1qg4mqo"],["Gemma 4 26B-A4B","4-bit","M3 Ultra",96,60,8,103.8,1806,"reported","2026-10-11","2lz5604k"],["Gemma 4 26B-A4B","4-bit","M4 Max",64,40,1,107.5,1553,"DFlash","2026-12-23","vj0o9vrz"],["Gemma 4 26B-A4B","4-bit","M4 Max",64,40,4,91.2,1493,"reported","2026-12-23","y8vcnqlv"],["Gemma 4 26B-A4B","4-bit","M4 Max",64,40,64,39.6,944.1,"reported","2026-12-23","kxmq2cjx"],["Gemma 4 26B-A4B","4-bit","M4 Max",64,40,128,55.1,688.1,"reported","2026-12-23","b1ppa6iv"],["Gemma 4 26B-A4B","4-bit","M4 Max",64,40,195,42.5,557.7,"reported","2026-12-23","40sj31zn"],["Gemma 4 26B-A4B","4-bit","M5 Ultra",96,64,4,149,4262,"reported","2026-11-21","nckbtcix"],["Gemma 4 26B-A4B","4-bit","M5 Ultra",256,80,64,151,4944,"DFlash","2026-12-08","neekpqai"],["Glimmer 1.5 30B","4-bit","M1 Max",32,24,4,19.1,121.4,"DFlash","2026-12-27","f1qlh47k"],["Glimmer 1.5 30B","4-bit","M1 Max",32,24,32,22.7,110.8,"DFlash","2026-12-26","48shd5ch"],["Glimmer 1.5 30B","4-bit","M1 Max",64,32,4,13.8,114.1,"tuned","2026-12-27","99upylin"],["Glimmer 1.5 30B","4-bit","M4 Max",128,40,4,86.2,262.9,"DFlash","2026-12-27","vr3n8eob"],["Glimmer 1.5 30B","4-bit","M4 Max",128,40,32,50.9,252.1,"DFlash","2026-12-27","te2cw4cf"],["Glimmer 1.5 30B","4-bit","M4 Pro",48,16,4,36.6,101.6,"DFlash","2026-12-27","6huxn7xk"],["Glimmer 1.5 30B","4-bit","M5 Max",128,40,4,57,1658,"DFlash","2026-12-27","qh0oa6ng"],["Glimmer 1.5 30B","4-bit","M5 Max",128,40,32,102,1414,"DFlash","2026-12-27","c53hdaar"],["Glimmer 1.5 30B","4-bit","M5 Pro",48,20,4,17.9,551.9,"","2026-12-27","pwl9enmf"],["Glimmer 1.5 30B","4-bit","M5 Pro",64,20,32,16.4,510.6,"","2026-12-27","qudznfp6"],["Glimmer 1.5 30B","4-bit","M5 Ultra",256,64,4,56.7,1818,"","2026-12-27","ryevggog"],["Glimmer 1.5 30B","4-bit","M5 Ultra",256,80,32,53.2,2067,"tuned","2026-12-26","63pp02ch"],["Glimmer 1.5 30B","8-bit","M5 Ultra",96,64,4,79.9,1851,"DFlash","2026-12-27","jtfmuq8m"],["Glimmer 1.5 30B","oQ4e","M2 Max",96,38,1,20,142.7,"reported","2026-12-24","7zccm4b1"],["Glimmer 1.5 30B","oQ4e","M2 Max",96,38,4,27.1,197.9,"reported","2026-12-24","4zgl4gg0"],["Glimmer 1.5 30B","oQ4e","M2 Max",96,38,8,19.6,184,"reported","2026-12-24","6ft0sfe9"],["Glimmer 1.5 30B","oQ4e","M2 Max",96,38,16,19.3,187.9,"reported","2026-12-19","1yusrx06"],["Glimmer 1.5 30B","oQ4e","M3 Max",64,40,1,41.9,225.3,"reported","2026-12-27","b3oyy33t"],["Glimmer 1.5 30B","oQ4e","M3 Max",64,40,4,70.8,223.1,"reported","2026-12-27","wz5xp9k7"],["Glimmer 1.5 30B","oQ4e","M3 Max",96,30,16,44.3,168.7,"reported","2026-12-26","ge68jqcp"],["Glimmer 1.5 30B","oQ4e","M3 Max",96,30,64,17.2,151.8,"reported","2026-12-26","cdq6jrew"],["Glimmer 1.5 30B","oQ4e","M3 Max",128,40,1,41.7,218.8,"reported","2026-12-24","svrett2b"],["Glimmer 1.5 30B","oQ4e","M3 Max",128,40,4,40.7,226.4,"reported","2026-12-26","j7zi1qk9"],["Glimmer 1.5 30B","oQ4e","M3 Ultra",96,60,1,37.1,330.2,"reported","2026-12-21","litsystg"],["Glimmer 1.5 30B","oQ4e","M3 Ultra",96,60,4,36.7,328.1,"reported","2026-12-21","dx2o700l"],["Glimmer 1.5 30B","oQ4e","M3 Ultra",96,60,8,36.1,327.3,"reported","2026-12-21","83ns0zn9"],["Glimmer 1.5 30B","oQ4e","M3 Ultra",96,60,16,35.3,322.1,"reported","2026-12-21","wmxl09yw"],["Qwen3.5 122B-A10B","4-bit","M2 Ultra",192,60,4,52.6,478.6,"","2026-12-23","qjzjwx93"],["Qwen3.5 122B-A10B","4-bit","M3 Ultra",96,60,1,75.3,789.5,"reported","2026-11-24","lh231boo"],["Qwen3.5 122B-A10B","4-bit","M3 Ultra",96,60,4,74.2,894.1,"reported","2026-11-24","ebzxnjg8"],["Qwen3.5 122B-A10B","4-bit","M3 Ultra",256,60,4,63,896.6,"","2026-12-19","zab0ifql"],["Qwen3.5 122B-A10B","4-bit","M3 Ultra",256,60,32,55.4,671.3,"","2026-12-19","mcohasz5"],["Qwen3.5 122B-A10B","4-bit","M4 Max",128,40,32,51.5,493.5,"","2026-11-14","yws32xrd"],["Qwen3.5 122B-A10B","4-bit","M5 Max",128,40,4,69.9,1524,"","2026-12-20","sr3hngc6"],["Qwen3.5 122B-A10B","4-bit","M5 Max",128,40,32,62.4,1899,"","2026-12-04","qe9ifqvh"],["Qwen3.5 122B-A10B","4-bit","M5 Pro",64,20,4,12.6,410.7,"tuned","2026-12-24","yow2z7xd"],["Qwen3.5 122B-A10B","8-bit","M5 Ultra",256,64,32,55.9,2708,"","2026-12-13","9zcjsj60"],["Qwen3.5 397B-A17B","8-bit","M5 Pro",64,20,4,1.9,56.3,"tuned","2026-12-24","lz6v3mg6"],["Qwen3.5 397B-A17B","8-bit","M5 Pro",64,20,32,1.7,54.4,"tuned","2026-12-23","td8yr6vc"],["Qwen3.5 4B","4-bit","M4",24,10,32,22.7,330.5,"","2026-12-16","yyt60oc0"],["Qwen3.5 9B","4-bit","M1",16,8,4,13.8,95.4,"reported","2026-11-10","l2wwqpqv"],["Qwen3.5 9B","4-bit","M1",16,8,8,12.4,92.6,"reported","2026-11-10","1mxuqyes"],["Qwen3.5 9B","4-bit","M1",16,8,16,11.9,89.1,"reported","2026-11-10","b6kcye8n"],["Qwen3.5 9B","4-bit","M1",16,8,32,9,83.3,"reported","2026-11-10","0koz87nj"],["Qwen3.5 9B","4-bit","M1 Max",32,24,4,54.5,350.6,"","2026-12-27","w3k72rmq"],["Qwen3.5 9B","4-bit","M1 Pro",16,14,4,30.7,193.1,"","2026-12-27","t5jn0cqr"],["Qwen3.5 9B","4-bit","M2 Pro",16,16,1,36.6,216.2,"reported","2026-10-06","5ln3uidw"],["Qwen3.5 9B","4-bit","M2 Pro",16,16,4,35.3,208.4,"reported","2026-10-06","ndzw0evc"],["Qwen3.5 9B","4-bit","M4",16,10,1,20.8,224.2,"reported","2026-12-07","lgstcp1p"],["Qwen3.5 9B","4-bit","M4",16,10,4,20.5,236,"","2026-12-27","iqn9ql9r"],["Qwen3.5 9B","4-bit","M4",24,10,1,21.3,225.9,"reported","2026-12-08","0idst1tr"],["Qwen3.5 9B","4-bit","M4",24,10,16,18.6,221.3,"reported","2026-11-28","3zii4s0h"],["Qwen3.5 9B","4-bit","M4",32,10,1,20,229.6,"reported","2026-12-12","gc46uewe"],["Qwen3.5 9B","4-bit","M4",32,10,4,19.8,236.8,"reported","2026-12-12","56o5tc2i"],["Qwen3.5 9B","4-bit","M5",24,10,4,19.8,451.8,"DFlash","2026-12-27","7zkigttt"],["Qwen3.5 9B","4-bit","M5 Pro",64,20,32,46.6,1726,"","2026-12-27","oy6dgzfm"],["Qwen3.6 35B-A3B","4-bit","M1 Max",32,24,4,68.7,631,"tuned","2026-12-26","anhpgc9x"],["Qwen3.6 35B-A3B","4-bit","M3 Max",36,30,4,83.1,1358,"","2026-12-26","82d615dl"],["Qwen3.6 35B-A3B","4-bit","M3 Max",36,30,64,9,567.7,"reported","2026-10-06","m3abo5ex"],["Qwen3.6 35B-A3B","4-bit","M3 Max",48,40,32,83.3,1145,"reported","2026-11-03","ea88n1qm"],["Qwen3.6 35B-A3B","4-bit","M3 Max",48,40,64,72.4,939.7,"reported","2026-11-13","nwjlvyph"],["Qwen3.6 35B-A3B","4-bit","M4 Max",36,32,4,112.1,1532,"","2026-12-26","fmw9rxwb"],["Qwen3.6 35B-A3B","4-bit","M4 Pro",48,16,4,91,865.3,"reported","2026-12-12","st1c8pl8"],["Qwen3.6 35B-A3B","4-bit","M4 Pro",48,16,32,70.2,606.1,"reported","2026-12-12","eoti5rv2"],["Qwen3.6 35B-A3B","4-bit","M4 Pro",48,16,64,48.2,451.9,"reported","2026-10-07","odfsefyg"],["Qwen3.6 35B-A3B","4-bit","M4 Pro",48,20,64,30.1,541.1,"reported","2026-10-19","y2kigk8b"],["Qwen3.6 35B-A3B","4-bit","M5 Pro",48,16,32,86.8,2091,"tuned","2026-12-24","r8m8wv3w"],["Qwen3.6 35B-A3B","8-bit","M4 Max",128,40,4,85.5,1964,"reported","2026-09-17","j05qppnr"],["Qwen3.6 35B-A3B","8-bit","M4 Max",128,40,32,73.1,1421,"reported","2026-09-17","le89r9ck"],["Qwen3.8 27B","4-bit","M2 Max",32,30,4,14.4,96.3,"","2026-12-27","js30x6jd"],["Qwen3.8 27B","4-bit","M2 Max",96,38,1,26.2,144.4,"reported","2026-11-02","81q0a9ga"],["Qwen3.8 27B","4-bit","M2 Max",96,38,4,13.2,122.9,"reported","2026-11-15","6bgi8g4f"],["Qwen3.8 27B","4-bit","M2 Max",96,38,8,23.3,163.5,"reported","2026-11-02","uf85umqz"],["Qwen3.8 27B","4-bit","M2 Max",96,38,16,8.9,79.5,"reported","2026-10-06","0s8hpcqv"],["Qwen3.8 27B","4-bit","M2 Max",96,38,128,5.7,51.7,"reported","2026-10-06","pqrmyuty"],["Qwen3.8 27B","4-bit","M3 Max",64,40,4,26.1,232.6,"DFlash","2026-12-27","ilrgx61r"],["Qwen3.8 27B","4-bit","M5",24,10,4,8.2,220.7,"","2026-12-27","zsz7maj6"],["Qwen3.8 27B","4-bit","M5 Ultra",256,80,32,46.6,1871,"","2026-12-26","bl371lok"],["Qwen3.8 27B","8-bit","M1 Max",64,24,1,10,67.4,"reported","2026-10-03","isqmcs10"],["Qwen3.8 27B","8-bit","M1 Max",64,32,32,7,66.3,"reported","2026-12-04","soclzq2t"],["Qwen3.8 27B","8-bit","M2 Max",96,38,32,14.3,145.7,"reported","2026-11-02","50nezdvm"],["Qwen3.8 27B","8-bit","M2 Ultra",192,76,32,19.9,232,"reported","2026-11-21","k3g4n1zh"],["Qwen3.8 27B","8-bit","M3 Max",96,30,1,9.3,148.3,"reported","2026-10-05","q80du8oa"],["Qwen3.8 27B","8-bit","M3 Max",96,30,4,8.8,145.5,"reported","2026-10-05","j3dr8hda"],["Qwen3.8 27B","8-bit","M3 Max",128,40,1,12.9,219.9,"reported","2026-11-30","ax3j2ev9"],["Qwen3.8 27B","8-bit","M3 Max",128,40,4,11.9,178.9,"reported","2026-12-07","nekizw0r"],["Qwen3.8 27B","8-bit","M3 Max",128,40,32,11.9,189.9,"","2026-12-26","cz5hh53s"],["Qwen3.8 27B","8-bit","M3 Ultra",96,60,64,33.8,258.9,"reported","2026-10-01","puwiygxf"],["Qwen3.8 27B","8-bit","M4 Max",64,40,32,15.3,218.3,"reported","2026-12-05","dqphyazs"],["Qwen3.8 27B","8-bit","M5 Ultra",96,80,32,29.8,1617,"reported","2026-09-29","wenucdcf"],["Qwen4 35B-A3B","4-bit","M1 Max",64,32,16,66,654.5,"reported","2026-12-23","imiqxh3a"],["Qwen4 35B-A3B","4-bit","M1 Max",64,32,32,59.4,672.4,"","2026-12-27","5xr3u0s0"],["Qwen4 35B-A3B","4-bit","M2 Max",96,38,1,99.4,773,"reported","2026-12-09","603ppfa6"],["Qwen4 35B-A3B","4-bit","M2 Max",96,38,4,94.6,863.6,"reported","2026-12-09","tklspj1i"],["Qwen4 35B-A3B","4-bit","M2 Max",96,38,16,73,837.2,"reported","2026-12-09","leb91jv6"],["Qwen4 35B-A3B","4-bit","M2 Max",96,38,32,56.7,823.3,"","2026-12-09","78jp5nhb"],["Qwen4 35B-A3B","4-bit","M2 Max",96,38,64,56.4,805.1,"reported","2026-12-09","m3f842wj"],["Qwen4 35B-A3B","4-bit","M2 Max",96,38,128,72.4,783.9,"reported","2026-12-09","erkzy3hc"],["Qwen4 35B-A3B","4-bit","M3 Max",36,30,1,85.3,457.6,"reported","2026-12-11","044axubi"],["Qwen4 35B-A3B","4-bit","M3 Max",36,30,4,85.9,892.6,"reported","2026-12-12","tp1cdw3i"],["Qwen4 35B-A3B","4-bit","M3 Max",36,30,8,107.6,1092,"reported","2026-12-10","vzzacart"],["Qwen4 35B-A3B","4-bit","M3 Max",48,40,1,126.2,870.8,"reported","2026-12-04","20asfh95"],["Qwen4 35B-A3B","4-bit","M3 Max",96,30,1,95.2,1074,"reported","2026-12-06","o3u7pbcv"],["Qwen4 35B-A3B","4-bit","M3 Max",96,30,4,87.1,1143,"reported","2026-12-06","j25zzzmx"],["Qwen4 35B-A3B","4-bit","M3 Max",96,30,128,57,990,"reported","2026-12-13","x2gqk7pm"],["Qwen4 35B-A3B","4-bit","M3 Ultra",96,60,1,111.3,1887,"reported","2026-12-06","qgfw4psx"],["Qwen4 35B-A3B","4-bit","M3 Ultra",96,60,4,148.1,2349,"","2026-12-21","u4im2kx0"],["Qwen4 35B-A3B","4-bit","M3 Ultra",96,60,16,114.3,2169,"reported","2026-12-04","pdrp933d"],["Qwen4 35B-A3B","4-bit","M3 Ultra",96,60,32,126.5,1168,"","2026-12-08","umro4jj0"],["Qwen4 35B-A3B","4-bit","M3 Ultra",96,60,128,95.9,2058,"reported","2026-12-04","1zpixncn"],["Qwen4 35B-A3B","4-bit","M4",32,10,4,37,307,"reported","2026-12-24","ekmyum0d"],["Qwen4 35B-A3B","4-bit","M4 Max",64,40,1,147.6,1559,"reported","2026-12-12","o8dkr935"],["Qwen4 35B-A3B","4-bit","M4 Max",64,40,4,129.1,1403,"reported","2026-12-13","rc2z9i1a"],["Qwen4 35B-A3B","4-bit","M4 Max",128,40,64,108.3,1591,"reported","2026-12-25","6d52t4va"],["Qwen4 35B-A3B","4-bit","M4 Pro",48,20,8,108.5,866.5,"reported","2026-12-07","o26oursh"],["Qwen4 35B-A3B","4-bit","M4 Pro",48,20,16,77.5,857.6,"reported","2026-12-24","2zk2lqem"],["Qwen4 35B-A3B","4-bit","M4 Pro",64,20,1,81.9,853,"reported","2026-12-23","lqrh6z7d"],["Qwen4 35B-A3B","4-bit","M5 Max",128,40,32,187.1,5249,"DFlash","2026-12-27","xrwljvbl"],["Qwen4 35B-A3B","4-bit","M5 Ultra",96,64,4,107.6,1270,"","2026-12-22","3f5bdh2i"],["Qwen4 35B-A3B","4-bit","M5 Ultra",96,64,32,262.3,11139,"DFlash","2026-12-20","kxpb7u4a"],["Qwen4 35B-A3B","4-bit","M5 Ultra",96,80,4,145.8,1488,"","2026-12-21","4mij6i7i"],["Qwen4 35B-A3B","4-bit","M5 Ultra",96,80,32,130.8,12740,"tuned","2026-12-23","0qqagq5k"],["Qwen4 35B-A3B","4-bit","M6",32,12,1,64.4,418,"reported","2026-12-22","irmwyjfm"],["Qwen4 35B-A3B","4-bit","M6",32,12,32,48.2,1627,"reported","2026-12-22","v77avfs8"],["Qwen4 35B-A3B","8-bit","M5 Ultra",256,80,32,308.2,11583,"DFlash","2026-12-27","t52rw3uy"],["gpt-oss 20B","MXFP4-Q8","M1 Max",32,24,4,56,507.4,"","2026-12-27","upucvfqb"],["gpt-oss 20B","MXFP4-Q8","M1 Max",64,32,4,63.6,670.8,"","2026-12-24","0c0muriw"],["gpt-oss 20B","MXFP4-Q8","M1 Pro",32,16,4,38.7,334.7,"","2026-12-26","6njhu965"],["gpt-oss 20B","MXFP4-Q8","M2 Pro",32,19,4,45.8,421.7,"","2026-12-23","3oepsj0p"],["gpt-oss 20B","MXFP4-Q8","M3 Ultra",512,80,4,129.2,2785,"","2026-12-21","tqr6ch09"],["gpt-oss 20B","MXFP4-Q8","M4",24,10,32,19.4,235.1,"","2026-12-18","y585x647"],["gpt-oss 20B","MXFP4-Q8","M4 Max",36,32,32,73,1002,"","2026-12-09","me1iyps2"],["gpt-oss 20B","MXFP4-Q8","M4 Max",64,40,32,89.4,1215,"","2026-12-09","nvihwooz"],["gpt-oss 20B","MXFP4-Q8","M4 Pro",24,16,32,48.6,519.1,"","2026-12-08","p694730c"],["gpt-oss 20B","MXFP4-Q8","M5",24,10,4,40.9,1411,"","2026-12-27","9pp6op05"],["gpt-oss 20B","MXFP4-Q8","M5",32,10,32,31,1199,"","2026-12-17","fpu1mo5b"],["gpt-oss 20B","MXFP4-Q8","M5 Max",64,40,32,103.4,4555,"","2026-12-10","kcvs16l6"],["gpt-oss 20B","MXFP4-Q8","M5 Pro",48,20,32,31.9,1271,"","2026-12-19","hnki2hz6"],["qwen3.6 35b-a3b","4-bit","M3 Max",128,40,8,82.7,1724,"reported","2026-12-05","p5j5zh5i"]],"pc":[{"engine":"strata","family":"mistral5","gpu":"RTX 5090","gb":32,"quant":"IQ3_S","tag":"v0.2.44","context":"60–64K","prefill":4555,"decode":221,"date":"2026-12-25","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.44","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 4090","gb":24,"quant":"IQ3_S","tag":"v0.2.44","context":"60–64K","prefill":3951,"decode":161.7,"date":"2026-12-25","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.44","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 3090","gb":24,"quant":"IQ3_S","tag":"v0.2.44","context":"60–64K","prefill":2126,"decode":107.4,"date":"2026-12-25","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.44","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 5070","gb":12,"quant":"IQ3_S","tag":"v0.2.44","context":"60–64K","prefill":2385,"decode":85.3,"date":"2026-12-25","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.44","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 4060","gb":8,"quant":"IQ3_S","tag":"v0.2.44","context":"60–64K","prefill":1102.8,"decode":44.4,"date":"2026-12-25","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.44","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 5090","gb":32,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":3797.3,"decode":151,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 5080","gb":16,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":1728.9,"decode":68.9,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 5070 Ti","gb":16,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":2618.6,"decode":118.8,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 5070","gb":12,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":1509.4,"decode":79.8,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 5060 Ti 16 GB","gb":16,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":1363.6,"decode":72.3,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 5060 Ti 8 GB","gb":8,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":241.6,"decode":32.7,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 4090","gb":24,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":3692.3,"decode":116.7,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 4080 Super","gb":16,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":2519.2,"decode":89.7,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 4070 Ti Super","gb":16,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":785.1,"decode":46.2,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 4070 Super","gb":12,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":397.2,"decode":37.8,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 4060 Ti 16 GB","gb":16,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":1233,"decode":44.5,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 3090","gb":24,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":2014.4,"decode":85.9,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 3080 Ti","gb":12,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":1340.9,"decode":57.9,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 3080","gb":10,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":725.6,"decode":56.9,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 3070","gb":8,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":727.7,"decode":55.5,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 3060 12 GB","gb":12,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":741.8,"decode":33.5,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 2080 Ti","gb":11,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":268.8,"decode":35.1,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"strata","family":"mistral5","gpu":"RTX 2060 SUPER","gb":8,"quant":"IQ3_S","tag":"v0.2.42","context":"64K","prefill":226,"decode":26.6,"date":"2026-12-24","checked":1798366912,"url":"https://github.com/Niko1221/Strata/releases/tag/v0.2.42","method":"普通解码 · GSQ-RCO"},{"engine":"basalt","family":"qwen4","gpu":"RTX 5080","gb":16,"quant":"NVFP4","tag":"v0.8.0","context":"32K","prefill":15892,"decode":316.4,"date":"2026-12-23","checked":1798366912,"url":"https://github.com/jesdga95/basalt/issues/4175","method":"Windows · 64 GB RAM · 三任务均值"},{"engine":"basalt","family":"qwen4","gpu":"RTX 5080","gb":16,"quant":"NVFP4","tag":"v0.10.0","context":"32K","prefill":12242,"decode":143.1,"date":"2026-12-23","checked":1798366912,"url":"https://github.com/jesdga95/basalt/issues/4175","method":"Windows · 64 GB RAM · 三任务均值"},{"engine":"basalt","family":"qwen4","gpu":"RTX 5080","gb":16,"quant":"NVFP4","tag":"v0.11.0","context":"32K","prefill":10293,"decode":143.9,"date":"2026-12-23","checked":1798366912,"url":"https://github.com/jesdga95/basalt/issues/4175","method":"Windows · 64 GB RAM · 三任务均值"},{"engine":"strata","family":"glimmer","gpu":"RTX 5060 Ti","gb":16,"quant":"IQ3_XXS","tag":"v0.2.41","context":"32K","prefill":2792,"decode":63.6,"date":"2026-12-23","checked":1798366912,"url":"https://github.com/Niko1221/Strata/issues/11290","method":"Linux · GSQ-RCO · 默认配置"},{"engine":"basalt","family":"qwen4","gpu":"RTX 5060 Ti","gb":16,"quant":"NVFP4","tag":"版本未标明","context":"4K","prefill":5318.8,"decode":268.4,"date":"2026-12-09","checked":1798366912,"url":"https://eth-lab.com/en/2026/12/basalt-qwen4-35b-a3b-smaug-nvfp4-mxfp8-rtx5060ti-benchmark-en/","method":"Linux · 改版 NVFP4 + Q8 · 代码提示"},{"gpu":"RTX 5090","gb":32,"family":"qwen4","quant":"NVFP4","engine":"basalt","context":"TG 32K / PP 64K","date":"2026-12-16","method":"Windows · 510 W · DFlash2 · INT8 KV","decode":1175.1,"prefill":34912,"tag":"v0.8.0","url":"https://github.com/jesdga95/basalt/issues/2900"}]};

;
/* A benchmark belongs to a model, quantization, backend and physical device.
   The numbers are observations, never interpolations from memory bandwidth. */
;(function(global){
const DAY=86400000
const okDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Date.parse(d)<=Date.now()+DAY&&Date.now()-Date.parse(d)<120*DAY
const speed=n=>Number.isFinite(n)&&n>0&&n<200000
function feature(f){
 const n=f.name
 if(/^Qwen4 /.test(n))return 12
 if(/^Qwen3\.8/.test(n))return 13
 if(/Glimmer/.test(n))return 15
 if(/Gemma 4/i.test(n))return 28
 if(/Coder/i.test(n))return 20
 if(/gpt-oss|DeepSeek R1/i.test(n))return 18
 if(/Mistral/.test(n))return 19
 if(/122B|397B/.test(n))return 16
 if(/35B-A3B|A4B/.test(n))return 14
 if(f.size<4||/MiniCPM/.test(n))return 17
 return 21
}
function native(f){
 if(/^Qwen4 /.test(f.name))return '1M'
 if(/^Glimmer 1\.5 /.test(f.name))return '1M+'
 if(/^Gemma 4 (?:12B|26B)/.test(f.name))return '256K'
 if(/^Qwen3\.(?:5|6|8) /.test(f.name))return '256K'
 if(/^gpt-oss 20B/.test(f.name))return '128K'
 return ''
}
function gpu(s){
 return String(s).toLowerCase().replace(/(?:nvidia|geforce|amd|radeon|\s+\d+\s*gb\b|[®™\s_-])/g,'').replace(/^(?:rtx)?(\d{4})/,'rtx$1')
}
function runs(f,state,chip,live,db=global.publicRuns||{}){
 const matches=[],other=[]
 if(state.os==='mac'&&f.power==='MLX · Metal'){
  for(const [name,q,device,ram,cores,k,tg,pp,flag,date,id] of db.rows||[]){
   if(f.name!==name||f.q!==q||!speed(tg)||!speed(pp)||!okDate(date)||!/^[a-z0-9]{8}$/.test(id))continue
   const diff=chip!==device?25:ram!==state.ram?4:0
   const cost=diff*100+(flag&&flag!=='reported'?20:0)+Math.abs(Math.log2(k/4))+.001*Math.abs(ram-state.ram)
   const entry={cost,reason:diff===25?25:diff?4:3,device:device+' · '+cores+'c · '+ram+' GB',engine:'oMLX',q,
    ctx:k+'K',tg,pp,date,flag:flag==='reported'?'':flag,url:'https://omlx.ai/benchmarks/performance/'+id}
   ;(diff===25?other:matches).push(entry)
  }
 }else if(state.os==='win'&&f.special){
  const family=({qwen4:'qwen4',mistral5:'mistral5',basalt:'glimmer',strata:'glimmer',gemma:'gemma'})[f.id]
  const fresh=Array.isArray(live?.ci?.references)?live.ci.references:[]
  const sources=[...fresh,...(db.pc||[]).filter(row=>!row.checked||!live)]
  for(const x of sources){
   if(!x||x.family!==family||x.engine!==f.power.toLowerCase()||typeof x.gpu!=='string'||gpu(x.gpu)!==gpu(state.gpu)||x.gb!==state.vram)continue
   if(!okDate(x.date)||!speed(x.decode)||!speed(x.prefill)||!/^https:\/\/(?:github\.com|eth-lab\.com|gist\.github\.com)\/[-_a-zA-Z0-9./#]+$/.test(x.url))continue
   if(typeof x.quant!=='string'||typeof x.context!=='string'||typeof x.method!=='string')continue
   const reason=x.quant!==f.q?5:x.method.includes('Linux')?22:26
   const flag=x.method.includes('DFlash2')?'DFlash2 · 510 W · INT8 KV':x.method.includes('GSQ')?'GSQ-RCO':x.method.includes('Q8')?'NVFP4 + Q8':x.method.includes('64 GB')?'64 GB RAM':''
   const entry={cost:-Date.parse(x.date)/DAY,reason,device:x.gpu.replace(/\s+\d+\s*GB$/i,'')+' · '+x.gb+' GB',
     engine:[f.power,/^v[\d.]+$/.test(x.tag)?x.tag:'',x.method.startsWith('Linux')?'Linux':x.method.startsWith('Windows')?'Windows':''].filter(Boolean).join(' '),
     q:x.quant,ctx:x.context,tg:x.decode,pp:x.prefill,date:x.date,flag,url:x.url}
   ;(reason===26?matches:other).push(entry)
  }
 }
 const byEvidence=(a,b)=>a.cost-b.cost||b.date.localeCompare(a.date)||b.engine.localeCompare(a.engine,undefined,{numeric:true})
 return {matches:matches.sort(byEvidence),other:other.sort(byEvidence)}
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function render(f,state,chip,data,fmtContext){
 const labels=data.perf,s=data.strings,fmt=n=>n.toLocaleString(document.documentElement.lang,{maximumFractionDigits:2})
 const result=runs(f,state,chip,data.live),top=result.matches[0],cap=native(f)
 const show=n=>n?fmt(n)+' <i>t/s</i>':esc(labels[2])
 const cell=(label,number)=>'<div><span>'+esc(label)+'</span><b>'+number+'</b></div>'
 const deviceName=r=>r.device.replace(/(\d+)c · /,(_,cores)=>labels[29].replace('{n}',cores)+' · ')
 const info=r=>'<div class="run-reference"><span>'+esc(labels[r.reason])+'</span> · '+[deviceName(r),r.engine,r.q,r.flag==='tuned'?labels[23]:r.flag,labels[6]+' '+r.ctx,r.date].filter(Boolean).map(esc).join(' · ')+
  ' <a class="fit-source" rel="noopener noreferrer" target="_blank" href="'+esc(r.url)+'">'+esc(labels[7])+' ↗</a></div>'
 const longest=top?.reason===3?result.matches.filter(r=>r.reason===3&&r.device===top.device&&parseInt(r.ctx)>f.ctx).sort((a,b)=>parseInt(b.ctx)-parseInt(a.ctx))[0]:null
 const longInput=longest?'<div class="run-reference"><a class="fit-source" rel="noopener noreferrer" target="_blank" href="'+esc(longest.url)+'">'+esc(labels[30])+' '+esc(longest.ctx)+' ↗</a> · '+esc(labels[0])+' '+fmt(longest.tg)+' t/s</div>':''
 const group=(rows,title)=>!rows.length?'':'<details class="other-runs"><summary>'+esc(title)+'</summary>'+rows.slice(0,4).map(r=>
  '<div class="run-line">'+esc(labels[0])+' '+fmt(r.tg)+' t/s · '+esc(labels[1])+' '+fmt(r.pp)+' t/s'+info(r)+'</div>').join('')+'</details>'
 return '<div class="model-trait">'+esc(labels[feature(f)])+'</div><div class="rate-grid">'+
  cell(labels[0],show(top?.tg))+cell(labels[1],show(top?.pp))+cell(f.special?s[12]:s[40],esc(fmtContext(f.ctx)))+'</div>'+
  (cap&&(!f.special||cap!==fmtContext(f.ctx))?'<div class="run-cap" title="'+esc(labels[27])+'">'+esc(labels[8])+' '+cap+' · '+esc(labels[27])+'</div>':'')+
  (top?info(top):'<div class="run-reference">'+esc(labels[11])+'</div>')+
  longInput+group(result.matches.slice(1),labels[10])+group(result.other,labels[result.other[0]?.reason])
}
global.modelEvidence={runs,feature,native,render}
})(typeof window==='undefined'?module.exports:window)

;
'use strict'
;(()=>{
 if(!$('#machine'))return
 const data=JSON.parse($('#capacity-data').textContent)
 const {strings:S,platformNotes:notes}=data
 const systems=all('[data-platform]'),platforms=['win','mac','linux'],inputs=all('#machine input')
 const cpu=$('#cpu'),ram=$('#ram'),gpu=$('#gpu'),vram=$('#vram')
 const panel=$('.answer'),link=$('.deep-link'),empty=panel.innerHTML
 const form=$('#machine'),error=$('#input-error')
 const tray=document.createElement('div');tray.className='fit-compare';tray.setAttribute('aria-live','polite')
 panel.parentElement.after(tray)
 function hints(input,items){
  const id=input.id+'-hints'
  let list=document.getElementById(id)
  if(!list){list=document.createElement('datalist');list.id=id;form.append(list)}
  list.replaceChildren(...items.map(value=>new Option(String(value),String(value))))
  if(items.length)input.setAttribute('list',id)
  else input.removeAttribute('list')
 }
 const memoryHints=()=>hints(ram,os==='mac'?fitting.apple[fitting.chip(cpu.value)]||[]:[])
 let os='win',active=false
 const gib=n=>(Math.ceil(n*10)/10).toLocaleString(root.lang)+(root.lang==='fr'?' Go':' GB' )
 const limits=k=>k===1024?'1M':k+'K'
 const values=()=>({os,cpu:cpu.value.trim(),ram:+ram.value,gpu:os==='mac'?'':gpu.value.trim(),vram:os==='mac'?0:vram.value===''?null:+vram.value})
 const choices=new Map()
 const drafts=new Map()
 for(const input of [ram,gpu,vram]){
   const row=document.createElement('div')
   row.className='quick-picks'
   row.setAttribute('role','group')
   row.setAttribute('aria-labelledby',input.id+'-label')
   input.closest('label').after(row)
   choices.set(input,row)
 }
 function refreshChoices(){
   const options=fitting.gpuKind(gpu.value)
   vram.closest('label').hidden=!!options.none
   choices.get(vram).hidden=!!options.none
   for(const [input,row] of choices){
     const list=input===ram?(os==='mac'?fitting.apple[fitting.chip(cpu.value)]||[]:[8,16,32,48,64,96]):
       input===gpu?[document.querySelector('#gpu-types option').value]:options.allowed||[4,6,8,12,16,24]
     if(row.dataset.items!==JSON.stringify(list)){
       row.dataset.items=JSON.stringify(list)
       row.replaceChildren(...list.map(n=>{
         const b=document.createElement('button')
         b.type='button';b.textContent=n
         b.setAttribute('aria-label',n+(input===gpu?'':' GB'))
         on(b,'click',()=>{input.value=n;input.dispatchEvent(new Event('input',{bubbles:true}))})
         return b
       }))
     }
     for(const b of row.children)b.setAttribute('aria-pressed',String(input.value===b.textContent))
   }
 }
 for(const input of inputs){
   input.setAttribute('enterkeyhint','next')
   input.setAttribute('aria-describedby','input-error')
   on(input,'keydown',e=>{
     if(e.key!=='Enter'||e.isComposing||e.keyCode===229||innerWidth>980)return
     const next=inputs.slice(inputs.indexOf(input)+1).find(x=>x.offsetWidth&&x.value==='')
     if(next){e.preventDefault();next.focus()}
   })
 }
 function switchPlatform(i){
  ram.setAttribute('enterkeyhint',i===1?'go':'next')
  vram.setAttribute('enterkeyhint','go')
  os=platforms[i]
  systems.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  $('.gpu-fields').hidden=i===1
  $('#cpu-label').textContent=i===1?S[44]:S[27]
  hints(cpu,i===1?Object.keys(fitting.apple):[])
  memoryHints()
  $('#ram-label').textContent=data.ram[i===1?1:0]
  cpu.placeholder=i===1?'Apple M4 Pro':'Core i5-13400 / Ryzen 5 7600'
  $('.target-notice').textContent=notes[i]
  $('.how').textContent=i===1?S[20]:(i===2?S[38]:S[26])+' '+S[4]
 }
 function reset(i){
  form.reset();switchPlatform(i);active=false;refreshChoices()
  inputs.forEach(el=>el.removeAttribute('aria-invalid'))
  tray.replaceChildren();panel.innerHTML=empty;error.textContent=''
  if(link)link.href=link.href.split('#')[0]
 }
 function show(state){
  inputs.forEach(el=>el.removeAttribute('aria-invalid'))
  const res=fitting.match(data,state)
  if(res.error){
   const bad=({6:(!state.cpu||!/[0-9]/.test(state.cpu)||state.ram)?cpu:ram,7:state.gpu?vram:gpu,8:vram,36:cpu,39:ram,21:ram.validity.valid?vram:ram})[res.error]
   if(bad){
     bad.setAttribute('aria-invalid','true')
     if(innerWidth<=980)bad.closest('label').after(error)
   }else form.querySelector('button[type=submit]').before(error)
   tray.replaceChildren();panel.innerHTML=empty;error.textContent=S[res.error]+(res.allowed?' · '+res.allowed.map(gib).join(' / '):'')
   if(link)link.href=link.href.split('#')[0]
   return false
  }
  if(link)link.href=link.href.split('#')[0]+'#'+new URLSearchParams({...state,gpu:state.os!=='mac'&&fitting.gpuKind(state.gpu).none?'CPU':state.gpu})
  const expanded=!!tray.querySelector('.fit-more[open]')
  const list=res.rows
  const first=list[0]
  const more=res.more
  const source=f=>f.repo?'<a class="fit-source" rel="noopener noreferrer" target="_blank" href="'+(f.site==='ms'?'https://modelscope.cn/models/':'https://huggingface.co/')+f.repo+'">'+S[42]+' ↗</a>':''
  const memory=f=>f.need?S[41]+' ≈ '+gib(f.need):''
  const perf=f=>window.modelEvidence.render(f,state,res.chip,data,limits)
  const note=f=>f.special?S[46]+' · '+S[16]:f.generic?'':S[23]
  const sizes=f=>'<div class="model-sizes">'+[S[14]+' '+gib(f.size),memory(f),S[13]+' '+gib(f.size*1.15+2),source(f)].filter(Boolean).join(' · ')+'</div>'
  error.textContent=''
  const tag=res.chip?res.chip+' · '+gib(state.ram)+' · '+S[43]:first.special?S[15]+' '+S[37]+' '+S[16]:!res.exact?S[11]:S[23]+(first.power.includes('Vulkan')?' '+S[18]:'')
  panel.innerHTML='<div class="fit-type">'+(res.exact?S[10]:S[24])+'</div><h3>'+first.name+'</h3><p class="variant">'+first.power+' · '+first.q+'</p>'+
   perf(first)+sizes(first)+'<p class="evidence">'+tag+(!res.fast?' '+S[22]:'')+'</p>'+
   '<div class="speed-guide">'+data.perf[9]+' '+data.perf[24]+'</div>'
  tray.innerHTML=(more.length?'<details class="fit-more"'+(expanded?' open':'')+'><summary>'+S[17]+' · '+more.length+'</summary><div class="option-grid">'+more.map(f=>'<article class="fit-option"><strong>'+f.name+'</strong><div class="variant">'+f.power+' · '+f.q+'</div>'+perf(f)+sizes(f)+(note(f)?'<div class="run-cap">'+note(f)+'</div>':'')+'</article>').join('')+'</div></details>':'')
  short(panel.querySelector('h3'),[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],380)
  return true
 }
 function fill(state){
  switchPlatform(Math.max(0,platforms.indexOf(state.os)))
  for(const input of inputs)input.value=String(state[input.id]??'').slice(0,80)
  memoryHints();refreshChoices();active=true;show(values())
 }
 function inspectGPU(){
  const g=fitting.gpuKind(gpu.value)
  if(g.allowed?.length===1)vram.value=g.allowed[0]
  else if(g.allowed&&!g.allowed.includes(+vram.value))vram.value=''
 }
 systems.forEach((b,i)=>on(b,'click',()=>{
   if(platforms[i]===os)return
   drafts.set(os,inputs.map(el=>el.value))
   reset(i)
   if(drafts.has(os))inputs.forEach((el,k)=>el.value=drafts.get(os)[k])
   memoryHints();refreshChoices()
   short(form,[{opacity:.65,transform:'translateY(5px)'},{opacity:1,transform:'none'}],230)
 }))
 on($('.clear'),'click',()=>{reset(platforms.indexOf(os));cpu.focus()})
 on(gpu,'change',()=>{inspectGPU();if(active)show(values())})
 on(form,'input',e=>{
  if(e.target===gpu)inspectGPU()
  if(e.target===cpu&&os==='mac')memoryHints()
  refreshChoices()
  if(active)show(values())
 })
 on(form,'submit',e=>{
  e.preventDefault();active=true
  const ok=show(values())
  if(innerWidth<=980){
   if(ok){
    document.activeElement?.blur()
    panel.scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})
   }else{
    const invalid=form.querySelector('[aria-invalid=true]')
    if(invalid){invalid.focus({preventScroll:true});invalid.closest('label').scrollIntoView({block:'start',behavior:'instant'})}
    else error.scrollIntoView({block:'center'})
   }
  }
 })
 const fragment=new URLSearchParams(location.hash.slice(1))
 reset(Math.max(0,platforms.indexOf(fragment.get("os"))))
 if(fragment.has('cpu'))fill(Object.fromEntries(fragment))
 window.demoHardware=fill
 window.keepHardware=()=>{
  const state={os,...Object.fromEntries(inputs.map(node=>[node.id,node.value]))},submitted=active
  return ()=>{
    reset(platforms.indexOf(state.os))
    for(const node of inputs)node.value=state[node.id]
    memoryHints();refreshChoices()
    if(submitted){active=true;show(values())}
  }
 }
 window.catalogFeed.stream(data,(doc,expired)=>{
   data.live=doc;data.expired=expired
   if(active)show(values())
 })
})()

;
'use strict'
const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 short(target,[{opacity:.05,transform:'translateY(34px)'},{opacity:1,transform:'translateY(0)'}],850)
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
function visible(el){
 const r=el.getBoundingClientRect()
 return r.top<innerHeight&&r.bottom>0
}
function playAmbient(clip,enabled){
 const run=enabled&&!reduced&&!document.hidden&&!window.tourHolding
 if(clip.dataset.running===String(run))return
 clip.dataset.running=String(run)
 if(run){clip.muted=true;clip.play().catch(()=>{if(clip.dataset.running==='true')clip.controls=true})}
 else clip.pause()
}
function draw(now){
 ticket=null
 const moving=!reduced&&!window.tourHolding&&!document.hidden
 t+=moving?Math.min((now-last)/1000,.075):0;last=now
 playAmbient(assembly,visible(assembly)&&!root.classList.contains('menu-visible'))
 playAmbient(sample,scene===1&&visible(sample))
 if(visible($('.track')))architecture()
 if(reduced&&!sample.controls)sample.controls=true
 if(scene===2&&visible(ribbon)){waves();if(moving)request()}
 $('#progress').style.transform='scaleX('+clamp(scrollY/(root.scrollHeight-innerHeight||1))+')'
}
function request(){if(!ticket)ticket=requestAnimationFrame(draw)}
on(window,'resize',request);on(window,'scroll',request);on(document,'visibilitychange',request)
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

;
'use strict'
;(()=>{
const sequence=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue
  sequence.unobserve(target)
  short(target,[{opacity:.05,transform:'translateY(18px)'},{opacity:1,transform:'none'}],680)
 }
},{threshold:.3})
all('.studio-head,.portfolio,.copy h2,.linux,.platforms').forEach(el=>sequence.observe(el))
})()

;
'use strict'
;(()=>{
 const videos=[...document.querySelectorAll('[data-ambient]')]
 const stages=[...document.querySelectorAll('.still-life,.robot-stage,.story-heading .artwork,.article-opening,.editorial-photo')]
 const showing=new Set()
 const isOn=()=>!document.hidden&&!reduced&&!window.tourHolding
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
 let active=-1,watching=false,inView=false,auto=!matchMedia('(max-width:980px)').matches&&!navigator.connection?.saveData,started=false,loadId=0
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
   if(document.hidden||(!inView&&!document.fullscreenElement)||auto&&reduced){
     movie.pause()
   }else if(watching||auto&&!started){
     started=true;watching=true
     play()
   }
 }
 new IntersectionObserver(([entry])=>{
   inView=entry.isIntersecting&&entry.intersectionRatio>=.52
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
   reel.scrollIntoView({block:'center',behavior:reduced?'instant':'smooth'})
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
 const zone=document.querySelector('.use-list')
 if(!zone)return
 const entries=Array.from(zone.querySelectorAll('.use-item'))
 const reveal=el=>{
   entries.forEach(other=>{other.open=el===other})
 }
 entries.forEach(el=>{
  el.querySelector('summary').addEventListener('click',e=>{
   e.preventDefault()
   const y=el.getBoundingClientRect().top
   reveal(el)
   const next=el.getBoundingClientRect().top
   if(next<80)window.scrollBy({top:next-Math.max(90,y),behavior:'instant'})
  })
 })
 function jump(){
  const target=location.hash==='#uses'?document.querySelector('#uses'):entries.find(e=>'#'+e.id===location.hash)
  if(target){if(entries.includes(target))reveal(target);requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}))}
 }
 window.addEventListener('hashchange',jump)
 window.addEventListener('load',jump,{once:true})
 jump()
})()

;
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
   const response=await fetch(url,req)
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
 function contact(topic){if(location.protocol!=='https:'){location.assign('https://slashmoon-desk.pages.dev');return}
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
 function myTickets(){if(location.protocol!=='https:'){location.assign('https://slashmoon-desk.pages.dev');return}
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
 for(const entry of all('.hero a[href="#planner"],.finish a[href="#planner"]')){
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
   short(planner,[{opacity:.62,transform:'translateY(16px)'},{opacity:1,transform:'none'}],380)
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
 on(window,'pageshow',()=>menus())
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
})()
