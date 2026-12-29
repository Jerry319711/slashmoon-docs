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
