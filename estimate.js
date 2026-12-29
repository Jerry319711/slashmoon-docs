/* Local estimates only. Catalog sizes are bytes. RAM and disk counts are binary GB.
   A conservative full load on one device, never the sum of multiple GPUs. */
(function(global){
const GiB=2**30
function estimate(weights,{os='win',ram,vram,disk,goal=0}){
 const unified=os==='mac'
 if(![ram,vram,disk].every(v=>Number.isFinite(v)&&v<=1048576)||ram<=0||disk<=0||vram<0)return {error:'invalid'}
 const system=unified?Math.min(ram-3,ram*.75):ram-Math.max(2,Math.min(16,ram*.18))
 const valid=[]
 for(const m of weights){
  const size=m.bytes/GiB
  const storage=Math.ceil((size*1.15+2)*10)/10
  const reserve=Math.max(2,size*.25)
  const gpu=!unified&&vram>=size+reserve
  const limit=gpu?Math.min(system,vram):system
  if(!gpu&&!unified&&(size>3||(ram<12&&size>1)))continue
  if(limit<size+reserve)continue
  const ctx=[32768,16384,8192,4096,2048].find(n=>n<=(m.cap||8192)&&
    n<=(gpu||unified?32768:16384)&&size+1+(m.kv?m.kv*1.25:256*1024)*n/GiB<=limit)
  if(!ctx)continue
  const need=Math.max(size+reserve,size+1+(m.kv?m.kv*1.25:256*1024)*ctx/GiB)
  const power=unified?'Metal':gpu?'Vulkan':'CPU'
  const priority=goal===1?Math.min(2,m.params):goal===2?m.params:Math.min(35,m.params)
  const tier=goal===2?m.q.includes('Q8')?3:m.q.includes('Q6')?2:1:0
  const score=[priority,tier,goal===1?-size:0,m.source!=='pool'?1:0,goal===0&&m.params<=35?1:0,-size]
  valid.push({...m,gpu,power,size,storage,limit,ctx,need,score})
 }
 if(!valid.length)return {error:'ram'}
 const fits=valid.filter(m=>m.storage<=disk)
 if(!fits.length)return {error:'disk',min:Math.min(...valid.map(m=>m.storage))}
 fits.sort((a,b)=>{for(let i=0;i<a.score.length;i++){const d=b.score[i]-a.score[i];if(d)return d}return 0})
 return {fits}
}
global.estimate=estimate
})(typeof window==='undefined'?module.exports:window)
