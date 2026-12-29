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
