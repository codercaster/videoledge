const $=id=>document.getElementById(id)
const clean=[0,0,0,0,1,0]
const levels=[
 ['Find the level','A quiet recording needs a peak near −12 dBFS. Listen to the final two knocks and bring up input trim.',[-18,0,0,0,1,0],[0],'Raise trim by 12 dB from its starting value.','Trim raises the entire signal. Notice how the soft rustle comes up with the knocks.'],
 ['Catch the hidden clip','The output meter looks safe, but the input is overloaded. Restore clean transients and keep the peak near −6 dBFS.',[12,0,0,0,1,-12],[0,5],'Start at 0 dB trim and 0 dB output. Compare the knocks.','The output fader could only turn down an already clipped signal. Here you could return to the clean source and reduce trim.'],
 ['Remove the buzz','Listen between the knocks. A 120 Hz hum sits under the recording. Cut the low band by at least 15 dB.',clean,[1],'Reduce 120 Hz to −18 dB. Try headphones at low volume if your speakers miss the low end.','The narrow cut reduces the hum. A little noise remains and some low end is lost.'],
 ['Tame the snap','A 9 dB boost has made the clapper sound harsh. Undo it with the presence EQ.',clean,[2],'The presence band is 3.5 kHz. Use the opposite gain.','The matching cut cancels the boost. Compare A and B at a comfortable volume.'],
 ['Control the peaks','Compress the knocks by about 8 dB. Bring the peak back near −6 dBFS with output gain.',clean,[3,4,5],'Try a −18 dB threshold, a 3:1 ratio and +8 dB output.','The soft sounds now sit closer to the loud knocks. Listen to the paper at the same peak level.'],
 ['Deliver the mix','Fix the hot input, reduce hum and harshness, then control the dynamics. Keep the final peak near −6 dBFS.',[12,0,0,0,1,-12],[0,1,2,3,4,5],'Try 0 dB trim, −18 dB at 120 Hz, −9 dB at 3.5 kHz, −18 dB threshold, 3:1 and +8 dB output.','You corrected overload before EQ, controlled the peaks and restored the delivery level.'],
 ['Free mix','Experiment on the studio recording or load a short audio file from your device. Compare your mix with the clean input.',clean,[0,1,2,3,4,5]]
]
const controls=[['Input trim',-24,18],['120 Hz',-24,12],['3.5 kHz',-15,12],['Threshold',-36,0],['Ratio',1,10],['Output',-24,18]]
const key='vl-audio-1'
let stats={},saved=true
try{stats=JSON.parse(localStorage.getItem(key))||{};if(typeof stats!=='object'||Array.isArray(stats))stats={}}catch{saved=false}
const best=i=>Number.isInteger(stats[i])&&stats[i]>=10&&stats[i]<=100?stats[i]:0
const first=()=>levels.findIndex((_,i)=>i<6&&!best(i))
let index,original,src,settings,base,result,prior,done,hinted,xp,job=0
let context,master,voice,origin=0,offset=0,running=false,animation,playId=0
const sample=()=>prior?base:result
function position(){
 return running?(context.currentTime-origin)%(src.length/rate):offset
}
function cursor(){
 const t=Math.max(0,position())
 $('cursor').style.left=100*t*rate/src.length+'%'
 $('timecode').textContent=t.toFixed(1)+' s'
 if(running)animation=requestAnimationFrame(cursor)
}
function fade(){
 if(!voice)return
 const now=context.currentTime
 voice.fader.gain.cancelScheduledValues(now)
 voice.fader.gain.setTargetAtTime(0,now,.004)
 voice.node.stop(now+.03);voice=null
}
function route(){
 if(!running)return
 const node=context.createBufferSource(),fader=context.createGain()
 node.buffer=context.createBuffer(1,src.length,rate)
 node.buffer.copyToChannel(sample().x,0);node.loop=true
 node.connect(fader);fader.connect(master)
 fade()
 const now=context.currentTime
 fader.gain.setValueAtTime(0,now);fader.gain.linearRampToValueAtTime(1,now+.015)
 node.start(now,Math.max(0,position()))
 voice={node,fader}
}
function pause(reset=false){
 playId++;offset=reset?0:position();running=false;fade()
 cancelAnimationFrame(animation);$('play').textContent='▶ Play loop'
 if(src)cursor()
}
$('play').onclick=async()=>{
 if(running){pause();$('status').textContent='Paused · Press Play loop to resume.';return}
 const request=++playId
 try{
 if(!context){context=new AudioContext();master=context.createGain();master.connect(context.destination)}
 await context.resume()
 if(request!==playId)return
 master.gain.value=+$('vol').value/100
 origin=context.currentTime-offset;running=true;route();cursor()
 $('play').textContent='Ⅱ Pause'
 $('status').textContent='Loop active · Monitor level does not change your score.'
 }catch{pause();$('status').textContent='Playback unavailable. Check your browser audio permissions.'}
}
$('vol').oninput=()=>{if(master)master.gain.setTargetAtTime(+$('vol').value/100,context.currentTime,.015);$('volume').textContent=$('vol').value+'%'}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('pagehide',()=>pause(true))
function display(){
 const {x,peak,gr,clipped,over}=sample()
 $('ab').setAttribute('aria-pressed',prior);$('current').setAttribute('aria-pressed',!prior)
 $('peak').textContent=peak.toFixed(1)+' dBFS';$('gr').textContent=gr.toFixed(1)+' dB'
 $('clip').textContent=clipped&&over?'IN + OUT':clipped?'INPUT':over?'OUTPUT':'Clear'
 $('clip').className=clipped||over?'red':''
 const c=$('scope').getContext('2d')
 c.clearRect(0,0,1100,220);c.fillStyle=prior?'#ffab5e':'#57e6b1'
 for(let i=0;i<1100;i+=3){
 let high=0,low=0
 for(let k=Math.floor(x.length*i/1100);k<Math.min(x.length,x.length*(i+3)/1100);k++){
 high=Math.max(high,x[k]);low=Math.min(low,x[k])
 }
 c.fillRect(i,109-105*Math.sqrt(high),2,2+105*(Math.sqrt(high)+Math.sqrt(-low)))
 }
 route()
}
$('ab').onclick=()=>{prior=true;display()}
$('current').onclick=()=>{prior=false;display()}
function goals(){
 const [trim,bass,high]=settings
 const near=[index===0?'Peak −12 ± 0.5 dBFS':'Peak −6 ± 0.5 dBFS',Math.abs(result.peak+(index===0?12:6))<=.5]
 const safe=['No clipped samples',!result.clipped&&!result.over]
 const hum=['120 Hz cut ≥ 15 dB',bass<=-15],tone=['Reverse the 9 dB boost',high===-9]
 const compression=['Max reduction 7–9 dB',result.gr>=7&&result.gr<=9]
 return [[near],[safe,near],[hum],[tone],[compression,near,safe],[safe,hum,tone,compression,near],[]][index]
}
function note(t,ok=false){$('feedback').textContent=t;$('feedback').className=ok?'good':''}
function update(){
 controls.forEach((c,k)=>{
 const el=$('k'+k);el.disabled=done||!levels[index][3].includes(k)
 el.value=settings[k];const label=settings[k]+(k===4?':1':' dB')
 $('v'+k).textContent=label;el.setAttribute('aria-valuetext',label)
 })
 $('tasks').innerHTML=goals().map(([n,ok])=>'<li class="'+(ok?'green':'')+'">'+(ok?'✓ ':'○ ')+n+'</li>').join('')
 $('points').textContent=index===6?'Free play':xp+' XP · Best '+best(index)
 $('hint').hidden=done||index===6;$('hint').textContent=hinted?'View hint':'Hint −15 XP'
 $('check').textContent=index===6?'Restore flat mix':done?(first()<0?'View progress →':'Next session →'):'Check mix'
}
function reset(){
 settings=levels[index][2].slice();base=result=mix(src,settings)
 prior=done=hinted=false;xp=100
 update();display()
 note(index===6?'Your file stays in memory until you leave this session.':'Listen to A, adjust B, then compare. An incomplete check costs 10 XP.')
}
function start(i){
 job++;pause(true);$('modal').close();index=i
 src=prepare(original,i===2||i===5,i===3||i===5)
 $('load').hidden=i!==6;$('file').value=''
 $('source').textContent='Studio Foley · Mono'
 $('status').textContent='Start with low device volume. Playback loops until paused.'
 $('title').textContent=levels[i][0];$('brief').textContent=levels[i][1]
 $('step').textContent='Audio Lab / '+(i===6?'Sandbox':'Session 0'+(i+1)+' of 06')
 reset();cursor();window.scrollTo(0,0)
}
$('knobs').innerHTML=controls.map(([n,min,max],k)=>'<label>'+n+'<input type="range" aria-label="'+n+'" min="'+min+'" max="'+max+'" id="k'+k+'"><output id="v'+k+'"></output></label>').join('')
controls.forEach((_,k)=>$('k'+k).oninput=e=>{
 settings[k]=Number(e.target.value);prior=false;result=mix(src,settings)
 update();display()
 if(index<6){const open=goals().find(g=>!g[1]);note(open?'Next target · '+open[0]:'Ready to check.',!open)}
})
$('hint').onclick=()=>{if(!hinted)xp=Math.max(10,xp-15);hinted=true;note(levels[index][4]);update()}
$('restart').onclick=reset
$('check').onclick=()=>{
 if(index===6)return reset()
 if(done){if(first()<0)location.href='labs.html';else start(first());return}
 if(prior){prior=false;display()}
 const open=goals().find(g=>!g[1])
 if(open){xp=Math.max(10,xp-10);note('Try again · '+open[0]);update();return}
 done=true;stats[index]=Math.max(best(index),xp)
 try{localStorage.setItem(key,JSON.stringify(stats))}catch{saved=false}
 note(levels[index][5]+(saved?'':' Session only.'),true);update()
}
$('shots').onclick=()=>{
 $('menu').innerHTML=levels.map(([n],k)=>'<button data-id="'+k+'">'+(k===6?'':k+1+'. ')+n+'<b>'+(best(k)?best(k)+' XP':'→')+'</b></button>').join('')
 $('modal').showModal()
}
$('menu').onclick=e=>{let b=e.target.closest('button');if(b)start(+b.dataset.id)}
$('close').onclick=()=>$('modal').close()
async function decode(bytes){
 const buffer=await new OfflineAudioContext(1,1,rate).decodeAudioData(bytes)
 const x=new Float32Array(Math.min(buffer.length,rate*10))
 for(let i=0;i<buffer.numberOfChannels;i++){
 const a=buffer.getChannelData(i)
 for(let k=0;k<x.length;k++)x[k]+=a[k]/buffer.numberOfChannels
 }
 return x
}
$('file').onchange=async()=>{
 const file=$('file').files[0];if(!file)return
 const request=++job;pause(true)
 if(file.size>15e6)return note('Choose a clip under 15 MB.')
 try{
 const x=await decode(await file.arrayBuffer());if(request!==job)return
 if(x.length<rate/4)throw Error()
 const next=prepare(x);pause(true);src=next;$('source').textContent=file.name
 reset();cursor()
 }catch{if(request===job)note('Choose a playable clip with audible sound, at least 0.25 seconds long.')}
}
const careerStep=Number(new URLSearchParams(location.search).get('career'))
const fromCareer=Number.isInteger(careerStep)&&careerStep>=1&&careerStep<=6
if(fromCareer){
 const link=document.querySelector('header a[href="labs.html"]')
 link.href='career.html'
 link.textContent='Career'
}
async function boot(){
 const locked=document.querySelectorAll('button,input')
 locked.forEach(el=>el.disabled=true)
 try{
 original=await decode(Uint8Array.from(atob(take64),c=>c.charCodeAt(0)).buffer)
 locked.forEach(el=>el.disabled=false);start(fromCareer?careerStep-1:Math.max(0,first()))
 }catch{$('status').textContent='Could not load studio audio. Try a browser with Web Audio and MP3 support.'}
}
boot()
