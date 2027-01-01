'use strict'
const el=id=>document.getElementById(id)
const storage='vl-passport-v1'
const publicView=new URLSearchParams(location.search).get('id')
let paper,activeLink
function message(text){
 el('message').textContent=text
 window.scrollTo(0,0)
}
async function request(data){
 const r=await fetch('/api/passport',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)})
 if(r.status===401){location.assign('/academy/#access');throw Error('Sign in to Academy Pro.')}
 const result=await r.json()
 if(!r.ok)throw Error(result.error||'Please retry.')
 return result
}
function medals(){
 let total=0
 el('medals').innerHTML=labs.map(([name,url,key,n],i)=>{
  const count=labScores(key,n).filter(Boolean).length
  const won=count===n
  if(won)total++
  return `<a href="${url}" class="${won?'earned':''}"><svg aria-hidden="true" viewBox="0 0 90 104"><path fill="currentColor" opacity=".55" d="M22 60h46l9 44-32-14-32 14z"/><circle cx="45" cy="42" r="39" stroke="currentColor" stroke-width="3" fill="#121821"/><circle cx="45" cy="42" r="32" fill="none" stroke="currentColor" stroke-dasharray="2 4"/><text x="45" y="51" fill="currentColor" font-size="26" text-anchor="middle" font-weight="700">${won?'✓':'0'+(i+1)}</text></svg><strong>${name}</strong><small>${won?'Medal earned':count+' / '+n+' complete'}</small></a>`
 }).join('')
 el('count').textContent=total+' / 8 medals'
}
function drawQR(url){
 const rows=makeQR(url),canvas=el('qr'),size=8
 canvas.width=canvas.height=(rows.length+8)*size
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.fillStyle='black'
 rows.forEach((row,y)=>row.forEach((on,x)=>{if(on)ctx.fillRect((x+4)*size,(y+4)*size,size,size)}))
}
async function show(token){
 const {name,score,issued}=await request({action:'verify',token})
 activeLink=location.origin+location.pathname+'?id='+encodeURIComponent(token)
 el('recipient').textContent=name||'Anonymous participant'
 el('result').textContent=score+' / 8 · Passed'
 el('date').textContent='Issued '+issued
 el('serial').textContent='VL–'+token.slice(-12)
 el('verified').textContent='✓ Verified result'
 el('verify').href=activeLink
 el('copy').textContent='Copy public link';el('link').value=activeLink
 el('linkedin').href='https://www.linkedin.com/sharing/share-offsite/?url='+encodeURIComponent(activeLink)
 drawQR(activeLink)
 el('record').hidden=false
 el('share').hidden=!!publicView
 el('own').hidden=!publicView
}
el('start').onclick=async()=>{
 el('start').disabled=true
 try{
  paper=await request({action:'start'})
  el('questions').innerHTML=''
  paper.questions.forEach(({prompt,options},i)=>{
   const box=document.createElement('fieldset')
   const legend=document.createElement('legend');legend.textContent=(i+1)+' / 8 · '+prompt;box.append(legend)
   options.forEach((option,j)=>{
    const label=document.createElement('label')
    const radio=document.createElement('input')
    radio.type='radio';radio.required=true;radio.name='q'+i;radio.value=j
    label.append(radio,document.createTextNode(option));box.append(label)
   })
   el('questions').append(box)
  })
  el('expires').textContent='Submit before '+new Date(Date.now()+1800000).toLocaleTimeString()+' · 7 correct answers to pass.'
  el('paper').hidden=false;el('home').hidden=el('record').hidden=true
  message('')
 }catch{message('Could not start the assessment. Please try again.')}
 finally{el('start').disabled=false}
}
el('exit').onclick=()=>location.assign('passport.html')
el('paper').onsubmit=async e=>{
 e.preventDefault()
 el('grade').disabled=el('exit').disabled=true
 try{
  const answers=paper.questions.map((_,i)=>Number(el('paper').elements['q'+i].value))
  const result=await request({action:'grade',token:paper.token,answers,alias:el('alias').value.trim()})
  if(!result.certificate){
   message('Score '+result.score+'/8. You need 7. Practise in the labs and try a fresh round.')
   el('paper').hidden=true;el('home').hidden=false
   if(activeLink)el('record').hidden=false
   return
  }
  await show(result.certificate)
  el('paper').hidden=true;el('home').hidden=false;el('link').hidden=true
  let note='Passed! Your latest certificate is saved in this browser. Keep the link to open it elsewhere.'
  try{localStorage.setItem(storage,result.certificate)}catch{note='Passed! Storage unavailable. Copy your link before leaving.'}
  el('home').before(el('record'))
  message(note)
 }catch(err){message(err.message||'Submission failed. Please retry.')}
 finally{el('grade').disabled=el('exit').disabled=false}
}
el('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(activeLink);el('copy').textContent='Copied ✓'}
 catch{el('link').hidden=false;el('link').select()}
}
el('print').onclick=()=>window.print()
el('forget').onclick=()=>{
 if(!confirm('Remove the saved certificate from this browser? Shared links remain valid. Keep a copy of the link if you want to recover it.'))return
 try{localStorage.removeItem(storage);location.assign('passport.html')}catch{message('Could not remove the saved record.')}
}
async function boot(){
 let token=publicView
 if(publicView===null){
  el('home').hidden=false;medals()
  window.addEventListener('pageshow',medals);window.addEventListener('storage',medals)
  try{token=localStorage.getItem(storage)}catch{}
  if(!token)return
  el('home').before(el('record'))
 }
 message('Checking certificate…')
 try{await show(token);message('')}
 catch{message('Certificate could not be verified. Check the link or retry later.')}
}
boot()
