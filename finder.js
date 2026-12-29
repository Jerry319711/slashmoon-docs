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
