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
