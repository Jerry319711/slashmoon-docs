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
