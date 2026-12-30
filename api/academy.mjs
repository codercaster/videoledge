import {createHash,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto'
const {ACADEMY_SUPABASE_URL:db,ACADEMY_SUPABASE_PUBLIC:pub,ACADEMY_GATEWAY_KEY:key,ACADEMY_PRODUCT_ID:product,ACADEMY_SESSION_KEY:secret,ACADEMY_ORIGIN:origin}=process.env
const configured=!!(pub&&key&&/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(db)&&/^https:\/\/[a-z0-9.-]+$/.test(origin)&&/^[a-f0-9]{64}$/i.test(secret))
const ready=configured&&!!product
const creatorHash=process.env.ACADEMY_CREATOR_DIGEST
const creatorEnabled=()=>configured&&process.env.VERCEL_ENV==='preview'&&process.env.VERCEL_GIT_COMMIT_REF==='codex/academy-online-preview'&&/^[a-f0-9]{64}$/.test(creatorHash)&&Date.now()<Date.parse('2027-01-06T23:59:59Z')
const cookie='__Host-vl_academy'
const sizes=[8,5,5,4,5,5,5,5,5]
const assets=new Set('attention.html board.html certificate.html fizz.html grade.html index.html projects.html prompt.html resources.html retention.html sound.html studio.html timeline.html board.js extras.js grade.js production.js progress.js prompt.js retention.js shell.js sol.js sound.js extras.css lab.css camera.webp coupe.webp exit.webp light.webp macro.webp orbit.webp shoe.webp sol.webp click.wav engine.wav room.wav'.split(' '))
const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css',webp:'image/webp',wav:'audio/wav'}
const validCounts=a=>Array.isArray(a)&&a.length===9&&a.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=sizes[i])
function seal(data){
 const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',Buffer.from(secret,'hex'),iv)
 const enc=Buffer.concat([c.update(JSON.stringify(data)),c.final()])
 return Buffer.concat([iv,c.getAuthTag(),enc]).toString('base64url')
}
function session(req){
 try{
 const raw=req.headers.cookie?.split(/; */).find(v=>v.startsWith(cookie+'='))
 if(!raw)return
 const b=Buffer.from(raw.slice(cookie.length+1),'base64url')
 const d=createDecipheriv('aes-256-gcm',Buffer.from(secret,'hex'),b.subarray(0,12))
 d.setAuthTag(b.subarray(12,28))
 const s=JSON.parse(Buffer.concat([d.update(b.subarray(28)),d.final()]).toString())
 if(s.creator&&(!creatorEnabled()||s.creator!==creatorHash))return
 if(s.exp>Date.now()&&s.product===product&&s.origin===origin)return s
 }catch{}
}
const setCookie=(res,s)=>res.setHeader('Set-Cookie',cookie+'='+(s?seal(s):'')+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+(s?Math.floor((s.exp-Date.now())/1000):0))
async function request(url,opts){
 const r=await fetch(url,{...opts,redirect:'error',signal:AbortSignal.timeout(7000)})
 if(!r.ok)throw Error()
 return r
}
async function gateway(op,data={}){
 return request(db+'/functions/v1/academy-access',{method:'POST',headers:{'x-academy-key':key,'Content-Type':'application/json'},body:JSON.stringify({op,data})})
}
async function post(path,data){
 const r=path.startsWith('/auth/')?await request(db+path,{method:'POST',headers:{apikey:pub,'Content-Type':'application/json'},body:JSON.stringify(data)}):await gateway(path.split('/').pop(),data)
 return r.json()
}
async function licensed(email,license){
 const body=new URLSearchParams({product_id:product,license_key:license,increment_uses_count:'false'})
 const data=await (await request('https://api.gumroad.com/v2/licenses/verify',{method:'POST',body})).json()
 const p=data.purchase
 return data.success===true&&p?.product_id===product&&p.email?.toLowerCase()===email&&p.refunded===false&&p.disputed===false&&p.chargebacked===false&&!p.test&&!p.subscription_ended_at
}
async function progress(id,values=Array(9).fill(0)){
 const counts=await post('/rest/v1/rpc/vl_advance',{student:id,steps:values})
 if(!validCounts(counts))throw Error()
 return counts
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store, max-age=0')
 res.setHeader('Vercel-CDN-Cache-Control','no-store')
 res.setHeader('Vary','Cookie')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'")
 const send=(code,obj={ok:false})=>res.status(code).json(obj)
 const {action,file}=req.query
 if(!['creator','health','status','asset','progress','logout','request','verify'].includes(action))return send(404)
 const read=action==='health'||action==='status'||action==='asset'
 if(req.method!==(read?'GET':'POST'))return send(405)
 if(action==='health'){
 if(!configured||process.env.VERCEL_ENV!=='preview'||req.headers.host!==new URL(origin).host)return send(404)
 try{
 const result=await (await gateway('health')).json()
 return send(result.ok===true?200:503,{ok:result.ok===true})
 }catch{return send(503)}
 }
 const blocked=code=>{
 if(action==='asset'&&assets.has(file)&&file.endsWith('.html')&&req.headers.accept?.includes('text/html')){
 res.setHeader('Location','/academy/#access')
 return res.status(303).end()
 }
 return send(code)
 }
 const demo=creatorEnabled()
 const host=req.headers.host
 const trustedHost=configured&&(host===new URL(origin).host||(demo&&host===process.env.VERCEL_URL&&!!host))
 if(demo&&trustedHost){
 if(action==='creator'){
 if(req.headers.origin!=='https://'+host||req.headers['content-type']?.split(';')[0]!=='application/json')return send(403)
 const {username,key:pass}=req.body||{}
 if(username!=='claude'||typeof pass!=='string'||pass.length>128||!timingSafeEqual(createHash('sha256').update(pass).digest(),Buffer.from(creatorHash,'hex')))return send(401)
 setCookie(res,{id:'creator-claude',creator:creatorHash,origin,product,exp:Date.now()+28800000})
 return send(200,{ok:true})
 }
 const actor=session(req)
 if(actor?.creator){
 if(action==='logout'&&req.headers.origin==='https://'+host){setCookie(res,null);return send(200,{ok:true})}
 if(action==='status')return send(200,{ready:true,creator:true,counts:Array(9).fill(0)})
 if(action!=='asset'||file==='certificate.html')return send(403)
 }
 }
 if(action==='creator')return send(404)
 const creator=demo&&trustedHost&&session(req)?.creator
 if(!ready&&!creator)return action==='status'?send(200,{ready:false}):blocked(503)
 if(!trustedHost)return send(403)
 if(!read&&(req.headers.origin!==origin||req.headers['content-type']?.split(';')[0]!=='application/json'))return send(403)
 if(action==='logout'){setCookie(res,null);return send(200,{ok:true})}
 try{
 if(!read&&Number(req.headers['content-length'])>2048)return send(413)
 if(action==='request'||action==='verify'){
 const {email:raw,license,code}=req.body||{}
 const email=typeof raw==='string'?raw.trim().toLowerCase():''
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||typeof license!=='string'||!/^[A-Za-z0-9-]{8,128}$/.test(license))return send(400)
 if(await post('/rest/v1/rpc/vl_attempt',{address:email})!==true)return send(429)
 if(!await licensed(email,license))return send(401)
 if(action==='request'){
 await post('/auth/v1/otp',{email,create_user:true})
 return send(200,{ok:true})
 }
 if(typeof code!=='string'||!/^\d{6,10}$/.test(code))return send(400)
 const {user}=await post('/auth/v1/verify',{type:'email',email,token:code})
 if(!user?.email_confirmed_at||user.email.toLowerCase()!==email||!user.id)return send(401)
 setCookie(res,{id:user.id,email,license,product,origin,verified:Date.now(),exp:Date.now()+28800000})
 return send(200,{ok:true})
 }
 const s=session(req)
 if(!s)return action==='status'?send(200,{ready:true}):blocked(401)
 if(!creator&&Date.now()-s.verified>300000){
 if(!await licensed(s.email,s.license)){setCookie(res,null);return blocked(401)}
 s.verified=Date.now();setCookie(res,s)
 }
 if(action==='status')return send(200,{ready:true,counts:await progress(s.id)})
 if(action==='progress'){
 if(!validCounts(req.body?.counts))return send(400)
 return send(200,{counts:await progress(s.id,req.body.counts)})
 }
 if(!assets.has(file))return send(404)
 const ext=file.split('.').pop()
 const r=await gateway('asset',{file})
 let data=Buffer.from(await r.arrayBuffer())
 if(ext==='html'){
 const counts=creator?Array(9).fill(0):await progress(s.id)
 const prefix='vl-'+s.id+'-'
 const init='<base href="/academy/learn/'+file+'"><script>const storeVL={getItem:k=>window.localStorage.getItem('+JSON.stringify(prefix)+'+k),setItem:(k,v)=>window.localStorage.setItem('+JSON.stringify(prefix)+'+k,v)};window.vlCounts='+JSON.stringify(counts)+';</script>'
 data=data.toString().replaceAll('localStorage.','storeVL.').replace(/<html[^>]*>/i,m=>m+init).replaceAll('href="offer.html"','href="/academy/"').replaceAll('href="./"','href="/academy/learn/index.html"').replace('Progress is saved in this browser on this device. Clearing site data removes it.','Exercise counts sync online. Drafts stay on this device.')
 }
 if(file==='extras.js'||file==='shell.js')data=data.toString().replaceAll('href="./"','href="/academy/learn/index.html"')
 if(file==='progress.js')data=data.toString().replaceAll('localStorage.','storeVL.').replace('Math.max(0,Number(obj.best','Math.max(window.vlCounts[i],0,Number(obj.best').replace('this.write(\'earned-\'+i,value)',"this.write('earned-'+i,value);if(value>window.vlCounts[i])vlPush(i,value)")+sync
 if(creator&&(ext==='html'||ext==='js')){
 data=data.toString().replaceAll('href="certificate.html"','href="/academy/creator.html"').replaceAll('>Certificate</a>','>Creator studio</a>').replaceAll('Exercise counts sync online. Drafts stay on this device.','Creator preview · Drafts stay on this device.')
 if(file==='progress.js')data=data.split('async function vlPush')[0].replace('if(value>window.vlCounts[i])vlPush(i,value)','').replace('Math.min(max,+p[1]-1)','Math.min(this.size[this.files.indexOf(location.pathname.split("/").pop())]-1,+p[1]-1)')
 if(file==='index.html')data=data.replace('return k<=limit?', 'return true?')
 }
 res.setHeader('Content-Type',mime[ext]);return res.status(200).send(data)
 }catch{return send(503)}
}
const sync=`
async function vlPush(i,value){
 const counts=window.vlCounts.slice()
 counts[i]=Math.max(counts[i],value)
 try{
 const res=await fetch('/api/academy?action=progress',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({counts}),keepalive:true})
 if(!res.ok)throw Error()
 const data=await res.json()
 window.vlCounts=data.counts.map((v,j)=>Math.max(v,window.vlCounts[j]))
 }catch{
 if(!document.getElementById('vlWarning')){
 const msg=document.createElement('p');msg.id='vlWarning';msg.role='alert';msg.textContent='Sync paused. Sign in again from the Academy to resume.';document.body.prepend(msg)
 }
 }
}
`
