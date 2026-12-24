const main=document.querySelector('main')
function read(k,f){try{return JSON.parse(localStorage.getItem('ww:'+k))??f}catch{return f}}
function save(k,v){try{localStorage.setItem('ww:'+k,JSON.stringify(v));return true}catch{return false}}
let zh=read('zh',false), logs=read('logs',[]), page='form', item, saved=true
const t=(en,cn)=>zh?cn:en
const initial=()=>({cat:0,price:'',budget:'',currency:read('currency','USD'),need:1,use:1})
let data=initial()
const currencies={USD:'$',CNY:'¥',EUR:'€',GBP:'£',CAD:'C$',AUD:'A$',HKD:'HK$',SGD:'S$',TWD:'NT$'}
logs=Array.isArray(logs)?logs.filter(x=>x&&[x.cat,x.need,x.use].every(v=>[0,1,2].includes(v))&&Number.isFinite(x.price)&&Number.isFinite(x.budget)&&Object.hasOwn(currencies,x.currency)&&typeof x.currency==='string'):[]
const icons=[
'<path fill="#88b9db" d="M16 5q8 9 16 0l13 8-6 11-6-3v22H15V21l-6 3-6-11z"/><path d="M13 7q11 15 22 0M16 38h16"/>',
'<path d="M28 19 39 3m-6 17L46 7M11 14q-5-4 0-9m7 9q-5-4 0-10"/><path fill="#ffcf60" d="M4 22q17-12 40 0"/><path fill="#ef9167" d="M4 22h40q-2 18-20 18T4 22Z"/><path d="M6 28h36M17 41h14"/>',
'<path fill="#c6b2df" d="M9 15h30l4 27H5Z"/><path d="M16 20V12a8 8 0 0 1 16 0v8M19 29q5 7 10 0"/>'
]
const cats=()=>t(['Clothes','Eating out','Other'],['衣服','外食','其他'])
const questions=()=>[
[t('How often will you wear it?','预计穿多少次？'),t(['1–4 times','5–19 times','20+ times'],['1–4 次','5–19 次','20 次以上'])],
[t('What’s the occasion?','这顿饭是为了什么？'),t(['A craving','Convenience','Time together'],['解馋','省时间','和亲友相聚'])],
[t('How long have you wanted it?','想买多久了？'),t(['Just today','A few days','Weeks'],['刚刚心动','几天','好几周'])]]
function group(key,title,opts){
 return '<h3>'+title+'</h3><div role="group" aria-label="'+title+'" class="row '+(key==='cat'?'categories':'')+'">'+opts.map((x,i)=>`<button type="button" data-key="${key}" data-i="${i}" aria-pressed="${data[key]===i}">${key==='cat'?'<svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="#242d23" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">'+icons[i]+'</svg>':''}${x}</button>`).join('')+'</div>'
}
function field(key,title){
 return `<div><label for="${key}">${title}</label><div class="box">${key==='price'?`<select aria-label="${t('Currency','币种')}">${Object.keys(currencies).map(c=>'<option '+(data.currency===c?'selected':'')+'>'+c+'</option>').join('')}</select>`:currencies[data.currency]}<input required type="number" min="${key==='price'?0.01:0}" max="999999999" step="0.01" id="${key}" inputmode="decimal" placeholder="0.00" value="${data[key]}"></div></div>`
}
function form(){
 const [q,opts]=questions()[data.cat]
 main.innerHTML=`<section><div><h1>${t('Worth it?','值得买吗？')}</h1><p>${t('A quick check before you spend.','花钱之前，听听钱包的意见。')}</p></div><img src="wallet.svg" alt=""></section>
 <form>${group('cat',t('What’s on your mind?','想买什么？'),cats())}
 <div class="row">${field('price',t('Price','价格'))}${field('budget',t('Spending money left','剩余可用预算'))}</div>
 ${group('need',t('How much do you need it?','有多需要？'),t(['Just want it','Useful','Essential'],['就是想要','挺有用','必需品']))}
 ${group('use',q,opts)}
 <button class="primary">${t('Get my score','查看评分')}　→</button></form>
 <small>${t('Use the budget you have left after bills and essentials.','请填写扣除账单和生活必需开支后的可用预算。')}</small>`
 main.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  item={...data,price:Number(data.price),budget:Number(data.budget),date:Date.now()}
  logs=[item,...logs].slice(0,50)
  saved=save('logs',logs)
  go('result')
 }
}
function points(x){
 const r=x.price/x.budget
 return [r>1?0:Math.round(50*(1-r)),x.need*15,[0,10,20][x.use]]
}
function score(x){return Math.min(x.price>x.budget?29:100,points(x).reduce((a,b)=>a+b))}
function result(){
 const x=item,s=score(x),[b,n,u]=points(x),over=x.price>x.budget
 const verdict=over?t('Over budget','超出预算了'):s>=75?t('Looks worth it','值得考虑'):s>=50?t('Give it a moment','先想一想'):t('Hold off','先等等')
 const tip=over?t('Look for a lower price or revisit when you have more room.','换个更低的价格，或等预算宽裕些再看。'):s>=75?t('It fits your budget and you have a good reason for it.','预算够用，也有明确的购买理由。'):[
 t('Picture three outfits you’d wear it with before you buy.','先想想能搭出哪三套衣服。'),
 t('Would a less expensive meal hit the spot too?','换个便宜点的选择，也能吃得满足吗？'),
 t('Sleep on it and see if you still want it tomorrow.','睡一觉，明天看看还想不想买。')][x.cat]
 const delta=Math.abs(x.budget-x.price).toLocaleString(zh?'zh-CN':'en-US',{style:'currency',currency:x.currency})
 const share=t('My '+cats()[x.cat].toLowerCase()+' score on Wallet, Wait! is ','我在「钱包请等等」的'+cats()[x.cat]+'消费评分是 ')+s+'/100 · '+verdict+' '+location.href.split(/[?#]/)[0]
 main.innerHTML=`<section><div><p>${cats()[x.cat]} · ${x.currency} ${x.price}</p><div class="score">${s}<span>/100</span></div></div><img src="wallet.svg" alt=""></section>
 <h2>${verdict}</h2><aside><b>${over?t('Over by ','超出 '):t('Left after purchase · ','购买后剩余 ')}${delta}</b><p>${tip}</p>
 <details><summary>${t('How it’s scored','评分方式')}</summary>
 <p>${t('Budget left as a share of your starting amount','购买后预算剩余比例')} · ${b}/50<br>${t('Need','需要程度')} · ${n}/30<br>${questions()[x.cat][1][x.use]} · ${u}/20</p>
 ${t('Each question gives 0, half or full points from left to right. Over-budget scores are capped at 29.','每题从左到右依次得零分、一半或满分。超预算时总分最高 29 分。')}</details></aside>
 <button class="primary" id="edit">${t('Adjust answers','调整答案')}</button>
 <div class="row"><button id="reset">${t('New check','再测一笔')}</button><a rel="noopener noreferrer" target="_blank" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(share)}">${t('Share on X','分享到 X')}</a></div>
 <footer><small>${saved?t('Saved on this device. Sharing leaves out amounts.','已保存在本机。分享不含金额。'):t('Storage unavailable. Session only.','无法保存，仅本次会话有效。')}</small></footer>`
 document.querySelector('#edit').onclick=()=>{data={...x};go('form')}
 document.querySelector('#reset').onclick=()=>{data=initial();go('form')}
}
function historyView(){
 main.innerHTML='<h2>'+t('History','历史记录')+'</h2><p>'+t('Your last 50 checks in this browser.','仅在此浏览器保留最近 50 次评分。')+'</p>'+logs.map((x,i)=>`<article><button data-open="${i}">${cats()[x.cat]} · ${x.currency} ${x.price}<small>${new Date(x.date).toLocaleString(zh?'zh-CN':'en-US')}</small></button><strong>${score(x)}</strong><button data-delete="${i}" aria-label="${t('Delete','删除')}">✕</button></article>`).join('')+(logs.length?'':'<p>'+t('No checks yet.','还没有评分。')+'</p>')+'<button class="primary" id="back">'+t('Back to calculator','返回评分')+'</button>'
 document.querySelector('#back').onclick=()=>go('form')
}
function render(){
 document.documentElement.lang=zh?'zh-CN':'en'
 document.title=zh?'钱包请等等 · 值得买吗？':'Wallet, Wait! — Worth it?'
 home.textContent=t('Wallet, Wait!','钱包请等等')
 language.textContent=t('中文','English')
 historyBtn.querySelector('span').textContent=t('History','历史记录')
 ;({form,result,historyView})[page]()
}
function go(p){page=p;render();scrollTo(0,0)}
home.onclick=()=>go('form')
language.onclick=()=>{zh=!zh;save('zh',zh);render()}
historyBtn.onclick=()=>go('historyView')
main.oninput=e=>{if(e.target.tagName==='INPUT')data[e.target.id]=e.target.value}
main.onchange=e=>{if(e.target.tagName==='SELECT'){data.currency=e.target.value;save('currency',data.currency);render()}}
main.addEventListener('click',e=>{
 const d=e.target.closest('button')?.dataset
 if(!d)return
 if(d.key){
  if(d.key==='cat'&&data.cat!==+d.i)data.use=1
  data[d.key]=+d.i;render()
  main.querySelector(`[data-key="${d.key}"][data-i="${d.i}"]`).focus({preventScroll:true})
 }
 if(d.open!==undefined){item=logs[d.open];go('result')}
 if(d.delete!==undefined){logs.splice(+d.delete,1);saved=save('logs',logs);render()}
})
render()
