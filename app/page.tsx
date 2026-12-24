'use client'
import {useState,useEffect,useRef} from 'react'
type Poll={id:string,title:string,category:number,price:string,note:string,mine:number,total:number,mean:number,choice:number}
let key=''
async function api(body:object){
 if(!key){
  try{key=localStorage.walletKey||crypto.randomUUID();localStorage.walletKey=key}catch{key=crypto.randomUUID()}
 }
 const r=await fetch('/api/polls',{method:'POST',headers:{'Content-Type':'application/json','X-Wallet':key},body:JSON.stringify(body)})
 if(!r.ok)throw Error(String(r.status))
 return r.json()
}
export default function Page(){
 const [zh,Z]=useState(false),[view,V]=useState(''),[rows,R]=useState<Poll[]|null>(null)
 const [cat,C]=useState(0),[busy,B]=useState(false),[error,E]=useState(''),[copied,K]=useState('')
 const seq=useRef(0)
 const t=(a:string,b:string)=>zh?b:a
 const cats=[t('Clothes','衣服'),t('Eating out','外食'),t('Other','其他')]
 const all=t('Everyone','大家的提问'),mine=t('My polls','我的投票帖')
 function go(v=''){location.hash=v;window.scrollTo(0,0)}
 async function load(v:string){
  const n=++seq.current
  try{
   const r=await api({action:'list',id:v==='mine'?'':v,mine:v==='mine'})
   if(n===seq.current){R(r);E('')}
  }catch{if(n===seq.current)E('offline')}
 }
 useEffect(()=>{
  function route(){seq.current++;V(location.hash.slice(1));R(null);E('');K('')}
  try{Z(localStorage.walletLang==='zh')}catch{}
  route();window.addEventListener('hashchange',route)
  return ()=>window.removeEventListener('hashchange',route)
 },[])
 useEffect(()=>{
  if(view==='new')return
  load(view)
  const timer=setInterval(()=>{if(!document.hidden)load(view)},10000)
  return ()=>clearInterval(timer)
 },[view])
 async function act(body:object){
  B(true);E('')
  try{
   const r=await api(body)
   if(r.id)go(r.id)
   else if(view&&view!=='mine'&&'action' in body&&body.action==='delete')go()
   else await load(view)
  }catch(e){E(String(e).includes('429')?'limit':'failed')}
  finally{B(false)}
 }
 const feed=!view||view==='mine'
 return <><header><button id="home" onClick={()=>go()}>{t('Wallet, Wait!','钱包请等等')}</button>
 <button onClick={()=>go('mine')}>{mine}</button>
 <button id="language" onClick={()=>{Z(!zh);try{localStorage.walletLang=zh?'en':'zh'}catch{}}}>{t('中文','English')}</button></header>
 <main>
 {error&&<p role="alert">{error==='limit'?t('Post limit reached. Try again in an hour.','发布次数已达上限，请一小时后再试。'):error==='offline'?t('Unable to load. Retrying…','加载失败，正在重试…'):t('Couldn’t save. Please try again.','未保存，请重试。')}</p>}
 {view==='new'?<form onSubmit={e=>{
  e.preventDefault()
  const f=new FormData(e.currentTarget)
  act({action:'create',category:cat,title:f.get('title'),note:f.get('note'),price:f.get('currency')+' '+Number(f.get('price'))})
 }}>
 <h2>{t('Ask the crowd','问问大家')}</h2>
 <div className="row">{cats.map((x,i)=><button type="button" key={i} aria-pressed={cat===i} onClick={()=>C(i)}>{x}</button>)}</div>
 <label htmlFor="title">{t('What are you thinking of buying?','你想买什么？')}</label>
 <input id="title" name="title" required pattern=".*\S.*" maxLength={80} placeholder={t('A vintage denim jacket','一件复古牛仔夹克')}/>
 <label htmlFor="price">{t('Price','价格')}</label>
 <div className="row"><select aria-label={t('Currency','币种')} name="currency">{'USD CNY EUR GBP CAD AUD HKD SGD TWD'.split(' ').map(x=><option key={x}>{x}</option>)}</select>
 <input id="price" name="price" type="number" inputMode="decimal" min=".01" max="999999999" step=".01" required placeholder="0.00"/></div>
 <label htmlFor="note">{t('Tell us why you’re torn (optional)','为什么纠结？（可选）')}</label>
 <textarea id="note" name="note" rows={3} maxLength={180} placeholder={t('I love the fit, but I already own two…','特别合身，但已经有两件了…')}/>
 <small>{t('Anyone can see your post and price. Leave out personal details. Keep this browser to manage your poll.','内容和价格对所有人公开。请勿填写个人信息。请保留此浏览器数据以管理帖子。')}</small>
 <button disabled={busy} className="primary">{t('Publish poll','公开发布')}</button>
 <button type="button" onClick={()=>go()}>{t('Cancel','取消')}</button></form>:<>
 {feed?<><section><div><h1>{t('Worth it?','值得买吗？')}</h1><p>{t('Vote on a purchase or ask the crowd about yours.','帮网友打分，也让大家帮你拿主意。')}</p></div><img src="/favicon.svg" alt=""/></section>
 <button className="primary" onClick={()=>{C(0);go('new')}}>{t('+ Ask the crowd','＋ 发起投票')}</button>
 <nav>{[all,mine].map((x,i)=><button key={i} className={Boolean(i)===Boolean(view)?'active':''} onClick={()=>go(i?'mine':'')}>{x}</button>)}</nav></>:<p><button onClick={()=>go()}>{t('See all polls','查看全部投票')}</button></p>}
 {!rows?<p>{t('Loading…','加载中…')}</p>:!rows.length?<p>{feed?t('No polls here yet. Ask the first question!','还没有投票，来发起第一个吧！'):t('This poll is unavailable.','此投票已不存在。')}</p>:rows.map(p=>{
 const link=location.origin+'/#'+p.id
 return <aside key={p.id}><div className="between"><span>{cats[p.category]}</span><span>{p.price}</span></div>
 <h2><a href={'#'+p.id}>{p.title}</a></h2>
 {p.note&&<p>{p.note}</p>}
 <div className="between"><strong>{p.total?p.mean.toFixed(1)+' / 5':t('No votes yet','暂无评分')}</strong><span>{p.total}{t(p.total===1?' vote':' votes',' 票')}</span></div>
 {p.mine?<p>{t('Your poll · Share it to get opinions.','你的帖子 · 分享给朋友来打分。')}</p>:<>
 <p>{p.choice?t('Your vote · Tap to change','你已投票 · 点击可改分'):t('Should they buy it?','你觉得该买吗？')}</p>
 <div className="row">{[1,2,3,4,5].map(rating=><button key={rating} disabled={busy} aria-pressed={p.choice===rating} onClick={()=>act({action:'vote',rating,id:p.id})}>{rating}</button>)}</div>
 <div className="caption"><span>{t('Skip it','别买')}</span><span>{t('Go for it','买吧')}</span></div></>}
 <footer><button onClick={async()=>{try{await navigator.clipboard.writeText(link);K(p.id);setTimeout(()=>K(''),2200)}catch{prompt(t('Copy link','复制链接'),link)}}}>{copied===p.id?t('Copied!','已复制'):t('Copy link','复制链接')}</button>
 <a target="_blank" rel="noreferrer" href={'https://twitter.com/intent/tweet?text='+encodeURIComponent(t('Should I buy it? Vote here ','值得买吗？帮忙打分 ')+link)}>{t('Share on X','分享到 X')}</a>
 {Boolean(p.mine)&&<button disabled={busy} onClick={()=>{if(confirm(t('Delete this poll and its votes?','删除此帖和所有评分？')))act({action:'delete',id:p.id})}}>{t('Delete','删除')}</button>}</footer>
 </aside>})}
 <small>{t('1 vote per browser · Results refresh every 10 seconds','每个浏览器限一票 · 每 10 秒自动刷新')}</small>
 </>}
 </main></>
}
