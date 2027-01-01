'use strict'
const $=id=>document.getElementById(id)
const cases=[
['Camera 3 is black.','The director needs the skyline shot on air. The camera return looks good, but the switcher sees no signal on input 3.','CAM 03','NO SIGNAL','SDI 3 · UNLOCKED',
['Camera','Patch','Router','Switcher'],['CAM 03 · 1080p50','CAM 03 → IN 08','OUT 03 ← IN 09','PGM ← SDI 03'],
['The local viewfinder and SDI confidence monitor both show a moving skyline.','The camera cable reaches router input 08. Its input monitor shows the correct picture.','Output 03 feeds the switcher. It is currently taking input 09, an unused socket.','Input 03 is selected on program. Its receiver accepts 1080p50 but has no lock.'],
'Which route restores the skyline?',['Route IN 08 to OUT 03','Route IN 03 to OUT 08','Select camera 1 on program','Change camera 3 to 25p'],
['The camera enters on 08. The switcher listens to output 03. Routing connects those two points.','That reverses the endpoints. Output 08 feeds a different destination.','That covers the blackout, but the director still needs camera 3.','The receiver already supports 50p. A format change cannot reroute the signal.'],
'Compare the input number at the patch with the source assigned to output 03.',2,'OUT 03 ← IN 08','Camera 3 now reaches switcher input 03. The receiver has locked to the moving skyline.','Rack Designer','https://codercaster.com/rack/'],
]
const key='vl-broadcast-v1'
let stats={},saved=true
try{stats=JSON.parse(localStorage.getItem(key))||{};if(typeof stats!=='object'||Array.isArray(stats))stats={}}catch{saved=false}
const best=i=>Number.isInteger(stats[i])&&stats[i]>=1&&stats[i]<=100?stats[i]:0
const total=()=>cases.reduce((a,_,i)=>a+best(i),0)
const count=()=>cases.filter((_,i)=>best(i)).length
const pad=x=>String(x).padStart(2,'0')
let i,c,node,seen,pick,wrong,hint,phase,order,end,timer,points,paidHint
function skyline(id){
 let buildings=''
 for(let k=0;k<28;k++){
 let x=k*25-15,y=122+(k*43%99),w=20+(k*13%20)
 buildings+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="180" fill="'+['#172437','#20324b','#0e1728'][k%3]+'"/>'
 for(let r=y+8;r<265;r+=12)for(let a=x+5;a<x+w-4;a+=9)if((a+r+k)%7<4)buildings+='<rect x="'+a+'" y="'+r+'" width="4" height="4" fill="'+((a+k)%3?'#97c6eb':'#ffc180')+'" opacity=".65"/>'
 }
 return `<svg viewBox="0 0 640 360" aria-hidden="true"><defs><linearGradient id="sky${id}" x2="0" y2="1"><stop stop-color="#142944"/><stop offset=".48" stop-color="#b35c77"/><stop offset=".7" stop-color="#ffad71"/><stop offset="1" stop-color="#29364c"/></linearGradient><linearGradient id="sea${id}" x2="0" y2="1"><stop stop-color="#384766"/><stop offset="1" stop-color="#081b31"/></linearGradient></defs>
 <rect width="640" height="360" fill="url(#sky${id})"/><circle cx="451" cy="142" r="44" fill="#ffe4a0"/><path d="M0 164L95 130 153 152 225 100 380 175 564 112 640 151V290H0Z" fill="#504258" opacity=".65"/>${buildings}
 <path d="M0 271H640V360H0Z" fill="url(#sea${id})"/>${Array.from({length:44},(_,k)=>'<path d="M'+(k*77%641)+' '+(274+k*31%83)+'h'+(k*13%58+3)+'" stroke="'+(k%4?'#aabede':'#ffc397')+'" opacity=".4" stroke-width="2"/>').join('')}
 <g stroke="#111927" fill="none"><path d="M-5 215L640 254" stroke-width="11"/><path d="M135 278V88H148V278M520 273V111H531V273" stroke-width="7"/><path d="M-10 165Q65 153 141 87Q337 292 526 111Q587 164 650 174" stroke-width="4"/><path d="M141 118H0M526 148H640" stroke-width="1" opacity=".15"/></g><g fill="#ff725e"><circle cx="142" cy="82" r="4"/><circle cx="526" cy="105" r="4"/></g>
 <text x="605" y="338" text-anchor="end" fill="white" font-family="Arial" font-weight="bold" font-size="21">V / 24</text></svg>`
}
function monitor(ok){
 const blank=!ok&&[0,4].includes(i)
 const tag=ok?'LOCKED':c[2]
 $('live').innerHTML=(blank?'':skyline('pgm'))+'<span class="bug">● PGM</span><span class="slug">'+tag+'</span>'
 if(!ok&&i!==3)$('live').innerHTML+='<div class="fault '+(blank?'':'overlay')+'">'+c[3]+'<small>'+c[4]+'</small></div>'
 if(i===3)$('live').innerHTML+='<div class="lower '+(ok?'clear':'')+'">CITY REPORT</div>'
 if(!ok&&i===5)$('live').innerHTML+='<div class="noise"></div>'
 $('ref').innerHTML=skyline('pvw')+'<span class="bug">SOURCE</span>'
 const mute=!ok&&[0,1,4].includes(i)
 $('meter').innerHTML='<div class="label">PGM · '+(mute?'−∞':'−18 dBFS')+'</div>'+['L','R'].map((l,j)=>'<div class="channel">'+l+'<i style="--level:'+(mute?0:68-j*6)+'%"></i></div>').join('')
}
function tick(){
 if(!end||phase==='done'||phase==='expired')return
 let n=Math.max(0,Math.ceil((end-Date.now())/1000))
 $('time').textContent=pad(Math.floor(n/60))+':'+pad(n%60)
 if(n===0){phase='expired';clearInterval(timer);$('modal').close();render()}
}
function start(id,timed=false){
 if(id!==0){location.assign('/academy/#access');return}
 clearInterval(timer);i=id;c=cases[i];node=0;seen=new Set([0]);wrong=new Set();phase='inspect';hint=false;paidHint=false;pick=null;points=100
 order=[0,1,2,3];for(let j=3;j>0;j--){let k=Math.floor(Math.random()*(j+1));[order[j],order[k]]=[order[k],order[j]]}
 end=timed?Date.now()+120000:0
 $('timed').hidden=!!end;$('time').hidden=!end
 if(end){timer=setInterval(tick,200);tick()}
 $('modal').close();render();window.scrollTo(0,0)
}
function inspect(j){
 node=j;seen.add(j)
 $('checked').textContent=seen.size+' / 4 checked'
 $('nodes').innerHTML=c[5].map((n,k)=>'<button data-node="'+k+'" aria-pressed="'+(k===node)+'" class="'+(k===node?'selected':'')+'"><span>'+(seen.has(k)?'✓ ':'')+'0'+(k+1)+'</span>'+n+'</button>').join('')
 let repaired=['verify','done'].includes(phase),edit=repaired&&(j===c[12]||j===3)
 const reading=j===c[12]?c[13]:['SDI 03 · LOCKED','AUDIO 1/2 · −18 dBFS','OFFSET · 0 FR','','1080p50 · LOCKED','LOSS · 0%','REF · LOCKED','END · 18:12:00'][i]
 $('instrument').innerHTML='<div class="readout">'+(edit?reading:c[6][j])+'</div><p>'+(edit?c[14]:c[7][j])+'</p>'
 buttons()
}
function buttons(){
 $('apply').disabled=phase==='verify'?node!==3:phase==='inspect'&&(pick===null||seen.size<2)
 $('apply').textContent=phase==='inspect'?(seen.size<2?'Check another point':'Apply fix →'):phase==='verify'?(node===3?'Confirm output ✓':'Check '+c[5][3]):phase==='expired'?'Try again →':count()===8?'View report →':'Next incident →'
 $('hint').hidden=phase!=='inspect';$('hint').textContent=paidHint?'View hint':'Hint −15 XP'
}
function render(){
 let done=phase==='done',verify=phase==='verify',expired=phase==='expired'
 $('title').textContent=c[0];$('brief').textContent=c[1]
 $('score').textContent=count()+'/8'
 $('episode').textContent='Broadcast lab   /   Incident '+pad(i+1)+' of 08'
 $('points').textContent=(expired?0:points)+' XP'
 monitor(done||verify);inspect(node)
 let body='',msg=''
 if(expired){body='<h2>Time is up.</h2><p>The handoff window closed. Inspect the readings again in practice mode or restart the clock.</p>';msg=c[11]}
 else if(done){
 let href=c[16].startsWith('https')?c[16]:'https://codercaster.com/tools/'+c[16]+'/'
 body='<h2 class="green">Incident resolved.</h2><p>'+c[10][0]+'</p><a class="tool" target="_blank" rel="noopener" href="'+href+'">'+c[15]+' ↗</a>'
 msg='+'+points+' XP · Best '+best(i)+'/100 · '+total()+'/800 total'+(saved?'':' · Session only')
 }else if(verify){
 body='<h2>Verify the fix.</h2><p>Inspect point 04 · '+c[5][3]+' to verify the result before handoff.</p>';msg='Applied · '+c[9][0]
 }else{
 body='<h2>'+c[8]+'</h2><p>Inspect at least two points on the signal path. Choose a fix, then check program.</p>'+order.map((k,j)=>'<button class="choice '+(pick===k?'selected':'')+'" data-choice="'+k+'" aria-pressed="'+(pick===k)+'" '+(wrong.has(k)?'disabled':'')+'><span>'+'ABCD'[j]+'</span>'+c[9][k]+'</button>').join('')
 if(hint)msg=c[11]
 }
 $('controls').innerHTML=body;$('feedback').className=verify||done?'good':'';$('feedback').textContent=msg;buttons()
}
$('nodes').onclick=e=>{let b=e.target.closest('button');if(b){inspect(+b.dataset.node);$('nodes').children[node].focus({preventScroll:true})}}
$('controls').onclick=e=>{
 let b=e.target.closest('.choice');if(!b||phase!=='inspect'||b.disabled)return
 pick=+b.dataset.choice;hint=false;render();$('controls').querySelector('.selected').focus({preventScroll:true})
}
$('hint').onclick=()=>{if(!paidHint)points-=15;hint=paidHint=true;render()}
$('apply').onclick=()=>{
 if(phase==='expired')return start(i,!!end)
 if(phase==='done'){return location.assign('/academy/#access');let j=(i+1)%8;while(best(j))j=(j+1)%8;return start(j,!!end)}
 tick();if(phase==='expired')return
 if(phase==='verify'){
 if(node!==3)return
 phase='done';clearInterval(timer);stats[i]=Math.max(best(i),points);try{localStorage.setItem(key,JSON.stringify(stats))}catch{saved=false}
 }else if(pick===0&&seen.size>=2){phase='verify';node=0}
 else if(pick!==null&&seen.size>=2){let k=pick;wrong.add(k);pick=null;points-=10;hint=false;render();$('feedback').textContent='−10 XP · '+c[10][k];return}
 render();if(['verify','done'].includes(phase)&&innerWidth<=760)$('live').scrollIntoView({block:'start'})
}
$('timed').onclick=()=>start(i,true);$('restart').onclick=()=>start(i,!!end)
function dialog(html){$('inside').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
$('close').onclick=()=>$('modal').close()
$('help').onclick=()=>dialog('<h2>Run the control room.</h2><p>The source monitor shows the reference picture. PGM shows what viewers receive. Compare the readings at each point to locate the fault.</p><p>Check two or more points. Each wrong fix costs 10 XP. A hint costs 15 XP once per incident. Confirm the corrected output to bank your best score.</p><p>Practice has no time limit. A timed run resets this incident and gives you two minutes, including verification. The timer keeps running in menus.</p><p>This is a simplified training model. Audio and signal readings are simulated. No live hardware is connected.</p><button id="practice">Restart in practice mode</button>')
$('map').onclick=()=>dialog('<h2>Incident library</h2><p>'+count()+' of 8 solved · '+total()+' / 800 XP. Selecting an incident restarts it in practice mode.</p>'+cases.map((x,j)=>'<button class="mission" data-id="'+j+'"><b>'+pad(j+1)+'</b>'+x[0]+'<span>'+(best(j)?best(j)+' XP':'→')+'</span></button>').join('')+'<button id="report">View report</button>')
function report(){dialog('<h2>Shift report</h2><p>'+count()+' / 8 incidents solved · '+total()+' / 800 XP</p><div class="report">'+cases.map((x,j)=>pad(j+1)+'   '+x[0]+'   '+(best(j)?best(j)+' XP':'Open')).join('\n')+'</div><button class="primary" id="export">Save report ↓</button> <button id="replay">Play again</button>')}
$('inside').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.id!=null)return start(+b.dataset.id)
 if(b.id==='practice')start(i)
 if(b.id==='report')report()
 if(b.id==='replay')start(0)
 if(b.id==='export'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['Videoledge × CoderCaster | Broadcast Lab\nBest incident scores\n'+total()+' / 800 XP\n'+$('inside').querySelector('.report').innerText],{type:'text/plain'}));a.download='Videoledge-Shift-Report.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
}
const careerStep=Number(new URLSearchParams(location.search).get('career'))
const fromCareer=Number.isInteger(careerStep)&&careerStep>=1&&careerStep<=8
if(fromCareer){
 const link=document.querySelector('header a[href="labs.html"]')
 link.href='career.html'
 link.textContent='Career'
}
start(0)

;(()=>{const a=document.createElement('a');a.href='/academy/#access';a.textContent='Free exercise 01 · Unlock the full lab with Pro →';a.style.cssText='display:block;background:#302116;color:#ffc17a;padding:10px;text-align:center;font:600 14px system-ui';document.querySelector('header').after(a)})()
