const $=s=>document.querySelector(s)
const root=document.documentElement
const t=JSON.parse($('#strings').textContent)
const language=$('.language')
const switchKey='niuge-switch'
const calcInputs=()=>[...document.querySelectorAll('#calc input')]
language.querySelectorAll('a').forEach(a=>a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 language.open=false
 const dest=new URL(a.href)
 dest.hash=location.hash
 const group=[...document.querySelectorAll('.filters button')].findIndex(b=>b.getAttribute('aria-pressed')==='true')
 try{
   localStorage.setItem('niuge-language',a.lang)
   if(a.lang!==root.lang)sessionStorage.setItem(switchKey,JSON.stringify({to:dest.pathname,group,values:calcInputs().map(el=>el.value)}))
 }catch{}
 if(a.lang!==root.lang)location.assign(dest.href)
}))
document.addEventListener('click',e=>{if(!language.contains(e.target))language.open=false})
language.addEventListener('focusout',e=>{if(e.relatedTarget&&!language.contains(e.relatedTarget))language.open=false})
addEventListener('pageshow',()=>{language.open=false})
$('#theme').onclick=()=>{
 const theme=root.dataset.theme==='dark'?'light':'dark'
 root.dataset.theme=theme
 try{localStorage.setItem('ng-theme',theme)}catch{}
}
const menu=$('#menu'),nav=$('#nav')
function toggle(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',String(open))
 menu.setAttribute('aria-label',open?t.collapse:t.open)
}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
document.querySelectorAll('dialog').forEach(d=>d.onclick=e=>{
 if(e.target!==d)return
 const r=d.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
})
document.querySelectorAll('[data-wx]').forEach(b=>b.onclick=()=>{
 $('#feedback').textContent=''
 $('#wechat').showModal()
})
$('#copy').onclick=async()=>{
 try{
  await navigator.clipboard.writeText('程序员牛哥')
  $('#feedback').textContent=t.copied
 }catch{
  const range=document.createRange()
  range.selectNodeContents($('#wechat strong'))
  const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range)
  $('#feedback').textContent=t.manual
 }
}
const filters=document.querySelectorAll('.filters button')
filters.forEach(b=>b.onclick=()=>{
 filters.forEach(f=>f.setAttribute('aria-pressed',String(f===b)))
 document.querySelectorAll('[data-category]').forEach(card=>card.hidden=b!==filters[0]&&b.textContent!==card.dataset.category)
 document.querySelectorAll(".collection").forEach(s=>s.hidden=!s.querySelector("[data-category]:not([hidden])"))
})
const input=$('#search input'),hits=$('#hits')
function search(){
 const words=input.value.trim().toLowerCase().split(/\s+/)
 hits.replaceChildren()
 for(const p of window.ngPosts){
   const all=(p.title+' '+p.category+' '+p.text).toLowerCase()
   if(!words.every(w=>all.includes(w)))continue
   const a=document.createElement('a'),meta=document.createElement('small'),title=document.createElement('strong')
   a.href=p.url;title.textContent=p.title
   const start=Math.max(0,p.text.toLowerCase().indexOf(words[0])-12)
   meta.textContent=p.category+' · '+(start?'…':'')+p.text.slice(start,start+52)+'…'
   a.append(title,meta);hits.append(a)
 }
 if(!hits.childElementCount)hits.textContent=t.empty
}
function find(){
 $('#search').showModal()
 input.value='';input.focus()
 if(window.ngPosts)return search()
 hits.textContent=t.loading
 const script=document.createElement('script')
 script.src=t.searchFile;script.onload=search
 script.onerror=()=>hits.textContent=t.error
 document.head.append(script)
}
input.oninput=()=>{if(window.ngPosts)search()}
$('#find').onclick=find
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){toggle(false);if(language.open){language.open=false;language.querySelector('summary').focus()}}
 if(e.key==='/'&&!$('dialog[open]')&&!e.target.matches('input,textarea')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();find()}
})
try{
 const state=JSON.parse(sessionStorage.getItem(switchKey))
 sessionStorage.removeItem(switchKey)
 if(state?.to===location.pathname){
   if(state.group>0)filters[state.group]?.click()
   calcInputs().forEach((el,i)=>el.value=state.values[i])
 }
}catch{}
if($('#calc')){
 const form=$('#calc'),out=$('output')
 const update=()=>{
  const [cost,n,revenue]=Array.from(form.querySelectorAll('input'),i=>i.valueAsNumber)
  if(!form.checkValidity()||![cost,n,revenue].every(v=>Number.isFinite(v)&&v<=1e12)){
    out.textContent=t.invalid;return
  }
  const profit=Math.round(revenue*100)-Math.round(cost*100)
  const money=v=>v>0&&v<0.005?t.small:v.toFixed(2)
  out.innerHTML=`<b>${profit===0?t.even:(profit>0?t.profit:t.loss)+(Math.abs(profit)/100).toFixed(2)+t.unit}</b>${t.cac}${money(cost/n)}${t.unit} · ${t.arpu}${money(revenue/n)}${t.unit}<br>${t.roas}${(100*revenue/cost).toFixed(1)}%`
 }
 form.oninput=update;form.onreset=()=>setTimeout(update);form.onsubmit=e=>e.preventDefault();update()
}
const progress=$('.progress')
if(progress){
 function scrollProgress(){progress.style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,root.scrollHeight-innerHeight))+')'}
 addEventListener('scroll',scrollProgress,{passive:true});addEventListener('resize',scrollProgress);scrollProgress()
}
