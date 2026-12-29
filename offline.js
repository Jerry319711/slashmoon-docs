'use strict'
// Only public files emitted by this build. Never store form data, API responses,
// cross-origin resources, partial media, or URLs containing query parameters.
const documents=new Set(["/","/benchmarks-de.html","/benchmarks-en.html","/benchmarks-es.html","/benchmarks-fr.html","/benchmarks-ja.html","/benchmarks-ko.html","/benchmarks-pt.html","/benchmarks-zh-CN.html","/benchmarks-zh-TW.html","/blog-amd-linux-de.html","/blog-amd-linux-en.html","/blog-amd-linux-es.html","/blog-amd-linux-fr.html","/blog-amd-linux-ja.html","/blog-amd-linux-ko.html","/blog-amd-linux-pt.html","/blog-amd-linux-zh-CN.html","/blog-amd-linux-zh-TW.html","/blog-amd-speed-de.html","/blog-amd-speed-en.html","/blog-amd-speed-es.html","/blog-amd-speed-fr.html","/blog-amd-speed-ja.html","/blog-amd-speed-ko.html","/blog-amd-speed-pt.html","/blog-amd-speed-zh-CN.html","/blog-amd-speed-zh-TW.html","/blog-creative-upgrade-de.html","/blog-creative-upgrade-en.html","/blog-creative-upgrade-es.html","/blog-creative-upgrade-fr.html","/blog-creative-upgrade-ja.html","/blog-creative-upgrade-ko.html","/blog-creative-upgrade-pt.html","/blog-creative-upgrade-zh-CN.html","/blog-creative-upgrade-zh-TW.html","/blog-de.html","/blog-en.html","/blog-engine-upgrade-de.html","/blog-engine-upgrade-en.html","/blog-engine-upgrade-es.html","/blog-engine-upgrade-fr.html","/blog-engine-upgrade-ja.html","/blog-engine-upgrade-ko.html","/blog-engine-upgrade-pt.html","/blog-engine-upgrade-zh-CN.html","/blog-engine-upgrade-zh-TW.html","/blog-es.html","/blog-fr.html","/blog-gguf-size-de.html","/blog-gguf-size-en.html","/blog-gguf-size-es.html","/blog-gguf-size-fr.html","/blog-gguf-size-ja.html","/blog-gguf-size-ko.html","/blog-gguf-size-pt.html","/blog-gguf-size-zh-CN.html","/blog-gguf-size-zh-TW.html","/blog-gpu-8gb-de.html","/blog-gpu-8gb-en.html","/blog-gpu-8gb-es.html","/blog-gpu-8gb-fr.html","/blog-gpu-8gb-ja.html","/blog-gpu-8gb-ko.html","/blog-gpu-8gb-pt.html","/blog-gpu-8gb-zh-CN.html","/blog-gpu-8gb-zh-TW.html","/blog-ja.html","/blog-ko.html","/blog-llama-version-de.html","/blog-llama-version-en.html","/blog-llama-version-es.html","/blog-llama-version-fr.html","/blog-llama-version-ja.html","/blog-llama-version-ko.html","/blog-llama-version-pt.html","/blog-llama-version-zh-CN.html","/blog-llama-version-zh-TW.html","/blog-load-memory-de.html","/blog-load-memory-en.html","/blog-load-memory-es.html","/blog-load-memory-fr.html","/blog-load-memory-ja.html","/blog-load-memory-ko.html","/blog-load-memory-pt.html","/blog-load-memory-zh-CN.html","/blog-load-memory-zh-TW.html","/blog-local-cost-de.html","/blog-local-cost-en.html","/blog-local-cost-es.html","/blog-local-cost-fr.html","/blog-local-cost-ja.html","/blog-local-cost-ko.html","/blog-local-cost-pt.html","/blog-local-cost-zh-CN.html","/blog-local-cost-zh-TW.html","/blog-mac-memory-de.html","/blog-mac-memory-en.html","/blog-mac-memory-es.html","/blog-mac-memory-fr.html","/blog-mac-memory-ja.html","/blog-mac-memory-ko.html","/blog-mac-memory-pt.html","/blog-mac-memory-zh-CN.html","/blog-mac-memory-zh-TW.html","/blog-prefill-decode-de.html","/blog-prefill-decode-en.html","/blog-prefill-decode-es.html","/blog-prefill-decode-fr.html","/blog-prefill-decode-ja.html","/blog-prefill-decode-ko.html","/blog-prefill-decode-pt.html","/blog-prefill-decode-zh-CN.html","/blog-prefill-decode-zh-TW.html","/blog-pt.html","/blog-tatami-de.html","/blog-tatami-en.html","/blog-tatami-es.html","/blog-tatami-fr.html","/blog-tatami-ja.html","/blog-tatami-ko.html","/blog-tatami-pt.html","/blog-tatami-zh-CN.html","/blog-tatami-zh-TW.html","/blog-voyager-de.html","/blog-voyager-en.html","/blog-voyager-es.html","/blog-voyager-fr.html","/blog-voyager-ja.html","/blog-voyager-ko.html","/blog-voyager-pt.html","/blog-voyager-zh-CN.html","/blog-voyager-zh-TW.html","/blog-zh-CN.html","/blog-zh-TW.html","/de.html","/download-de.html","/download-en.html","/download-es.html","/download-fr.html","/download-ja.html","/download-ko.html","/download-pt.html","/download-zh-CN.html","/download-zh-TW.html","/en.html","/es.html","/examples-de.html","/examples-en.html","/examples-es.html","/examples-fr.html","/examples-ja.html","/examples-ko.html","/examples-pt.html","/examples-zh-CN.html","/examples-zh-TW.html","/faq-de.html","/faq-en.html","/faq-es.html","/faq-fr.html","/faq-ja.html","/faq-ko.html","/faq-pt.html","/faq-zh-CN.html","/faq-zh-TW.html","/features-de.html","/features-en.html","/features-es.html","/features-fr.html","/features-ja.html","/features-ko.html","/features-pt.html","/features-zh-CN.html","/features-zh-TW.html","/fr.html","/hardware-de.html","/hardware-en.html","/hardware-es.html","/hardware-fr.html","/hardware-ja.html","/hardware-ko.html","/hardware-pt.html","/hardware-zh-CN.html","/hardware-zh-TW.html","/help-de.html","/help-en.html","/help-es.html","/help-fr.html","/help-ja.html","/help-ko.html","/help-pt.html","/help-zh-CN.html","/help-zh-TW.html","/index.html","/install-de.html","/install-en.html","/install-es.html","/install-fr.html","/install-ja.html","/install-ko.html","/install-pt.html","/install-zh-CN.html","/install-zh-TW.html","/ja.html","/ko.html","/licenses-de.html","/licenses-en.html","/licenses-es.html","/licenses-fr.html","/licenses-ja.html","/licenses-ko.html","/licenses-pt.html","/licenses-zh-CN.html","/licenses-zh-TW.html","/life-de.html","/life-en.html","/life-es.html","/life-fr.html","/life-ja.html","/life-ko.html","/life-pt.html","/life-zh-CN.html","/life-zh-TW.html","/models-de.html","/models-en.html","/models-es.html","/models-fr.html","/models-ja.html","/models-ko.html","/models-pt.html","/models-zh-CN.html","/models-zh-TW.html","/music-de.html","/music-en.html","/music-es.html","/music-fr.html","/music-ja.html","/music-ko.html","/music-pt.html","/music-zh-CN.html","/music-zh-TW.html","/play-de.html","/play-en.html","/play-es.html","/play-fr.html","/play-ja.html","/play-ko.html","/play-pt.html","/play-zh-CN.html","/play-zh-TW.html","/pt.html","/verify-de.html","/verify-en.html","/verify-es.html","/verify-fr.html","/verify-ja.html","/verify-ko.html","/verify-pt.html","/verify-zh-CN.html","/verify-zh-TW.html","/work-de.html","/work-en.html","/work-es.html","/work-fr.html","/work-ja.html","/work-ko.html","/work-pt.html","/work-zh-CN.html","/work-zh-TW.html","/zh-CN.html","/zh-TW.html"])
const assets=new Set(["/desk-029763335e2e.js","/desk-09997e7095f6.js","/desk-30ace585e39f.js","/desk-9ca4eb9f66ef.js","/desk-afda6dd6f543.js","/desk-bcd8f8bffec5.js","/desk-ec808ab433d4.js","/media/brand.svg","/media/moli-assembly.jpg","/site-52433b1bfbd6.css","/site-61a06cb6d59e.css","/site-7a244a372350.css","/site-85cfb3d92d27.css","/site-c310069599eb.css","/site-f73b35b59238.css"])
const cacheName='slashmoon-docs-v1'
const home=self.location.origin
const localAsset=p=>assets.has(p)&&/^\/(desk|site)-[0-9a-f]{12}\./.test(p)
const good=(r,p)=>r?.status===200 && !r.redirected && r.url===home+p &&
 !/no-store|private/i.test(r.headers.get('cache-control')||'') &&
 (!documents.has(p)||r.headers.get('content-type')?.includes('text/html'))
async function remember(cache,p,r){
 if(good(r,p))await cache.put(home+p,r.clone())
}
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('message',e=>{
 if(e.data?.type!=='warm-doc' || !e.source?.url)return
 const client=new URL(e.source.url)
 if(client.origin!==home || client.search || !documents.has(client.pathname))return
 const paths=[client.pathname,'/',...e.data.assets.slice(0,5).filter(p=>assets.has(p))]
 e.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  await Promise.allSettled(paths.map(async p=>{
   const req=new Request(home+p,{cache:'only-if-cached',mode:'same-origin'})
   const r=await fetch(req)
   if(good(r,p))await remember(cache,p,r)
  }))
 })().catch(()=>{}))
})
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||req.headers.has('range')||req.headers.has('authorization'))return
 const u=new URL(req.url),p=u.pathname
 if(u.origin!==home || u.search || (!documents.has(p)&&!assets.has(p)))return
 if(req.cache==='no-store')return
 let finish
 e.waitUntil(new Promise(resolve=>{finish=resolve}))
 e.respondWith((async()=>{
  let cache,saved
  try{
   cache=await caches.open(cacheName)
   saved=await cache.match(home+p)
  }catch{}
  if(saved && !localAsset(p) && !(Date.now()-Date.parse(saved.headers.get('date'))<86400000))saved=null
  if(saved && localAsset(p) && req.cache!=='reload'){finish();return saved}
  const network=fetch(req).then(r=>{
   if(cache && good(r,p))remember(cache,p,r).catch(()=>{}).finally(finish)
   else finish()
   if(saved && r.status>=500)return saved
   return r
  },error=>{
   finish()
   if(saved)return saved
   throw error
  })
  if(!saved)return network
  return Promise.race([network,new Promise(resolve=>setTimeout(()=>resolve(saved),3500))])
 })().catch(err=>{finish();throw err}))
})
