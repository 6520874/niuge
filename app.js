const $=s=>document.querySelector(s)
const root=document.documentElement
$('#theme').onclick=()=>{
 const theme=root.dataset.theme==='dark'?'light':'dark'
 root.dataset.theme=theme
 try{localStorage.setItem('ng-theme',theme)}catch{}
}
const menu=$('#menu'),nav=$('#nav')
function toggle(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',String(open))
 menu.setAttribute('aria-label',open?'收起导航':'展开导航')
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
  $('#feedback').textContent='已复制，去微信搜索吧'
 }catch{
  const range=document.createRange()
  range.selectNodeContents($('#wechat strong'))
  const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range)
  $('#feedback').textContent='请手动复制选中的名称'
 }
}
const filters=document.querySelectorAll('.filters button')
filters.forEach(b=>b.onclick=()=>{
 filters.forEach(f=>f.setAttribute('aria-pressed',String(f===b)))
 document.querySelectorAll('[data-category]').forEach(card=>card.hidden=b!==filters[0]&&b.textContent!==card.dataset.category)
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
 if(!hits.childElementCount)hits.textContent='没有找到相关文章，换个关键词试试。'
}
function find(){
 $('#search').showModal()
 input.value='';input.focus()
 if(window.ngPosts)return search()
 hits.textContent='正在载入文章…'
 const script=document.createElement('script')
 script.src='search.js';script.onload=search
 script.onerror=()=>hits.textContent='文章加载失败，请关闭后重试。'
 document.head.append(script)
}
input.oninput=()=>{if(window.ngPosts)search()}
$('#find').onclick=find
window.addEventListener('keydown',e=>{
 if(e.key==='Escape')toggle(false)
 if(e.key==='/'&&!$('dialog[open]')&&!e.target.matches('input,textarea')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();find()}
})
if($('#calc')){
 const form=$('#calc'),out=$('output')
 const update=()=>{
  const [cost,n,revenue]=Array.from(form.querySelectorAll('input'),i=>i.valueAsNumber)
  if(!form.checkValidity()||![cost,n,revenue].every(v=>Number.isFinite(v)&&v<=1e12)){
    out.textContent='请填写有效金额和正整数人数，投放总额须大于 0，金额最多两位小数，每项不超过一万亿。';return
  }
  const profit=Math.round(revenue*100)-Math.round(cost*100)
  const money=v=>v>0&&v<0.005?'不足 0.01':v.toFixed(2)
  out.innerHTML=`<b>${profit===0?'刚好收回投放费':(profit>0?'扣除投放费后剩余 ':'距回本还差 ')+(Math.abs(profit)/100).toFixed(2)+' 元'}</b>单个玩家成本 ${money(cost/n)} 元 · 人均净收入 ${money(revenue/n)} 元<br>广告支出回报率（ROAS） ${(100*revenue/cost).toFixed(1)}%`
 }
 form.oninput=update;form.onreset=()=>setTimeout(update);form.onsubmit=e=>e.preventDefault();update()
}
const progress=$('.progress')
if(progress){
 function scrollProgress(){progress.style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,root.scrollHeight-innerHeight))+')'}
 addEventListener('scroll',scrollProgress,{passive:true});addEventListener('resize',scrollProgress);scrollProgress()
}
