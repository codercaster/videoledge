const {createCipheriv,createDecipheriv,randomBytes,hkdfSync}=require('node:crypto')
const secret=process.env.VL_PRO_SECRET
const host=process.env.VERCEL_ENV==='preview'?process.env.VERCEL_URL:'videoledge.com'
const cookie='__Host-vl_pro'
const sessionKey=()=>hkdfSync('sha256',secret,'videoledge','academy-session-v1',32)
function save(res,s){
 let value=''
 if(s){
  const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',sessionKey(),iv)
  c.setAAD(Buffer.from(host))
  value=Buffer.concat([iv,c.update(JSON.stringify(s)),c.final(),c.getAuthTag()]).toString('base64url')
 }
 res.setHeader('Set-Cookie',cookie+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+(s?Math.max(0,Math.floor((s.exp-Date.now())/1000)):0))
}
function read(req){
 try{
  if(req.headers.host!==host)return
  const raw=req.headers.cookie?.split(/; */).find(v=>v.startsWith(cookie+'='))
  if(!raw)return
  const b=Buffer.from(raw.slice(cookie.length+1),'base64url')
  const d=createDecipheriv('aes-256-gcm',sessionKey(),b.subarray(0,12))
  d.setAAD(Buffer.from(host));d.setAuthTag(b.subarray(-16))
  const s=JSON.parse(Buffer.concat([d.update(b.subarray(12,-16)),d.final()]).toString())
  if(s.exp>Date.now())return s
 }catch{}
}
async function gateway(op,data={}){
 const r=await fetch('https://xxeelomkzhxynupilhmi.supabase.co/functions/v1/academy-pro',{method:'POST',headers:{'Content-Type':'application/json','x-academy-key':secret},body:JSON.stringify({op,data}),redirect:'error',signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Object.assign(Error('Service unavailable'),{status:[401,429].includes(r.status)?r.status:503})
 return r
}
async function login(email,license){
 const {id}=await (await gateway('login',{email,license})).json()
 if(!/^[a-f0-9-]{36}$/.test(id))throw Error()
 return {id,email,license,verified:Date.now(),exp:Date.now()+8*3600000}
}
async function member(req,res){
 const s=read(req)
 if(!s)return null
 if(Date.now()-s.verified>900000){
  try{
   const next=await login(s.email,s.license)
   if(next.id!==s.id){save(res,null);return null}
   s.verified=next.verified;save(res,s)
  }catch(e){if(e.status===401){save(res,null);return null}throw e}
 }
 return s
}
module.exports={member,login,gateway,host,save}
