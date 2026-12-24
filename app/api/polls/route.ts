import {env} from 'cloudflare:workers'
export const dynamic='force-dynamic'
export async function POST(req:Request){
 const db=env.DB!
 const fail=(status=400)=>Response.json({error:status},{status})
 const key=req.headers.get('x-wallet')
 if(!key||!/^[-a-f0-9]{36}$/.test(key))return fail(401)
 const actor=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key)))).join('-')
 const body=await req.json().catch(()=>null) as any
 if(!body)return fail()
 const {action,id,title,category,price,note,rating}=body
 if(action==='create'){
  if(![0,1,2].includes(category)||typeof title!=='string'||!title.trim()||title.length>80||
   typeof note!=='string'||note.length>180||typeof price!=='string'||!/^(USD|CNY|EUR|GBP|CAD|AUD|HKD|SGD|TWD) [0-9]{1,9}(\.[0-9]{1,2})?$/.test(price)||Number(price.split(' ')[1])<=0)return fail()
  const uid=crypto.randomUUID()
  const res=await db.prepare('INSERT INTO polls SELECT ?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM polls WHERE owner=? AND created>?)<10').bind(uid,actor,title.trim(),category,price,note.trim(),Date.now(),actor,Date.now()-3600000).run()
  return res.meta.changes?Response.json({id:uid}):fail(429)
 }
 if(typeof id!=='string'||id.length>36)return fail()
 if(action==='vote'){
  if(![1,2,3,4,5].includes(rating))return fail()
  const res=await db.prepare('INSERT INTO votes SELECT id,?,? FROM polls WHERE id=? AND owner<>? ON CONFLICT(poll,voter) DO UPDATE SET rating=excluded.rating').bind(actor,rating,id,actor).run()
  return res.meta.changes?Response.json({ok:true}):fail(403)
 }
 if(action==='delete'){
  const res=await db.prepare('DELETE FROM polls WHERE id=? AND owner=?').bind(id,actor).run()
  return res.meta.changes?Response.json({ok:true}):fail(403)
 }
 if(action!=='list')return fail()
 const {results}=await db.prepare(`SELECT p.id,title,category,price,note,owner=? AS mine,
 COUNT(v.rating) AS total,AVG(v.rating) AS mean,MAX(CASE WHEN v.voter=? THEN v.rating END) AS choice
 FROM polls p LEFT JOIN votes v ON v.poll=p.id WHERE (?='' OR p.id=?) AND (?=0 OR owner=?)
 GROUP BY p.id ORDER BY created DESC LIMIT 50`).bind(actor,actor,id,id,body.mine?1:0,actor).all()
 return Response.json(results)
}
