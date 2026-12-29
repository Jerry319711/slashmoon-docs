'use strict'
;(()=>{
const sequence=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue
  sequence.unobserve(target)
  short(target,[{opacity:.05,transform:'translateY(18px)'},{opacity:1,transform:'none'}],680)
 }
},{threshold:.3})
all('.studio-head,.portfolio,.copy h2,.linux,.platforms').forEach(el=>sequence.observe(el))
})()
