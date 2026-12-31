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
const $=id=>document.getElementById(id)
const names=['Host','City','Replay'],colors=['#ff9e50','#54e2b2','#8aaaff']
const host=`<svg viewBox="0 0 640 360" aria-hidden="true">
<rect width="640" height="360" fill="#192749"/><path d="M0 20L640 340V130L0 0" fill="#354696"/>
<path d="M0 60H640M0 98H640M0 135H640M0 172H640" stroke="#788af0" stroke-width="2"/>
<circle cx="560" cy="142" r="115" fill="#ff854e"/><text x="452" y="158" fill="white" font-size="52" font-weight="bold">V / 24</text>
<path d="M210 257Q178 50 286 39Q451 0 425 273" fill="#22192b"/>
<path d="M286 182V243L319 301 355 242V182" fill="#ab5944"/>
<path d="M247 121Q270 122 292 77Q326 115 389 115V155Q380 212 323 226Q254 209 247 151" fill="#df9468"/>
<g class="blink" fill="#281931"><circle cx="285" cy="146" r="6"/><circle cx="351" cy="146" r="6"/></g>
<path d="M273 131l22 -4M339 127l22 4" stroke="#4a2630" stroke-width="6"/><path d="M300 184Q320 200 343 184Z" fill="#922e39"/>
<path d="M149 360Q157 267 278 230L320 274 361 230Q492 259 499 360" fill="#f3e8cd"/><path d="M275 229L321 274 365 229 326 358Z" fill="#242138"/>
<path d="M0 335H640V360H0" fill="#151c32"/><path d="M282 342L260 281H465L445 342" fill="#677397"/></svg>`
const orbit=`<svg viewBox="0 0 640 360" aria-hidden="true"><rect width="640" height="360" fill="#100f29"/>
${Array.from({length:110},(_,n)=>'<circle cx="'+n*93%640+'" cy="'+n*n*31%360+'" r="'+(n%3+.5)+'" fill="#aaaaff"/>').join('')}
<g class="planet"><circle cx="417" cy="178" r="134" fill="#725dfa"/><path d="M380 50A134 134 0 0 1 487 292Q553 90 380 50" fill="#e1aeff"/>
<ellipse cx="417" cy="178" rx="217" ry="33" fill="none" stroke="#ffbf9d" stroke-width="13" transform="rotate(-23 417 178)"/></g>
<text x="49" y="227" font-size="74" fill="white" font-weight="bold">ORBIT</text></svg>`
const lessons=[
 ['Wire the studio','Connect all three sources. Keep the city shot on air while you line up the host.',
 'Tap a source on the left, then its destination on the right. Select Host on the preview bus after patching.',
 'A patch changes what reaches an input. Preview lets you inspect that feed without switching program.'],
 ['Take the host','Cut to Eva. Identify her with a lower third and keep the city ready for the next shot.',
 'CUT swaps preview and program. Choose Eva Lee under Graphics and turn on Key 1.',
 'The key sits downstream of the cut. It stays on program until you remove it.'],
 ['Bring up the mic','Put the host on Main L/R. The pre-fader peak is −24 dBFS. Aim for a program peak of −18 dBFS.',
 'Route the mic to Main L/R and add 6 dB with the fader. The target is specific to this exercise.',
 'With the mic routed, adding 6 dB raises the simulated peak from −24 to −18 dBFS.'],
 ['Align the voice','Video processing adds 80 ms at 50p. Match the audio path to the picture without changing the level.',
 'One frame is 20 ms. Audio delay is an absolute setting. Set four frames in total.',
 'At 50 frames per second, four frames take 80 ms. Matching both delays removes the offset.'],
 ['Roll the package','Clear the host graphic, close the mic and take Orbit to air. Cue Eva for the return.',
 'Turn off Key 1 and Main L/R, select Replay on preview, then CUT. The old program becomes preview.',
 'Audio and graphics are independent of picture selection. Check both buses when rolling a silent package.'],
 ['Back to the studio','A reset has disturbed the desk. Restore the host, her name, mic and sync. Keep the city ready in preview.',
 'Check the patch first. Take Host to program and City to preview. Select Eva, enable Key 1 and Main L/R, then match the audio targets.',
 'You rebuilt a complete signal chain. Check source, destination, mix, timing and graphics independently before handoff.']
]
const storageKey='vl-studio-1'
let records={},saved=true
try{records=JSON.parse(localStorage.getItem(storageKey))||{};if(Array.isArray(records)||typeof records!=='object')records={}}catch{saved=false}
const best=j=>Number.isInteger(records[j])&&records[j]>0&&records[j]<=100?records[j]:0
const total=()=>lessons.reduce((t,_,j)=>t+best(j),0)
const firstOpen=()=>lessons.findIndex((_,j)=>!best(j))
let s,index,selected,done,score,hinted,history,undo,setup
function initial(j){
 const state={patch:[-1,1,-1],pgm:1,pvw:2,main:false,gain:0,delay:20,key:false,caption:1}
 if(j>=1)Object.assign(state,{patch:[0,1,2],pvw:0})
 if(j>=2)Object.assign(state,{pgm:0,pvw:1,key:true,caption:0})
 if(j>=3)Object.assign(state,{main:true,gain:6})
 if(j>=4)state.delay=80
 if(j===5)Object.assign(state,{patch:[2,1,-1],pgm:2,pvw:0,key:false,main:false,gain:-8,delay:120,caption:2})
 return state
}
function goals(){
 const wiring=['Host → IN 1','City → IN 2','Replay → IN 3'].map((name,k)=>[name,s.patch[k]===k])
 const picture=[['Host on program',s.patch[s.pgm]===0],['City on preview',s.patch[s.pvw]===1],['Eva Lee graphic on air',s.key&&s.caption===0]]
 const audio=[['Mic on Main L/R',s.main],['Peak at −18 dBFS',s.main&&s.gain===6]]
 if(index===6)return []
 if(index===0)return [...wiring,['City on program',s.patch[s.pgm]===1],['Host on preview',s.patch[s.pvw]===0]]
 if(index===4)return [['Replay on program',s.patch[s.pgm]===2],['Host on preview',s.patch[s.pvw]===0],['Key off',!s.key],['Main L/R off',!s.main]]
 const list=index===5?[...wiring,...picture]:picture
 if(index>=2)list.push(...audio)
 if(index>=3)list.push(['Zero sync offset',s.delay===80])
 return list
}
function feed(id){
 const input=s[id],source=s.patch[input]
 const signature=[input,source,id==='pgm'&&s.key?s.caption:-1].join('-')
 if($(id).getAttribute('data-shot')===signature)return
 $(id).setAttribute('data-shot',signature)
 const shot=source<0?'<div class="empty">NO SIGNAL</div>':source===0?host:source===1?skyline(id):orbit
 const line=id==='pgm'&&s.key?'<div class="strap">'+$('caption').options[s.caption].text+'</div>':''
 $(id).innerHTML=shot+line+'<div class="tally">'+id.toUpperCase()+' · IN '+(input+1)+' / '+(names[source]||'—')+'</div>'
}
function log(text){history.unshift(text);history.length=Math.min(5,history.length);$('tape').innerHTML=history.map(x=>'<li>'+x+'</li>').join('')}
function draw(){
 feed('pgm');feed('pvw')
 let paths=''
 for(let k=0;k<3;k++){
 const src=s.patch[k]
 $('src'+k).setAttribute('aria-pressed',selected===k)
 $('in'+k).style.setProperty('--jack',colors[src]||'#06080a')
 $('in'+k).setAttribute('aria-label','Input '+(k+1)+' · '+(names[src]||'empty'))
 $('bus'+k).textContent=names[src]||'IN '+(k+1)
 $('bus'+k).setAttribute('aria-pressed',s.pvw===k)
 if(src>=0){
 const y=26+src*49,z=26+k*49
 paths+='<path d="M -10 '+y+' C 56 '+y+' 44 '+z+' 110 '+z+'" stroke="'+colors[src]+'" fill="none" stroke-width="4" vector-effect="non-scaling-stroke"/>'
 }
 }
 $('cables').innerHTML=paths
 $('wire').textContent=selected<0?'Select a source, then an input. Tap a connected input alone to unplug.':names[selected]+' selected. Choose an input.'
 for(const id of ['key','main']){$(id).setAttribute('aria-pressed',s[id]);$(id).textContent=(id==='key'?'Key 1':'Main L/R')+(s[id]?' · ON':' · OFF')}
 $('gain').value=s.gain;$('delay').value=s.delay;$('caption').selectedIndex=s.caption
 $('db').textContent=(s.gain>0?'+':'')+s.gain+' dB'
 $('peak').textContent=(s.main?s.gain-24:'−∞')+' dBFS'
 $('meterBar').style.width=(s.main?(36+s.gain)/60*100:0)+'%'
 $('meterBar').style.setProperty('--led',s.gain>12?'#ff8b55':'#54e2b2')
 $('ms').textContent=s.delay+' ms'
 $('sync').textContent='50p · '+(s.delay===80?'Aligned':('Audio '+(s.delay<80?'leads':'lags')+' by '+Math.abs(s.delay-80)/20+' fr'))+' · video 80 ms'
 $('tasks').innerHTML=goals().map(([l,ok])=>'<li class="'+(ok?'green':'')+'">'+l+'</li>').join('')
 $('xp').textContent=index===6?'Free play':(done?'Earned ':'')+score+' XP · Best '+best(index)
 $('check').textContent=index===6?'Undo':done?(index===5?'Shift report':'Next cue →'):'Check output'
 $('check').disabled=index===6&&!undo.length
 $('hint').hidden=done||index===6
 $('hint').textContent=hinted?'View hint':'Hint −15 XP'
 document.querySelectorAll('.deck button,.deck input,.deck select').forEach(el=>el.disabled=done)
}

function message(text,good=false){$('feedback').textContent=text;$('feedback').className=good?'good':''}
function start(j,state=initial(j)){
 $('modal').close();index=j;setup=structuredClone(state);s=structuredClone(state)
 selected=-1;score=100;hinted=done=false;history=[];undo=[]
 $('step').textContent='Live Studio / '+(j===6?'Sandbox':'Cue 0'+(j+1)+' of 06')
 $('headline').textContent=lessons[j]?.[0]||'Run your own show'
 $('cue').textContent=lessons[j]?.[1]||'Experiment with every control. Use Undo to step back through your last 50 changes.'
 message(j===6?'Try unplugging a live input and watch program.':'Watch the checklist as you work. An incomplete check costs 10 XP.')
 log(j===5?'Desk reset · Check every connection.':'Desk ready · 1080p50')
 draw();window.scrollTo(0,0)
}
function change(action,text){
 if(done)return
 undo.push(structuredClone(s));if(undo.length>50)undo.shift()
 action();selected=-1;log(text)
 if(index!==6)message(goals().every(g=>g[1])?'Ready for a final check.':'Follow the remaining open items.',goals().every(g=>g[1]))
 draw()
}
for(let k=0;k<3;k++){
 $('sources').innerHTML+='<button id="src'+k+'">'+names[k]+'<i style="--jack:'+colors[k]+'"></i></button>'
 $('inputs').innerHTML+='<button id="in'+k+'"><i></i>IN '+(k+1)+'</button>'
 $('bus').innerHTML+='<button id="bus'+k+'"></button>'
}
for(let k=0;k<3;k++){
 $('src'+k).onclick=()=>{selected=selected===k?-1:k;draw()}
 $('in'+k).onclick=()=>{
 if(selected===-1&&s.patch[k]===-1){$('wire').textContent='Select a source on the left first.';return}
 const src=selected
 change(()=>{if(src!==-1)s.patch=s.patch.map(x=>x===src?-1:x);s.patch[k]=src},(names[src]||'Unplug')+' → IN '+(k+1))
 }
 $('bus'+k).onclick=()=>change(()=>s.pvw=k,'Preview · IN '+(k+1))
}
$('cut').onclick=()=>change(()=>{[s.pgm,s.pvw]=[s.pvw,s.pgm]},'CUT · IN '+(s.pvw+1)+' to program')
for(const id of ['key','main'])$(id).onclick=()=>change(()=>s[id]=!s[id],(id==='main'?'Main L/R':'Key 1')+(s[id]?' off':' on'))
for(const id of ['gain','delay'])$(id).oninput=()=>{
 const val=Number($(id).value)
 change(()=>s[id]=val,id==='gain'?'Fader · '+val+' dB':'Delay · '+val+' ms')
}
$('caption').onchange=()=>change(()=>s.caption=$('caption').selectedIndex,'Graphic · '+$('caption').value)
$('hint').onclick=()=>{if(!hinted)score=Math.max(10,score-15);hinted=true;draw();message(lessons[index][2])}
$('reset').onclick=()=>start(index,setup)
$('check').onclick=()=>{
 if(index===6){if(undo.length){s=undo.pop();selected=-1;log('Last change reversed');draw()}return}
 if(done)return index===5?report():start(index+1,index===4?initial(5):s)
 const missing=goals().find(g=>!g[1])
 if(missing){score=Math.max(10,score-10);message('Still open · '+missing[0]+'. Check the signal path.');draw();return}
 done=true;records[index]=Math.max(best(index),score)
 try{localStorage.setItem(storageKey,JSON.stringify(records))}catch{saved=false}
 log('Cue complete · +'+score+' XP');draw();message(lessons[index][3]+(saved?'':' Session only.'),true)
}
function dialog(body){$('inside').innerHTML=body;if(!$('modal').open)$('modal').showModal()}
$('close').onclick=()=>$('modal').close()
$('guide').onclick=()=>dialog('<h2>Run a live show</h2><p>Red PGM is what viewers see. Green PVW is the next shot. Choose a preview input and press CUT to swap them.</p><p>Tap a source, then an input to connect a cable. Each source has one cable. Moving it removes the previous connection, even on air.</p><p>Main L/R routes the mic independently of picture. The fader changes level. Delay aligns the simulated audio path with an 80 ms video path.</p><p>Key 1 overlays the chosen caption on program. Graphics stay on through a cut.</p><p>Hints cost 15 XP once per cue. Each incomplete check costs 10 XP down to a minimum of 10. Reset restarts the cue. Best scores stay in this browser.</p><button data-go="6">Open sandbox →</button>')
function report(){dialog('<h2>Shift report</h2><p>'+total()+' / 600 XP · Best results on this device</p>'+lessons.map((l,j)=>'<button data-go="'+j+'"><span>'+(best(j)?best(j)+' XP':'Open')+'</span>'+l[0]+'</button>').join('')+'<p>'+(firstOpen()<0?'Full shift complete. Replay any cue to improve your score.':'Select a cue to practise it independently.')+'</p><button class="primary" data-go="6">Open sandbox →</button><a class="tool" href="./">Try the eight fault missions ↗</a>')}
$('menu').onclick=report
$('inside').onclick=e=>{const target=e.target.closest('[data-go]');if(target)start(+target.dataset.go)}
const careerStep=Number(new URLSearchParams(location.search).get('career'))
const fromCareer=Number.isInteger(careerStep)&&careerStep>=1&&careerStep<=6
if(fromCareer){
 const link=document.querySelector('header a[href="labs.html"]')
 link.href='career.html'
 link.textContent='Career'
}
start(fromCareer?careerStep-1:Math.max(0,firstOpen()))
