const profiles=[
 [[12,11,10,9,10,9,8,9,11,10,11,12],[7,7,8,8,7,8,7,7,8,8,8,7]],
 [[10,9,7,6,5,7,9,8,6,7,8,9],[5,5,6,6,5,6,6,7,6,6,5,6]],
 [[12,11,12,10,0,0,0,10,11,10,12,12],[10,10,9,8,9,8,9,9,10,10,9,8]],
 [[15,14,12,9,8,0,0,0,9,10,12,15],[9,9,8,8,8,7.5,8,8,8,9,9,10]]
]
const sessions=[
 ['Fit the uplink','A concert feed breaks up when the venue connection dips. Keep the requested format and leave at least 10% spare capacity.',[1,25,0,9,0,0],['rate'],10,'At the weakest point you have 8 Mb/s. Try 6 Mb/s of video.','The lowest capacity matters more than the opening reading. Remember to budget for audio and overhead.'],
 ['Meet the receiver','This client accepts only H.264 at 720p25. Meet the delivery spec even though the current signal fits the connection.',[1,50,1,6,0,0],['res','fps','codec','rate'],0,'Set 720p, 25 fps and H.264. A 4 Mb/s video stream meets this brief.','A healthy connection cannot fix a format the receiver rejects.'],
 ['Keep the action sharp','Deliver 720p50 sport over busy Wi-Fi. Both codecs are accepted. Preserve motion and meet the quality floor.',[0,25,0,5,0,1],['fps','codec','rate'],0,'Choose 50 fps and HEVC. Try 3.5 Mb/s to fit the 5 Mb/s dip.','HEVC lowers the exercise quality floor. The link only sees a saving once you reduce the bitrate.'],
 ['Leave room for traffic','Keep the H.264 encoder and 25 fps. Leave at least 20% of the busy link unused, even in the worst second.',[1,25,0,4,0,1],['res','rate'],20,'Try 720p at 3 Mb/s. The weakest second allows 4 Mb/s including overhead.','The smaller frame lets you satisfy the quality target at a lower bitrate.'],
 ['Survive a blackout','The venue loses its main internet connection for three seconds. Keep the 1080p feed alive throughout.',[1,25,0,6,1,2],['backup'],0,'Select Independent. Two feeds on one failed uplink disappear together.','The receiver now switches to the independent link during the outage.'],
 ['Stream the final','Deliver a 1080p50 final through a complete primary outage. Meet the quality floor and keep at least 15% spare capacity.',[2,25,0,12,0,3],['res','fps','codec','rate','backup'],15,'Use 1080p50, HEVC and 5.5 Mb/s. Give the backup an independent path.','You planned for both paths. The backup must sustain the show on its own.'],
 ['Free stream','Try all four network profiles. Change a single control, then inspect the worst second to see what happened.',[1,50,1,6,2,3],['res','fps','codec','rate','backup','profile'],0]
]
function simulate([r,f,c,rate,b,p]){
 const floor=[[[3,5],[6,9],[14,22]],[[2,3.5],[4,5.5],[9,14]]][c][r][f===50?1:0]
 const load=(rate+.2)*1.1
 const rows=profiles[p][0].map((cap,k)=>{
  const main=b===1?cap/2:cap,secondary=b===2?profiles[p][1][k]:b===1?cap/2:0
  const backup=main<load&&secondary>main
  const link=backup?secondary:main
  const lost=Math.min(f,Math.max(0,Math.ceil(f*(1-link/load)-1e-8)))
  return {main,secondary,backup,link,lost,spare:link?100*(1-load/link):-Infinity}
 })
 const worst=rows.reduce((a,x,k)=>x.link<rows[a].link?k:a,0)
 return {floor,load,rows,worst,loss:rows.reduce((a,x)=>a+x.lost,0)}
}
function goals(i,v,m){
 const [r,f,c,rate,b]=v
 const list=[['Meet '+m.floor+' Mb/s quality floor',rate>=m.floor],['Zero frames lost over 12 s',m.loss===0]]
 const margin=sessions[i][4]
 if(margin)list.push(['Minimum '+margin+'% headroom',m.rows[m.worst].spare>=margin-1e-8])
 if(i===1)list.unshift(['720p25 · H.264',r===0&&f===25&&c===0])
 if(i===2)list.unshift(['50 fps',f===50])
 if(i===5)list.unshift(['1080p50',r===1&&f===50])
 if(i===4||i===5)list.push(['Independent backup carries the outage',b===2&&m.rows.some(x=>x.backup&&!x.main&&!x.lost)])
 return list
}
const $=id=>document.getElementById(id)
const ids=['res','fps','codec','rate','backup','profile'],key='vl-stream-1'
let stats={},saved=true
try{stats=JSON.parse(localStorage.getItem(key))||{};if(!stats||typeof stats!=='object'||Array.isArray(stats))stats={}}catch{saved=false}
const best=k=>Number.isInteger(stats[k])&&stats[k]>0&&stats[k]<=100?stats[k]:0
const first=()=>sessions.findIndex((_,k)=>k<6&&!best(k))
let index,v,m,sec,timer,xp,done,hinted
function chart(){
 const max=Math.ceil(Math.max(m.load,...m.rows.map(x=>Math.max(x.main,x.secondary)))/4)*4
 const y=n=>148-132*n/max
 let svg=''
 for(let n=0;n<=max;n+=max/4)svg+='<path stroke="#273344" d="M0 '+y(n)+'H600"/><text x="4" y="'+(y(n)-3)+'" fill="#aec1d1" font-size="12">'+n+'</text>'
 m.rows.forEach((s,k)=>{
 if(s.lost)svg+='<rect x="'+k*50+'" width="50" y="0" height="148" fill="#ff515526"/>'
 svg+='<text x="'+(k*50+25)+'" text-anchor="middle" y="164" fill="#a3b4c8" font-size="12">'+(k+1)+'</text>'
 })
 function line(field,color,dash){
 return '<path d="M0 '+y(m.rows[0][field])+m.rows.map((s,k)=>'V'+y(s[field])+'H'+((k+1)*50)).join('')+'" stroke="'+color+'" stroke-width="3" stroke-dasharray="'+dash+'" fill="none"/>'
 }
 svg+=line('main','#68b8ff','none')
 if(v[4])svg+=line('secondary','#c399ff','6 4')
 $('chart').innerHTML=svg+'<path d="M0 '+y(m.load)+'H600" stroke="#ffae59" stroke-width="3" stroke-dasharray="10 3"/>'
}
function inspect(){
 const s=m.rows[sec]
 $('cursor').style.left=((sec+.5)/12*100)+'%';$('scrub').value=sec;$('sec').textContent=(sec+1)+' / 12'
 $('route').textContent=s.backup?'Path B · Backup':'Path A · Primary'
 $('state').textContent=!s.link?'OFFLINE':s.lost?'DROPPING':v[3]<m.floor?'BELOW FLOOR':'ON AIR'
 $('state').className=s.lost||v[3]<m.floor?'bad':'green'
 $('load').textContent=m.load.toFixed(2)+' Mb/s';$('link').textContent=s.link+' Mb/s'
 $('lost').textContent=m.loss+' / '+v[1]*12;$('lost').className=m.loss?'bad':'green'
 $('event').textContent='Second '+(sec+1)+' · '+s.lost+' frames lost · '+(!s.link?'No capacity':s.spare<0?'Over capacity by '+(m.load-s.link).toFixed(2)+' Mb/s':s.spare.toFixed(1)+'% spare')+(s.backup?' · Backup active':'')
}
function stop(){clearInterval(timer);timer=null;$('run').textContent='▶ Play'}
$('run').onclick=()=>{
 if(timer)return stop()
 if(sec===11)sec=0
 inspect();$('run').textContent='Ⅱ Pause'
 timer=setInterval(()=>{if(sec===11)return stop();sec++;inspect()},1000)
}
$('scrub').oninput=e=>{stop();sec=+e.target.value;inspect()}
$('focus').onclick=()=>{stop();sec=m.worst;inspect()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
function note(t,ok=false){$('feedback').textContent=t;$('feedback').className=ok?'good':''}
function update(){
 m=simulate(v)
 ids.forEach((id,k)=>{
 const el=$(id)
 if(k===1||k===3)el.value=v[k];else el.selectedIndex=v[k]
 el.disabled=done||!sessions[index][3].includes(id)
 })
 $('mb').textContent=v[3]+' Mb/s';$('min').textContent='Floor · '+m.floor+' Mb/s'
 $('tasks').innerHTML=goals(index,v,m).map(([name,ok])=>'<li class="'+(ok?'green':'')+'">'+(ok?'✓ ':'○ ')+name+'</li>').join('')
 $('points').textContent=index===6?'Free play':xp+' XP · Best '+best(index)
 $('hint').hidden=done||index===6;$('hint').textContent=hinted?'View hint':'Hint −15 XP'
 $('check').textContent=index===6?'Inspect weakest link':done?(first()<0?'View progress →':'Next scenario →'):'Check stream'
 chart();inspect()
}
function start(i){
 stop();$('modal').close();index=i;sec=0;xp=100;done=hinted=false
 v=sessions[i][2].slice()
 $('step').textContent='Streaming Lab / '+(i===6?'Sandbox':'Scenario 0'+(i+1)+' of 06')
 $('title').textContent=sessions[i][0];$('brief').textContent=sessions[i][1]
 note('Play the trace or scrub to inspect a second. Lost frames count the entire run.'+(i===6?'':' An incomplete check costs 10 XP.'))
 update();window.scrollTo(0,0)
}
ids.forEach((id,k)=>$(id).oninput=e=>{
 v[k]=k===1||k===3?+e.target.value:e.target.selectedIndex;update()
 const miss=goals(index,v,m).find(t=>!t[1])
 note(miss?'Open target · '+miss[0]:'All targets met across the trace.',!miss)
})
$('restart').onclick=()=>start(index)
$('hint').onclick=()=>{if(!hinted)xp=Math.max(10,xp-15);hinted=true;note(sessions[index][5]);update()}
$('check').onclick=()=>{
 stop()
 if(done){if(first()<0)location.href='labs.html';else start(first());return}
 const miss=goals(index,v,m).find(t=>!t[1])
 if(index===6||miss){
 sec=m.worst
 if(index!==6)xp=Math.max(10,xp-10)
 note('Weakest second · '+(sec+1)+' · '+(miss?miss[0]:'All targets met'),!miss);update();return
 }
 done=true;stats[index]=Math.max(xp,best(index))
 try{localStorage.setItem(key,JSON.stringify(stats))}catch{saved=false}
 sec=m.worst;update();note(sessions[index][6]+(saved?'':' Session only.'),true)
}
$('shots').onclick=()=>{
 stop();$('menu').innerHTML=sessions.map(([name],k)=>'<button data-id="'+k+'">'+(k===6?'':k+1+'. ')+name+'<b>'+(best(k)?best(k)+' XP':'→')+'</b></button>').join('')
 $('modal').showModal()
}
$('menu').onclick=e=>{const b=e.target.closest('button');if(b)start(+b.dataset.id)}
$('close').onclick=()=>$('modal').close()
const careerStep=Number(new URLSearchParams(location.search).get('career'))
const fromCareer=Number.isInteger(careerStep)&&careerStep>=1&&careerStep<=6
if(fromCareer){
 const link=document.querySelector('header a[href="labs.html"]')
 link.href='career.html'
 link.textContent='Career'
}
start(fromCareer?careerStep-1:Math.max(0,first()))
