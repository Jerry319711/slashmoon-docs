'use strict'
;(()=>{
 const dialog=$('#support')
 if(!dialog)return
 const [l,docs,revision,ai]=JSON.parse($('#help-labels').textContent)
 const form=$('#help-form'),input=form.querySelector('input')
 const answer=$('#help-answer'),nav=$('.support-nav')
 let abort
 const doc=id=>docs.find(row=>row.id===id)
 const normalize=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 // Route common intents first. Otherwise compare the text with the local question titles.
 const rules=[
 ['human',/人工|联系|聯絡|客服|工单|退款|退費|发票|發票|human|contact|support|refund|billing|rechnung|erstatt|reembolso|rembourse|invoice|someone|personne|atendimento|contato|kontakt|返金|担当者|問い合わせ|환불|상담|문의/],
 ['signature',/sha ?256|签名|簽章|簽名|signature|signatur|firma |assinatura|smartscreen|署名|서명/],
 ['update',/升级|更新失敗|更新失败|回退|還原|回滚|update|upgrade|rollback|mise a jour|atualiza|actualiza|aktualis|アップデート|업데이트/],
 ['memory',/内存不足|显存不足|顯示記憶體不足|显存不够|释放显存|清理显存|out of memory|oom\b|memoire insuffisante/],
 ['download',/下载.{0,5}(失败|中断|卡|慢)|download (failed|stalled|interrupted)/],
 ['slow',/回答慢|生成慢|很慢|slow replies|replies slow/],
 ['load',/oom|out of memory|not enough|load fail|won t load|cannot load|crash|不足|不够|不夠|加载|載入|爆显存|清理|释放|釋放|闪退|啟動失敗|启动失败|memory full|speicher knapp|startet nicht|ne demarre|insuffisant|falta de memoria|no arranca|nao abre|メモリ不足|起動し|부족|실행 실패/],
 ['privacy',/隐私|隱私|上传|上傳|离线|離線|断网|联网|privacy|private|offline|without (?:an? )?internet|sans internet|sin internet|sem internet|ohne internet|upload|privac|datos|daten|donnees|hors ligne|confidential|プライバシ|オフライン|개인|오프라인/],
 ['cost',/价格|價格|多少钱|多少錢|费用|費用|付费|付費|免费|免費|收费|收費|订阅|訂閱|token|额度|額度|price|cost|cout|pay|free|quota|abonn|abos|pr[eix]+s|grat|kosten|preco|precio|tarif|bezahl|無料|料金|무료|요금/],
 ['mac',/apple|macos|macbook|\bmac\b|苹果|蘋果|\bm[1-9]\b|統合メモリ|통합 메모리/],
 ['speed',/prefill|速度|测速|跑分|benchmark|slow|schnell|langsam|vitesse|velocidad|velocidade|속도/],
 ['linux',/linux|ubuntu|rocm|debian/],
 ['eight',/(?:^|\s|[^0-9])8 ?g(b|o|ib)? ?(显存|顯示記憶體|vram|de vram)|vram ?8 ?g/],
 ['gpu',/无独显|没有独显|没独显|沒有獨顯|集显|核显|cpu only|no gpu|without a gpu|sans carte|sin grafica|sem placa|ohne grafikkarte|内蔵|내장/],
 ['uncensored',/uncensored|无审核|無審核|无限制|sin censura|sans censure|sem censura/],
 ['creative',/生图|画图|繪圖|图片|圖片|视频|影片|剪辑|comfy|image|video|bilder|画像|영상/],
 ['cloud',/云端|云模型|雲端|cloud|api only|nube|nuvem/],
 ['hardware',/什么模型|什麼模型|能跑|跑得动|电脑配置|推荐|推薦|选型|配置推荐|内存|记忆体|顯示卡|显卡|显存|硬件|rtx|gpu|radeon|\brx ?\d|vram|\bram\b|how much memory|hardware|amd|cpu|my pc|mon pc|meu pc|mi pc|meinem pc|モデル選|내 pc/],
 ['trial',/下载|下載|试用|試用|安装|安裝|怎么用|windows|download|install|trial|essai|tester|teste|prueba|instala|インストール|설치/]
 ]
 const features=s=>{const t=normalize(s).replace(/ /g,'');return new Set(Array.from(t.slice(1),(_,i)=>t.slice(i,i+2)))}
 const index=docs.map(row=>[row,features(row.q)])
 function find(q){
   const text=normalize(q)
   const exact=docs.find(d=>normalize(d.q)===text)
   if(exact)return exact
   for(const [id,rx] of rules)if(rx.test(text))return doc(id)
   const f=features(q)
   let best=.44,match
   for(const [row,g] of index){
    const same=[...f].filter(t=>g.has(t)).length
    const score=2*same/(f.size+g.size)
    if(same>=3&&score>best){best=score;match=row}
   }
   return match
 }
 function node(parent,tag,text,cls){
   const n=document.createElement(tag);parent.append(n)
   if(text)n.textContent=text
   if(cls)n.className=cls
   return n
 }
 function button(label,fn,cls){
   const b=node(nav,'button',label,cls)
   on(b,'click',fn);return b
 }
 function start(title){
   answer.replaceChildren();nav.replaceChildren()
   const h=node(answer,'h2',title);h.tabIndex=-1
   form.hidden=true
   if(dialog.open)h.focus({preventScroll:true})
   $('.support-body').scrollTop=0
   short(answer,[{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}],220)
 }
 const original=input.placeholder
 let turns=[],profile={},useSpecs=false
 function resetChat(){turns=[];profile={};useSpecs=false;input.placeholder=original;dialog.classList.remove('talking')}
 function hardware(){
   const panel=node(answer,'details','','support-spec')
   const summary=node(panel,'summary',ai[10])
   const group=node(panel,'div','','spec-fields')
   const fields={}
   const initial=Object.keys(profile).length?profile:{
     os:$('#machine')?['win','mac','linux'][Array.from(all('[data-platform]')).findIndex(b=>b.getAttribute('aria-pressed')==='true')]:'other',
     cpu:$('#cpu')?.value,ramTotal:$('#ram')?.value,gpu:$('#gpu')?.value,vramTotal:$('#vram')?.value
   }
   for(const [k,title] of Object.entries({os:ai[18],cpu:'CPU',ramTotal:'RAM · GiB',freeRam:ai[11]+' · GiB',gpu:'GPU',vramTotal:'VRAM · GiB',freeVram:ai[12]+' · GiB',diskFree:ai[13]+' · GiB'})){
    const label=node(group,'label',title)
    const el=fields[k]=node(label,k==='os'?'select':'input')
    if(k==='os')for(const [v,t] of Object.entries({other:ai[19],win:'Windows',mac:'Apple Silicon',linux:'Linux'}))node(el,'option',t).value=v
    else if(k==='cpu'||k==='gpu'){el.maxLength=72;el.pattern='[\\p{L}\\p{N} \\(\\)®™+.,_\\-]{1,72}'}
    else {el.type='number';el.step='any';el.min=0;el.max=1048576}
    el.value=initial[k]??''
   }
   function os(){for(const k of ['gpu','vramTotal','freeVram'])fields[k].parentElement.hidden=fields.os.value==='mac'}
   on(fields.os,'change',os);os()
   const check=(text,checked)=>{
    const lab=node(panel,'label','','help-mode'),box=node(lab,'input')
    box.type='checkbox';box.checked=checked;node(lab,'span',text);return box
   }
   const active=check(ai[14],!!profile.busy)
   const include=check(ai[10],useSpecs);include.id='spec-include'
   const state=()=>{summary.textContent=(include.checked?'✓ ':'')+ai[10]}
   on(include,'change',state);state()
   for(const el of Object.values(fields))on(el,'input',()=>{include.checked=true;state()})
   on(active,'change',()=>{include.checked=true;state()})
   return ()=>{
    useSpecs=include.checked
    if(!useSpecs){profile={};return {}}
    const next={}
    for(const [k,el] of Object.entries(fields)){
     if(el.parentElement.hidden||!el.value.trim())continue
     el.setCustomValidity('')
     if(!el.checkValidity()){panel.open=true;el.reportValidity();return null}
     next[k]=el.type==='number'?Number(el.value):el.value.trim()
    }
    for(const [a,b] of [['freeRam','ramTotal'],['freeVram','vramTotal']]){
     if(next[a]>next[b]){panel.open=true;fields[a].setCustomValidity(ai[17]);fields[a].reportValidity();return null}
    }
    if(active.checked)next.busy=true
    return profile=next
   }
 }
 let readDevice
 function transcript(){
   answer.replaceChildren();nav.replaceChildren()
   dialog.classList.add('talking')
   for(const t of turns){
    node(answer,'div',t.q,'user-line')
    node(answer,'small',t.note,'ai-state')
    node(answer,'p',t.text)
   }
 }
 function conversation(question,out,sources){
   const t={q:question,note:ai[3],text:out.answer}
   if(out.diagnosis)Object.assign(t,{issue:out.diagnosis.issue,step:out.diagnosis.step})
   if(t.issue==='solved'){turns=[];profile={};useSpecs=false}
   if(useSpecs&&out.diagnosis)for(const k of ['freeRam','freeVram','diskFree']){
    const v=out.diagnosis.facts?.[k]
    if(typeof v==='number'&&k in profile)profile[k]=v
   }
   turns=[...turns.slice(-4),t]
   transcript()
   const a=node(answer,'a',ai[6]+' ↗','ask-link');a.href=sources[0].url;on(a,'click',()=>dialog.close())
   readDevice=hardware()
   form.hidden=false;input.placeholder=ai[15]
   button(l[11],()=>contact(sources[0].q),'ask-choice')
   button(ai[16],home,'ask-contact')
   const body=$('.support-body')
   body.scrollTop=body.scrollHeight
   input.focus({preventScroll:true})
 }
 function askMode(){node(answer,'small',l[2])}
 function ask(question,hit){respond(hit)}
 function topics(){
   for(const id of ['hardware','load','cost','trial'])button(doc(id).q,()=>ask(doc(id).q,doc(id)),'ask-choice')
   button(l[6],()=>contact(),'ask-contact')
 }
 function home(){
   resetChat()
   input.value=''
   start(l[1]);askMode();form.hidden=false;topics()
 }
 function contact(topic){
   resetChat()
   start(l[6])
   const endpoint=dialog.dataset.contact
   node(answer,'p',endpoint?l[20]:l[12])
   const note=node(answer,'textarea')
   note.setAttribute('aria-label',l[13]);note.spellcheck=false
   note.value=['MoliDesk · '+l[13],topic||'',l[17]+' — ',l[18]+' — ',l[19]+' — '].join('\n')
   node(answer,'small',l[21]+' · '+l[20])
   const btn=button(l[14],async()=>{
     try{await navigator.clipboard.writeText(note.value);btn.textContent=l[15]}
     catch{note.focus();note.select();btn.textContent=l[13]}
   },'ask-choice')
   on(note,'input',()=>btn.textContent=l[14])
   if(endpoint){
     const a=node(nav,'a',l[23],'ask-choice')
     a.href=endpoint;a.target='_blank';a.rel='noopener noreferrer'
   }
   button(l[16],home,'ask-contact')
 }
 function respond(row,note,sources=[]){
   resetChat()
   if(row?.id==='human'){contact();return}
   if(!row){start(note||l[9]);askMode();form.hidden=false;topics();return}
   start(row.q);if(note)node(answer,'small',note,'ai-state');node(answer,'p',row.answer)
   const a=node(answer,'a',(row.id==='hardware'?l[25]:l[10])+' ↗','ask-link')
   a.href=row.url
   on(a,'click',()=>dialog.close())
   for(const other of sources.slice(1)){
    if(other.url===row.url)continue
    const link=node(answer,'a',other.q+' ↗','ask-link')
    link.href=other.url;on(link,'click',()=>dialog.close())
   }
   button(l[11],()=>contact(row.q),'ask-choice')
   button(l[22],home,'ask-contact')
 }
 on(form,'submit',e=>{
  e.preventDefault()
  if(input.value.trim()&&!form.hidden){const q=input.value.trim();input.value='';ask(q,find(q))}
 })
 function openHelp(){
   if(dialog.open)return
   home();dialog.showModal()
   if(innerWidth>760)input.focus()
 }
 all('.ask-open').forEach(b=>on(b,'click',openHelp))
 function deepLink(){if(location.hash==='#help')openHelp()}
 on(window,'hashchange',deepLink);deepLink()
 on($('.ask-close'),'click',()=>dialog.close())
 on(dialog,'close',()=>{resetChat();readDevice=null;abort?.abort();abort=null;if(location.hash==='#help')history.replaceState(null,'',location.pathname+location.search);answer.replaceChildren();nav.replaceChildren();input.value=''})
 on(dialog,'click',e=>{
  if(e.target!==dialog)return
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 })
})()
