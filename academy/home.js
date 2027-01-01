function showProgress(){
 const data=labs.map(([,,key,n])=>labScores(key,n))
 let game=0
 try{game=Math.max(Number(localStorage.getItem('earned-0'))||0,JSON.parse(localStorage.getItem('vl-attention-1'))?.best||0)}catch{}
 if(!Number.isInteger(game)||game<0||game>8)game=0
 const done=data.flat().filter(Boolean).length
 const xp=data.flat().reduce((sum,x)=>sum+x,0)
 document.querySelectorAll('[data-lab]').forEach(tile=>{
  const i=Number(tile.dataset.lab)
  if(i>8)return
  const count=i===8?game:data[i].filter(Boolean).length
  const max=i===8?8:labs[i][3]
  if(count)tile.querySelector('small').textContent=count===max?'✓ Complete':count+' / '+max+' done'
 })
 const summary=document.getElementById('summary'),detail=document.getElementById('detail'),go=document.getElementById('resumeLab')
 if(!done&&!game)return
 summary.textContent=done+' / 50 lab exercises · '+xp+' XP'
 detail.textContent='The Attention Game · '+game+' / 8 exercises'
 if(game>0&&game<8){go.href='attention.html';go.textContent='Continue the game →'}
 else if(done===50){go.href='broadcast/passport.html';go.textContent='View Skill Passport →'}
 else if(done){go.textContent='Continue labs →';go.href='broadcast/labs.html'}
}
window.addEventListener('pageshow',showProgress)
window.addEventListener('storage',showProgress)
const signIn=document.getElementById('signin'),statusLine=document.getElementById('loginStatus')
async function account(action,body){
 const res=await fetch('/api/academy?action='+action,{cache:'no-store',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})})
 if(!res.ok)throw Error(({400:'Enter the purchase email and license key exactly as shown in Gumroad.',401:'Could not match this email and key to an active purchase.',429:'Too many attempts. Try again in ten minutes.'})[res.status]||'Access service unavailable. Please try again later.')
 return res.json()
}
function displayMember(pro){
 signIn.hidden=document.getElementById('offer').hidden=pro
 document.getElementById('student').hidden=!pro
 document.querySelector('nav a[href="#access"]').textContent=pro?'My Pro':'Pro · Sign in'
 if(pro){
  const next=document.getElementById('resumeLab')
  next.textContent='Open course →';next.href='learn/index.html'
 }
}
signIn.onsubmit=async e=>{
 e.preventDefault()
 const button=signIn.querySelector('button')
 button.disabled=true;statusLine.textContent='Checking your purchase…'
 try{
  await account('login',Object.fromEntries(new FormData(signIn)))
  signIn.reset()
  if(!(await account('status')).pro)throw Error('Allow cookies for this site and sign in again.')
  displayMember(true);document.getElementById('access').scrollIntoView();statusLine.textContent='Access confirmed.'
 }catch(err){statusLine.textContent=err.message}
 finally{button.disabled=false}
}
document.getElementById('logout').onclick=async()=>{
 try{await account('logout',{});location.reload()}catch(err){statusLine.textContent=err.message}
}
window.addEventListener('pageshow',async()=>{
 try{displayMember((await account('status')).pro)}catch(err){statusLine.textContent=err.message}
})
