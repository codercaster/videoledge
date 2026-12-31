const careerStep=Number(new URLSearchParams(location.search).get('career'))
const fromCareer=Number.isInteger(careerStep)&&careerStep>=1&&careerStep<=4
if(fromCareer){
 const link=document.querySelector('header a[href="labs.html"]')
 link.href='career.html'
 link.textContent='Career'
}
'use strict'
const shows=[
 ['Breaking news','Get CAM 2, the host and a protected video feed ready for the opening line.',[
 ['Camera route','CAM 2 moved to input 4. Input 1 still carries the wide shot.',['Input 2','Input 1','Input 4'],2,['No signal','Wide shot','CAM 2'],'Follow the patch sheet. Camera labels and router input numbers can differ.'],
 ['Audio clock','House PTP is on domain 24. The desk is running on its internal clock.',['Internal','PTP 24','PTP 0'],1,['Drifting','Locked','No master'],'The console must follow the house clock to prevent drift.'],
 ['Receiver','A lacks packets 3 and 5. B lacks 7. Both carry timely copies of the same stream.',['A only','Merge A + B','B only'],1,['2 missing','Complete','1 missing'],'Merging both copies fills the gaps. A packet lost on both paths would still be missing.']]],
 ['Festival stream','Keep the concert online with at least 5 Mb/s of video and a clean stereo mix.',[
 ['Encoder','The uplink has 7 Mb/s available. Reserve 1 Mb/s for audio and overhead.',['8 Mb/s','4 Mb/s','6 Mb/s'],2,['Overload','Below brief','In budget'],'Six fits the remaining capacity while meeting the minimum.'],
 ['Mix bus','The stereo bus peaks at +3 dBFS before output. Aim for −6 to −3 dBFS.',['No trim','−8 dB','−16 dB'],1,['Clipping','−5 dBFS','−13 dBFS'],'Trim before clipping. Lowering a clipped recording cannot restore lost peaks.'],
 ['Distribution','The primary ingest is down. The standby is healthy. Both use the same uplink.',['Primary','Both feeds','Standby'],2,['Offline','Double load','Standby live'],'Switch to standby alone. Two full uploads exceed this link.']]],
 ['Courtside replay','Match the arena lights, freeze the action and put the replay in sync.',[
 ['Exposure','The tested shutter is 1/500 s. The image is two stops dark at f/8. Keep ISO fixed.',['f/8','f/4','f/5.6'],1,['−2 stops','Matched','−1 stop'],'Opening from f/8 through f/5.6 to f/4 adds two stops without changing motion blur.'],
 ['White balance','The arena lamps measure 4300 K. Match the camera to the neutral card.',['5600 K','3200 K','4300 K'],2,['Too warm','Too cool','Neutral'],'Match the measured light first, then check tint on the neutral card.'],
 ['Replay sync','At 50 fps the whistle arrives three frames before the picture. Delay audio only.',['0 ms','60 ms','30 ms'],1,['3 frames early','In sync','1.5 frames early'],'Each frame lasts 20 ms. Delay the earlier signal by three frames.']]],
 ['Election night','Bring the remote guest to air with a clean return and current results.',[
 ['Guest return','The guest hears a delayed copy of their own voice. They need the host and cues.',['Full mix','Mute return','Mix minus guest'],2,['Echo','No cues','Clean return'],'Remove the guest from their own return while keeping the studio mix.'],
 ['Graphics','The approved results are in bank B. Bank A holds rehearsal data.',['Bank A','Bank B','Key off'],1,['Old figures','Approved','No results'],'Check the data source before taking a key live. Hiding the graphic also hides required results.'],
 ['IP route','The receiver is on Studio. Guest is staged in IS-05 and ready to activate.',['Hold','Rediscover','Activate'],2,['Studio','Still studio','Guest'],'Discovery finds resources. Activating the staged connection changes the active route.']]]
]
const $=id=>document.getElementById(id), key='vl-crisis-1'
let index, timed, selections, deadline, start, interval, active=false, penalty, historyLog
const current=()=>shows[index][2]
const good=i=>selections[i]===current()[i][3]
const count=()=>current().filter((_,i)=>good(i)).length
function scores(){
 try{const data=JSON.parse(localStorage.getItem(key));return shows.map((_,i)=>Number.isInteger(data?.[i])&&data[i]>0&&data[i]<=100?data[i]:0)}
 catch{return shows.map(()=>0)}
}
function view(id){
 for(const section of ['lobby','console','report']) $(section).hidden=section!==id
 window.scrollTo(0,0)
}
function lobby(){
 const best=scores()
 $('shows').innerHTML=shows.map(([name,brief],i)=>`<article><div class="row label"><span>Drill 0${i+1}</span><b>Best ${best[i]} XP</b></div><h2>${name}</h2><p>${brief}</p><div class="row"><button data-i="${i}">Rehearse</button><button class="primary" data-i="${i}">Start 60s →</button></div></article>`).join('')
 view('lobby')
 if(fromCareer){
  const card=$('shows').children[careerStep-1]
  card.querySelector('span').textContent+=' · Your assignment'
  $('shows').prepend(card)
 }
}
$('shows').onclick=e=>{
 const b=e.target.closest('button')
 if(b)begin(Number(b.dataset.i),b.classList.contains('primary'))
}
function order(){
 const keys=[0,1,2]
 for(let i=2;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[keys[i],keys[j]]=[keys[j],keys[i]]
 }
 return keys
}
function begin(i,clock){
 index=i;timed=clock;penalty=0;historyLog=[];selections=[0,0,0]
 $('show').textContent=shows[i][0];$('brief').textContent=shows[i][1]
 $('notice').textContent=''
 $('channels').innerHTML=current().map(([name,tip,options],j)=>`<article><h2>${name}</h2><div class="screen"></div><p>${tip}</p>${order().map(k=>`<button data-j="${j}" data-k="${k}">${options[k]}</button>`).join('')}</article>`).join('')
 view('console');render()
 start=Date.now();deadline=start+60000;active=true
 tick();interval=setInterval(tick,200)
}
function render(){
 $('status').textContent=count()+' / 3 ready'
 ;[...$('channels').children].forEach((panel,i)=>{
  const meter=panel.querySelector('.screen')
  meter.className='screen '+(good(i)?'ok':'bad')
  meter.textContent=(good(i)?'✓ ':'! ')+current()[i][4][selections[i]]
  panel.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',String(selections[i]===Number(b.dataset.k))))
 })
}
function tick(){
 if(!active)return false
 const left=Math.ceil((deadline-Date.now())/1000)
 if(timed&&left<=0){finish('Time expired');return false}
 $('timer').className=timed&&left<=10?'hot':''
 $('timer').textContent=timed?(left===60?'01:00':'00:'+String(left).padStart(2,'0')):'Practice'
 return true
}
function record(msg){
 historyLog.push(Math.floor((Date.now()-start)/1000)+'s · '+msg)
 $('notice').textContent=msg
}
$('channels').onclick=e=>{
 const b=e.target.closest('button')
 if(!b||!tick())return
 const i=Number(b.dataset.j),k=Number(b.dataset.k)
 if(selections[i]===k)return
 selections[i]=k
 if(!good(i))penalty+=10
 const [name,,opts,,states]=current()[i]
 record(name+' · '+opts[k]+' → '+states[k]+(timed&&!good(i)?' (−10 XP)':''))
 $('notice').className=good(i)?'ok':'bad'
 render()
}
$('take').onclick=()=>{
 if(!tick())return
 if(count()===3){record('Clean take');finish('On air',true)}
 else{penalty+=15;$('notice').className='bad';record('Take blocked · Check '+current().filter((_,i)=>!good(i)).map(c=>c[0]).join(', ')+(timed?' (−15 XP)':''))}
}
function finish(reason,won=false){
 active=false;clearInterval(interval)
 const xp=won&&timed?Math.max(1,100-penalty):0
 let note=timed?xp+' XP':'Practice · No XP'
 if(xp){
  const best=scores();best[index]=Math.max(best[index],xp)
  try{localStorage.setItem(key,JSON.stringify(best))}catch{note+=' · Storage unavailable'}
 }
 $('result').textContent=reason+' · '+shows[index][0]
 $('summary').textContent=count()+' / 3 ready · '+(reason==='Time expired'?60:Math.floor((Date.now()-start)/1000))+'s · '+note
 $('review').innerHTML=current().map(([name,,opts,answer,,why],i)=>`<article><h3 class="${good(i)?'ok':'bad'}">${good(i)?'✓':'!'} ${name} · ${opts[selections[i]]}</h3><p>${good(i)?'':'Use '+opts[answer]+'. '}${why}</p></article>`).join('')
 $('log').innerHTML=(historyLog.length?historyLog:['No decisions recorded']).map(line=>'<li>'+line+'</li>').join('')
 $('next').hidden=!won||index===shows.length-1
 view('report');$('result').focus()
}
$('leave').onclick=()=>{if(tick())finish('Drill ended')}
$('back').onclick=lobby
$('again').onclick=()=>begin(index,timed)
$('next').onclick=()=>begin(index+1,timed)
window.addEventListener('pageshow',()=>active?tick():$('lobby').hidden||lobby())
lobby()
