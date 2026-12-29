'use strict'
;(()=>{
 const hub=document.querySelector('.case-show')
 if(!hub)return
 const tabs=all('.case-tabs button'),views=all('.case-view')
 const locale=document.documentElement.lang
 const number=new Intl.NumberFormat(locale,{maximumFractionDigits:1})
 for(const view of views){
   const form=view.querySelector('form'),fields=[...form.querySelectorAll('input')]
   const [hours,spend]=form.querySelectorAll('output')
   const money=new Intl.NumberFormat(locale,{style:'currency',currency:form.dataset.currency,maximumFractionDigits:2})
   const chart=form.querySelector('.case-comparison')
   function recalc(){
     if(fields.some(f=>!Number.isFinite(f.valueAsNumber)||!f.validity.valid)){
       hours.textContent=spend.textContent='—';chart.hidden=true
       return
     }
     const [before,review,n,fee]=fields.map(f=>f.valueAsNumber)
     const after=review+Number(view.dataset.time)/60
     const saved=(before-after)*n
     chart.hidden=false
     const max=Math.max(before,after,0.001)
     chart.querySelectorAll('div').forEach((row,i)=>{
       const minutes=i?after:before
       row.querySelector('b').textContent=minutes>0&&minutes<.1?number.format(minutes*60)+' s':number.format(minutes)+' '+form.dataset.minute
       row.querySelector('i').style.setProperty('--amount',100*minutes/max+'%')
     })
     chart.querySelector('span').textContent=number.format(n)+' × '+money.format(fee)
     const unit=Math.abs(saved)>=60?60:1
     hours.textContent=number.format(saved/unit)+' '+(unit===1?form.dataset.minute:form.dataset.hour)
     spend.textContent=money.format(n*fee)
   }
   on(form,'input',recalc)
   on(form,'reset',()=>requestAnimationFrame(recalc))
   on(form,'submit',e=>e.preventDefault())
   recalc()
 }
 let active=views[0],visible=false,started=false,manual=false,pausedByScroll=false
 const current=()=>active.querySelector('video:not([hidden])')
 const play=v=>v.play().catch(()=>{v.controls=true})
 function sync(){
   const v=current()
   if(document.hidden||(!visible&&!document.fullscreenElement)||(!manual&&reduced)){
     if(!v.paused){pausedByScroll=true;v.pause()}
   }else if(pausedByScroll||!started&&!manual){
     pausedByScroll=false;started=true;play(v)
   }
 }
 const observer=new IntersectionObserver(entries=>{
   for(const e of entries)if(active.contains(e.target)){
     visible=e.isIntersecting&&e.intersectionRatio>=.38
     sync()
   }
 },{threshold:[0,.38]})
 for(const view of views){
   observer.observe(view.querySelector('.case-screen'))
   const btn=view.querySelector('[data-raw]')
   if(btn){
     const demo=view.querySelector('.case-take'),clip=view.querySelector('.train')
     const switchTo=raw=>{
       demo.pause();clip.pause();demo.hidden=raw;clip.hidden=!raw
       btn.setAttribute('aria-pressed',String(raw))
       btn.querySelector('span').textContent=raw?btn.dataset.back:btn.dataset.raw
       view.classList.toggle('show-clip',raw)
       const next=raw?clip:demo
       next.currentTime=0
       if((visible||manual)&&!document.hidden)play(next)
     }
     on(btn,'click',()=>{manual=true;switchTo(clip.hidden)})
     on(demo,'ended',()=>{if(active===view&&visible&&!reduced)switchTo(true)})
   }
   for(const v of view.querySelectorAll('video')){
     on(v,'play',()=>{if(!v.hidden&&active===view){started=true;pausedByScroll=false}else v.pause()})
     on(v,'pointerdown',()=>{manual=true})
     on(v,'keydown',()=>{manual=true})
   }
 }
 tabs.forEach((button,i)=>on(button,'click',()=>{
   const next=views[i]
   if(active!==next){
     current().pause();active.hidden=true;next.hidden=false;active=next
     tabs.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
     pausedByScroll=false
   }
   manual=true;started=true
   const raw=active.querySelector('[data-raw][aria-pressed=true]')
   if(raw)raw.click()
   else{const v=current();v.currentTime=0;play(v)}
   if(current().getBoundingClientRect().bottom>innerHeight)hub.scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})
 }))
 on(document,'visibilitychange',sync)
 on(document,'fullscreenchange',sync)
 on(motion,'click',sync)
 on(systemMotion,'change',sync)
})()
