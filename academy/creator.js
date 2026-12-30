const el=id=>document.getElementById(id),form=document.querySelector('form')
const scenes=[['attention','The Attention Game',8],['studio','Camera & Light',5],['timeline','Editing Timeline',5],['fizz','FIZZ',4],['prompt','AI Prompt Studio',5],['grade','Color Grading',5],['board','Storyboard Builder',5],['sound','Sound Design',5],['retention','Retention Simulator',5]]
async function call(action,data){
 const r=await fetch('/api/academy?action='+action,{method:data?'POST':'GET',headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined,cache:'no-store'})
 if(!r.ok)throw Error()
 return r.json()
}
function render(){
 form.reset();form.hidden=true;el('studio').hidden=false
 el('info').textContent='Claude · Recording session. No student records or certificates.'
 for(const [file,title,count] of scenes){
 const li=document.createElement('li'),label=document.createElement('strong')
 label.style.fontSize='20px';label.textContent=title;li.append(label)
 const links=document.createElement('div');links.style.cssText='display:flex;flex-wrap:wrap;gap:4px;margin:12px 0'
 for(let i=1;i<=count;i++){const a=document.createElement('a');a.textContent=i;a.style.padding='9px';a.title=title+' / '+i;a.href='/academy/learn/'+file+'.html#lesson-'+i;links.append(a)}
 li.append(links);el('modules').append(li)
 }
}
form.onsubmit=async e=>{e.preventDefault();try{await call('creator',Object.fromEntries(new FormData(form)));render()}catch{el('info').textContent='Check your credentials or request a new invitation.'}}
el('leave').onclick=async()=>{await call('logout',{});location.reload()}
call('status').then(s=>{if(s.creator)render();else form.hidden=false}).catch(()=>el('info').textContent='Preview unavailable.')
