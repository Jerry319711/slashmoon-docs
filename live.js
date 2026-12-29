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
    const results=await Promise.allSettled(urls.map(url=>download(url,best)))
    const winner=results.filter(row=>row.status==='fulfilled').map(row=>row.value).sort((a,b)=>b.doc.revision-a.doc.revision)[0]
    if(winner){
      doc=winner.doc;best=doc.revision
      try{localStorage.setItem(cache,winner.text)}catch{}
    }
    paint(winner?2:doc?3:0)
   }finally{retry.disabled=false;busy=false}
  }
  retry.addEventListener('click',refresh)
  window.addEventListener('online',refresh)
  setInterval(()=>{if(!document.hidden)refresh()},900000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()>1000*(doc?.expires||data.recipes.expires))refresh()})
  refresh()
 }
 window.catalogFeed={stream,check}
})()
