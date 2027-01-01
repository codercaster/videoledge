const {member,login,gateway,host,save}=require('../lib/member')
const labs=new Set('camera lighting studio audio stream ip desk career crisis'.split(' '))
const sizes=[8,5,5,4,5,5,5,5,5]
const assets=new Set('attention.html board.html certificate.html fizz.html grade.html index.html projects.html prompt.html resources.html retention.html sound.html studio.html timeline.html board.js extras.js grade.js production.js progress.js prompt.js retention.js shell.js sol.js sound.js extras.css lab.css camera.webp coupe.webp exit.webp light.webp macro.webp orbit.webp shoe.webp sol.webp click.wav engine.wav room.wav'.split(' '))
const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css',webp:'image/webp',wav:'audio/wav'}
const validCounts=a=>Array.isArray(a)&&a.length===9&&a.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=sizes[i])

async function progress(id,steps=Array(9).fill(0)){
 const counts=await (await gateway('vl_record',{member_id:id,steps})).json()
 if(!validCounts(counts))throw Error()
 return counts
}
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store, max-age=0')
 res.setHeader('Vercel-CDN-Cache-Control','no-store')
 res.setHeader('Vary','Cookie')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'")
 const send=(code,obj={ok:false})=>res.status(code).json(obj)

 const {action,file,lab}=req.query
 const read=['lab','asset','status','health'].includes(action)
 if(req.method!==(read?'GET':'POST'))return send(405)
 if(req.headers.host!==host||!process.env.VL_PRO_SECRET)return send(403)
 if(!read&&(req.headers.origin!=='https://'+host||req.headers['content-type']?.split(';')[0]!=='application/json'))return send(403)
 function redirect(path){
  res.setHeader('Location',path)
  return res.status(303).end()
 }
 try{
  if(action==='health'&&process.env.VERCEL_ENV==='preview'){
   await gateway('health')
   return send(200,{ok:true})
  }
  if(action==='logout'){save(res,null);return send(200,{ok:true})}
  if(action==='login'){
   const {email:raw,license:input}=req.body||{}
   const email=typeof raw==='string'?raw.trim().toLowerCase():''
   const license=typeof input==='string'?input.trim():''
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||!/^[A-Za-z0-9-]{8,128}$/.test(license))return send(400)
   const user=await login(email,license)
   await gateway('health')
   save(res,user);return send(200,{ok:true})
  }
  const s=await member(req,res)
  if(action==='lab'&&labs.has(lab)){
   if(!s)return redirect('/academy/broadcast/'+lab+'.js')
   const script=await (await gateway('asset',{file:'pro'+lab+'.js'})).text()
   res.setHeader('Content-Type','text/javascript; charset=utf-8')
   return res.status(200).send(script)
  }
  if(action==='status')return send(200,{pro:!!s})
  if(!s)return action==='asset'&&req.headers.accept?.includes('text/html')?redirect('/academy/#access'):send(401)
  if(action==='progress'){
   if(!validCounts(req.body?.counts))return send(400)
   return send(200,{counts:await progress(s.id,req.body.counts)})
  }
  if(action!=='asset')return send(404)
 if(!assets.has(file))return send(404)
 const ext=file.split('.').pop()
 const r=await gateway('asset',{file})
 let data=Buffer.from(await r.arrayBuffer())
 if(ext==='html'){
 const counts=await progress(s.id)
 const prefix='vl-'+s.id+'-'
 const init='<base href="/academy/learn/'+file+'"><script>const storeVL={getItem:k=>window.localStorage.getItem('+JSON.stringify(prefix)+'+k),setItem:(k,v)=>window.localStorage.setItem('+JSON.stringify(prefix)+'+k,v)};window.vlCounts='+JSON.stringify(counts)+';</script>'
 data=data.toString().replaceAll('localStorage.','storeVL.').replace(/<html[^>]*>/i,m=>m+init).replaceAll('href="offer.html"','href="/academy/"').replaceAll('href="./"','href="/academy/learn/index.html"').replace('Progress is saved in this browser on this device. Clearing site data removes it.','Exercise counts sync online. Drafts stay on this device.')
 }
 if(file==='extras.js'||file==='shell.js')data=data.toString().replaceAll('href="./"','href="/academy/learn/index.html"')
 if(file==='progress.js')data=data.toString().replaceAll('localStorage.','storeVL.').replace('Math.max(0,Number(obj.best','Math.max(window.vlCounts[i],0,Number(obj.best').replace('this.write(\'earned-\'+i,value)',"this.write('earned-'+i,value);if(value>window.vlCounts[i])vlPush(i,value)")+sync

 if(file==='index.html')data=data.replace('<nav>','<nav><a href="/academy/#access">Pro account</a>')
 res.setHeader('Content-Type',mime[ext]);return res.status(200).send(data)
 }catch(e){return send(e.status||503)}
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
