'use strict'
;(()=>{
 const page=document.querySelector('.resource')
 if(!page)return
 const search=page.querySelector('input[type=search]')
 if(search){
  const rows=Array.from(page.querySelectorAll('[data-entry]')).map(row=>[row,row.textContent.toLowerCase()])
  const output=page.querySelector('.lookup output')
  const sync=()=>{
   const terms=search.value.trim().toLowerCase().split(/\s+/)
   let n=0
   for(const [row,text] of rows){row.hidden=!terms.every(term=>text.includes(term));if(!row.hidden)n++}
   output.value=n+' / '+rows.length
   page.querySelector('.empty-search').hidden=n>0
  }
  search.oninput=sync
  sync()
 }
 const file=page.querySelector('input[type=file]')
 if(file){
  const output=page.querySelector('.check-file output')
  let seq=0
  file.onchange=async()=>{
   const task=++seq,f=file.files[0],d=file.dataset
   output.textContent=f?'…':''
   output.removeAttribute('data-good')
   if(!f)return
   const show=match=>{
    if(seq!==task)return
    output.dataset.good=String(match)
    output.textContent=f.name+' · '+(match?d.ok:d.bad)
   }
   if((f.size/1e6).toFixed(1)!==d.size)return show(false)
   try{
    const hash=await crypto.subtle.digest('SHA-256',await f.arrayBuffer())
    show(Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')===d.sha)
   }catch{if(task===seq)output.textContent=d.error}
  }
 }
})()
