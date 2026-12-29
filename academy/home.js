const el=id=>document.getElementById(id),form=document.querySelector('form')
const modules=['The Attention Game','Camera & Light','Editing Timeline','FIZZ soda ad','AI Prompt Studio','Color Grading','Storyboard Builder','Sound Design','Retention Simulator']
const routes=['attention','studio','timeline','fizz','prompt','grade','board','sound','retention']
const sizes=[8,5,5,4,5,5,5,5,5]
function map(counts){
 el('modules').replaceChildren()
 modules.forEach((name,i)=>{
  const li=document.createElement('li'),a=document.createElement('a'),n=document.createElement('b'),s=document.createElement('span')
  n.textContent='0'+(i+1)
  s.textContent=counts?counts[i]+' / '+sizes[i]:i?'Member':'Free →'
  a.href=counts?'learn/'+routes[i]+'.html':i?'#access':'attention.html'
  a.append(n,name,s);li.append(a);el('modules').append(li)
 })
}
map()
let local=0
try{local=Math.min(8,Math.max(0,Number(localStorage.getItem('earned-0'))||0))}catch{}
if(local){el('saved').textContent=local+' / 8 exercises complete in this browser';el('start').textContent=local===8?'View my shot list →':'Continue playing →'}
const message=t=>el('info').textContent=t
async function api(action,data){
 const r=await fetch('/api/academy?action='+action,{method:data?'POST':'GET',headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined,cache:'no-store'})
 if(!r.ok)throw Error()
 return r.json()
}
async function load(){
 try{
 const s=await api('status')
 if(!s.ready){el('title').textContent='Try the free module.';message('Enrollment is closed during this preview. Your free progress stays in this browser.');return}
 if(!s.counts){form.hidden=false;message('Use the email and license on your Gumroad receipt. We’ll send you a one-time code.');return}
 map(s.counts);el('exit').hidden=el('enter').hidden=false
 el('title').textContent='Welcome back.'
 message('Exercise counts sync across devices. Your drafts and media stay in this browser.')
 el('account').textContent='My course ↗';el('start').href='learn/index.html';el('start').textContent='Continue learning →'
 el('saved').textContent=s.counts.reduce((a,b)=>a+b,0)+' / 47 exercises completed'
 }catch{message('Student access is temporarily unavailable. The free module still works.')}
}
form.onsubmit=async e=>{
 e.preventDefault();const button=form.querySelector('button'),code=form.elements.code
 button.disabled=true
 try{
 await api(code.required?'verify':'request',Object.fromEntries(new FormData(form)))
 if(code.required){form.reset();location.replace('/academy/learn/index.html');return}
 code.required=true;code.parentElement.hidden=false;code.focus();button.textContent='Verify and enter';message('Check your email for the code.')
 }catch{message('Unable to verify access. Check your receipt and code, then try again later.')}
 finally{button.disabled=false}
}
el('exit').onclick=()=>api('logout',{}).then(()=>location.replace('/academy/')).catch(()=>message('Sign-out failed. Please retry.'))
load()
