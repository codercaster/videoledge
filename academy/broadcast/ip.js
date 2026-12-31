const fields={
 audio:['Audio input','Off','ST 2110-30','ST 2110-40'],
 anc:['ANC input','Off','ST 2110-30','ST 2110-40'],
 domain:['PTP domain','0','24','127'],
 join:['Video group A','No join','239.10.1.10','239.10.1.20'],
 registry:['IS-04 registry','Disconnected','Studio 01'],
 stage:['IS-05 staged','CAM 1','CAM 2'],
 capacity:['Port A','1 Gb/s','10 Gb/s','25 Gb/s'],
 extra:['Extra flows','None','2 feeds','3 feeds'],
 merge:['Reception','A only','Merge A + B'],
 path:['B source','Duplicate','Other camera','Disconnected'],
 delay:['B delay','2 ms','8 ms','20 ms'],
 window:['Playout budget','4 ms','12 ms','24 ms'],
 fault:['Packet pattern','Clean','Split loss','A offline','Common loss']
}
const initial={audio:1,anc:2,domain:1,join:1,registry:1,stage:0,active:0,capacity:1,extra:0,merge:0,path:0,delay:0,window:1,fault:0}
const scenarios=[
 ['Split the signal','ST 2110','The picture is up. Restore the interview audio and the ancillary data carrying captions.',{audio:0,anc:1},'audio anc','Select -30 for PCM audio and -40 for ancillary data.','ST 2110-20 carries uncompressed active video. Here -30 carries PCM audio and -40 carries ancillary data. Each stream has its own receiver.'],
 ['Find house time','PTP','The receiver sees packets but has no timing lock. The house grandmaster is on domain 24.',{domain:0},'domain','Match the receiver domain to 24.','PTP distributes a common time reference. This exercise assumes a reachable grandmaster, matching profiles and instant lock. Domain 24 is a studio choice.'],
 ['Join the right group','Multicast · IGMP','CAM 1 sends video to 239.10.1.10 on A. The receiver has joined the other camera group. Restore CAM 1.',{join:2},'join','Match the destination of CAM 1, ending in .10.','The host signals group membership with IGMP. In this example a snooping switch forwards the requested group to the receiver port. The querier and network are already working.'],
 ['Take camera two','NMOS · IS-04 / IS-05','Reconnect the controller to the studio registry. Stage CAM 2 for the video receiver, then activate the change. Keep the house audio.',{registry:0},'registry stage activate','Select Studio 01, choose CAM 2, then press Activate.','IS-04 provides discovery and registration. IS-05 manages connections. A staged change stays pending until activation. This controller updates the group for you. Active media can survive loss of discovery.'],
 ['Protect the port','Capacity planning','Keep the main feed and two extra monitoring feeds on A. Use the smallest port with at least 20% spare capacity.',{capacity:0,extra:2},'capacity extra','Three feeds at 2.4 Gb/s use 7.2 Gb/s. Choose the 10 Gb/s port.','Each exercise feed uses an assumed 2.4 Gb/s on the wire including overhead. Every extra feed is a different multicast group. We reject an overloaded route instead of predicting switch drops.'],
 ['Rebuild the sequence','ST 2022-7','Both legs have gaps. Configure a matching B copy and reconstruct every video packet at the receiver.',{merge:0,path:1,fault:1},'merge path','Set B to Duplicate and enable Merge A + B.','ST 2022-7 reconstructs one output from redundant RTP copies. A different camera cannot replace missing packets, even if its format matches.'],
 ['Beat the deadline','Path delay','B arrives 20 ms after A. Keep the receiver budget at or below 12 ms. Select a faster B route to recover the gaps.',{merge:1,delay:2,window:0,fault:1},'delay window','Try an 8 ms route with a 12 ms budget.','The packet trace marks late arrivals with L. This simplified receiver needs the missing copy by its playout deadline. Increasing that deadline also increases latency.'],
 ['Keep the show on air','Final challenge','Path A is down. Route CAM 2 via the controller, recover audio and house time, then deliver complete video over B within 12 ms.',{audio:0,domain:2,registry:0,path:2,delay:2,window:0,fault:2},'registry stage activate audio domain merge path delay window','Use Studio 01 and activate CAM 2. Set -30 and domain 24. Merge a duplicate from B at 8 ms with a 12 ms budget.','The controller sets the intended video feed, PTP sets timing and the redundant copy carries the picture. A is still offline. Restore it before relying on redundancy again.'],
 ['Free network','Sandbox','Experiment with every control. Try Common loss and see which packet neither path can recover.',{merge:1,fault:1},Object.keys(fields).concat('activate').join(' '),'','The trace covers video only. Audio, ANC, PTP and control use separate healthy networks unless explicitly changed. Each B route is provisioned for one video feed.']
]
function evaluate(s){
 const load=2.4*(1+[0,2,3][s.extra]),cap=[1,10,25][s.capacity]
 const a=s.fault===2?'OFFLINE':load>cap?'OVERLOAD':!s.join?'NO JOIN':s.join!==s.active+1?'WRONG CAM':'READY'
 const late=[2,8,20][s.delay]>[4,12,24][s.window]
 const b=s.path===2?'OFFLINE':s.path===1?'MISMATCH':!s.merge?'STANDBY':late?'LATE':'READY'
 const lines=[[],[],[]]
 for(let k=0;k<12;k++){
  const gapA=(s.fault===1&&[2,5,9].includes(k))||(s.fault===3&&k===6)
  const gapB=(s.fault===1&&[0,4,8].includes(k))||(s.fault===3&&k===6)
  const A=a!=='READY'||gapA?'–':'A'
  const B=gapB?'–':b==='LATE'?'L':b==='READY'?'B':'–'
  lines[0].push(A);lines[1].push(B);lines[2].push(A==='A'?'A':B==='B'?'B':'×')
 }
 const lost=lines[2].filter(x=>x==='×').length
 const ok=!lost&&s.domain===1&&s.audio===1&&s.anc===2
 return {a,b,lines,load,cap,lost,ok}
}
function goals(i,s,r){
 const list=[['Complete video sequence',!r.lost],['House time locked',s.domain===1],['PCM audio present',s.audio===1],['ANC present',s.anc===2]]
 if(i===3||i===7)list.unshift(['Studio registry connected',!!s.registry],['CAM 2 active with no pending change',s.stage===1&&s.active===1])
 if(i===4)list.unshift(['Two extra feeds',s.extra===1],['Smallest port with 20% spare',s.capacity===1&&r.load<=r.cap*.8])
 if(i===6||i===7)list.unshift(['Budget ≤ 12 ms',s.window<2])
 return list
}
const $=id=>document.getElementById(id),key='vl-ip-1'
let stats={},saved=true
try{stats=JSON.parse(localStorage.getItem(key))||{};if(!stats||typeof stats!=='object'||Array.isArray(stats))stats={}}catch{saved=false}
const best=k=>Number.isInteger(stats[k])&&stats[k]>0&&stats[k]<=100?stats[k]:0
const first=()=>scenarios.findIndex((_,k)=>k<8&&!best(k))
let s,i,done,xp,hinted
function note(t,ok=false){$('feedback').textContent=t;$('feedback').className=ok?'good':''}
function render(){
 const r=evaluate(s)
 $('tx').textContent='CAM '+(1+s.active)
 $('rx').textContent=s.merge?'MERGE':'A ONLY'
 $('state').textContent=r.ok?'SIGNAL OK':'CHECK RX'
 $('state').className=r.ok?'green':'bad'
 for(const [id,path,status] of [['red','A',r.a],['blue','B',r.b]]){
  $(id).className=status==='READY'?'':'down'
  $(id).innerHTML='<span>'+path+' · '+status+'</span>'
 }
 $('lights').innerHTML=[['VIDEO',r.lost?'Gaps':'Ready',!r.lost],['AUDIO',s.audio===1?'PCM':'Missing',s.audio===1],['ANC',s.anc===2?'Present':'Missing',s.anc===2],['PTP',s.domain===1?'Locked':'No lock',s.domain===1]].map(([l,t,ok])=>'<div><small>'+l+'</small><strong class="'+(ok?'green':'bad')+'">'+t+'</strong></div>').join('')
 $('lost').textContent=r.lost+' / 12 missing'
 $('packets').innerHTML='<small>SEQ</small>'+r.lines[0].map((_,k)=>'<span>'+(k+1)+'</span>').join('')+r.lines.map((line,k)=>'<small>'+['A','B','OUT'][k]+'</small>'+line.map(x=>'<span class="'+(x==='A'?'a':x==='B'?'b':x==='–'?'':'gap')+'">'+x+'</span>').join('')).join('')
 $('reading').textContent=i===4||i===8?'A demand · '+r.load.toFixed(1)+' / '+r.cap+' Gb/s · '+(r.load>r.cap?'overloaded':(100*(1-r.load/r.cap)).toFixed(0)+'% spare'):i===3||i===7?'Active · CAM '+(1+s.active)+' · '+(s.stage===s.active?'No pending change':'CAM '+(s.stage+1)+' staged'):i===1?'Grandmaster · Domain 24 / RX · Domain '+fields.domain[s.domain+1]:r.lines[1].includes('L')?'L = late copy · × = missing output':'A / B = usable copy · – = unavailable · × = missing output'
 for(const k of Object.keys(fields))if($(k)){
  $(k).selectedIndex=s[k];$(k).disabled=done||(k==='stage'&&!s.registry)
 }
 if($('activate'))$('activate').disabled=done||!s.registry
 $('tasks').innerHTML=goals(i,s,r).map(([name,ok])=>'<li class="'+(ok?'green':'')+'">'+(ok?'✓ ':'○ ')+name+'</li>').join('')
 $('points').textContent=i===8?'Free play':xp+' XP · Best '+best(i)
 $('hint').hidden=done||i===8;$('hint').textContent=hinted?'View hint':'Hint −15 XP'
 $('check').textContent=i===8?'Test A outage':done?(first()<0?'View progress →':'Next scenario →'):'Verify output'
}
function start(id){
 i=id;s={...initial,...scenarios[i][3]};done=hinted=false;xp=100
 $('modal').close();$('step').textContent='Broadcast IP Lab / '+(i===8?'Free network':'Scenario 0'+(i+1)+' of 08')
 $('title').textContent=scenarios[i][0];$('topic').textContent=scenarios[i][1]
 $('brief').textContent=scenarios[i][2];$('notes').textContent=scenarios[i][6]
 $('controls').innerHTML=scenarios[i][4].split(' ').map(k=>k==='activate'?'<button id="activate">Activate →</button>':'<label>'+fields[k][0]+'<select id="'+k+'">'+fields[k].slice(1).map(x=>'<option>'+x+'</option>').join('')+'</select></label>').join('')
 if($('activate'))$('activate').onclick=()=>{s.active=s.stage;s.join=s.active+1;refresh()}
 note(i===8?'Change any setting. Reset restores both paths.':'Inspect the receiver before verifying. An incomplete check costs 10 XP.')
 render();window.scrollTo(0,0)
}
function refresh(){
 render();const missing=goals(i,s,evaluate(s)).find(g=>!g[1])
 note(missing?'Check · '+missing[0]:i===8?'Receiver healthy.':'Ready to verify.',!missing)
}
$('controls').onchange=e=>{if(e.target.tagName==='SELECT'){s[e.target.id]=e.target.selectedIndex;refresh()}}
$('restart').onclick=()=>start(i)
$('hint').onclick=()=>{if(!hinted)xp=Math.max(10,xp-15);hinted=true;note(scenarios[i][5]);render()}
$('check').onclick=()=>{
 if(i===8){s.fault=2;return refresh()}
 if(done){if(first()<0)location.href='labs.html';else start(first());return}
 const miss=goals(i,s,evaluate(s)).find(g=>!g[1])
 if(miss){xp=Math.max(10,xp-10);note('Still open · '+miss[0]);render();return}
 done=true;stats[i]=Math.max(xp,best(i));try{localStorage.setItem(key,JSON.stringify(stats))}catch{saved=false}
 note('Verified · '+xp+' XP'+(saved?'':' · Session only'),true);render()
}
$('shots').onclick=()=>{
 $('heading').textContent='Scenarios'
 $('menu').innerHTML=scenarios.map(([n],k)=>'<button data-id="'+k+'">'+(k===8?'':k+1+'. ')+n+'<b>'+(best(k)?best(k)+' XP':'→')+'</b></button>').join('')
 $('modal').showModal()
}
$('guide').onclick=()=>{
 $('heading').textContent='Field guide'
 $('menu').innerHTML='<p>Read the diagram left to right. TX sends the selected video. A and B show the usable paths to RX. Each column represents one RTP sequence number. OUT shows which copy made the deadline.</p><p>In this model, audio, ANC and PTP are monitored separately. One lost video packet is enough to fail verification. Ports, loads, timing budgets and group addresses are training examples. No traffic is sent to equipment.</p><a target="_blank" rel="noopener" href="https://www.smpte.org/standards/st2110">SMPTE ST 2110 ↗</a><a target="_blank" rel="noopener" href="https://specs.amwa.tv/is-04/latest/Discovery/">AMWA IS-04 discovery ↗</a><a target="_blank" rel="noopener" href="https://specs.amwa.tv/is-05/v1.2.x/Overview/">AMWA IS-05 connections ↗</a>'
 $('modal').showModal()
}
$('close').onclick=()=>$('modal').close()
$('menu').onclick=e=>{const b=e.target.closest('button');if(b)start(+b.dataset.id)}
const careerStep=Number(new URLSearchParams(location.search).get('career'))
const fromCareer=Number.isInteger(careerStep)&&careerStep>=1&&careerStep<=8
if(fromCareer){
 const link=document.querySelector('header a[href="labs.html"]')
 link.href='career.html'
 link.textContent='Career'
}
start(fromCareer?careerStep-1:Math.max(0,first()))
