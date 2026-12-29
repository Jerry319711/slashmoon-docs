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
