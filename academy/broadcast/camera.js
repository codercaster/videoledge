const $=id=>document.getElementById(id)
const labels=['Aperture','Shutter','ISO','Focus']
const values=[['f/2','f/2.8','f/4','f/5.6','f/8','f/11'],['1/25','1/50','1/100','1/200','1/400','1/800'],[100,200,400,800,1600,3200,6400],['Wheel','Skyline']]
const shots=[
 ['Find the light','The first take is dark. Open the iris until the meter reaches zero. Keep shutter and ISO fixed.',[4,2,2,0],0,[0],'Each step to the left opens the iris by one stop.','Moving from f/8 to f/4 admits four times as much light.'],
 ['Freeze the ride','Keep the wheel crisp. Use at least 1/400 s and recover the lost light with ISO.',[2,1,2,0],0,[1,2],'Two stops faster than 1/100 s needs two stops more ISO.','A shorter exposure reduces the streaks. Compare the grain in the sky after raising ISO.'],
 ['Isolate the wheel','Shoot wide open with the wheel sharp. Use shutter speed to protect the highlights.',[3,2,2,1],0,[0,1,3],'Select Wheel and f/2. Shorten the exposure until the meter returns to zero.','A wide aperture separates the wheel from the city. A faster shutter balances the extra light.'],
 ['Hold the skyline','Focus on the city. Stop down to f/8 or smaller. Keep ISO at 400 and allow motion trails.',[1,2,2,0],0,[0,1,3],'A larger f-number means a smaller opening. Try a full frame interval of 1/25 s.','At 25 fps, a 1/25 s exposure lasts a whole frame. Notice how the moving lights smear.'],
 ['After sunset','The light drops two stops. Film the wheel at 1/50 s, using the lowest ISO that gives normal brightness.',[2,2,4,0],-2,[0,1,2],'Open the lens all the way before you add gain.','At f/2 and 1/50 s, ISO 200 is enough. Opening the lens lets you use less gain.'],
 ['The final take','At dusk, hold focus on the wheel, limit motion blur to 1/200 s or faster and keep noise down at ISO 400 or below.',[3,1,4,1],-1,[0,1,2,3],'Try 1/200 s and ISO 400. Recover the remaining two stops with the lens.','You balanced focus, light, noise and movement in a single shot.']
]
let j,v,done,hinted,xp,saved=true,stats={},compare=false
const key='vl-camera-1'
try{stats=JSON.parse(localStorage.getItem(key))||{};if(typeof stats!=='object'||Array.isArray(stats))stats={}}catch{saved=false}
const best=k=>Number.isInteger(stats[k])&&stats[k]>0&&stats[k]<=100?stats[k]:0
const ev=([a,t,g])=>2-a-t+g+shots[j][3]
function goals(){
 const [a,t,g,f]=v
 const wheel=['Focus on wheel',f===0]
 return [['Meter at 0 EV',ev(v)===0],...[
 [],[['1/400 s or faster',t>=4]],[wheel,['Widest aperture',a===0]],[['Focus on skyline',f===1],['f/8 or smaller opening',a>=4]],[['Shutter at 1/50 s',t===1],['Lowest workable ISO',g===1]],[wheel,['1/200 s or faster',t>=3],['ISO 400 or lower',g<=2]]
 ][j]]
}
const canvas=$('frame'),ctx=canvas.getContext('2d')
function layer(w=848,h=477){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
const city=layer(),noise=layer(),wheel=layer(396,396)
const sky=city.createLinearGradient(0,0,0,477)
;['#132147','#77518e','#ff9765','#fec697','#345475','#11182e'].forEach((c,n)=>sky.addColorStop([0,.33,.57,.72,.73,1][n],c))
city.fillStyle=sky;city.fillRect(0,0,848,477)
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
dot(city,628,214,56,'#ffecaf')
for(let n=0;n<41;n++){
 let y=200+(n*47)%103,x=n*22
 city.fillStyle=['#323352','#1d233e','#162040'][n%3];city.fillRect(x,y,27,346-y)
 for(let b=y+7;b<340;b+=12)for(let k=x+4;k<x+22;k+=8)if((b*k+n)%7<4){city.fillStyle=(n+b)%3?'#ffc783':'#92c4dd';city.fillRect(k,b,4,5)}
}
for(let n=0;n<650;n++){city.fillStyle=n%3?'#ffbf962e':'#8cddff40';city.fillRect(n*73%848,350+n*n%126,6+n%22,2)}
for(let n=0;n<3;n++){
 wheel.strokeStyle=['#141931','#ffb45c','#93edff'][n];wheel.lineWidth=[12,3,2][n];wheel.beginPath();wheel.arc(198,198,[168,173,157][n],0,Math.PI*2);wheel.stroke()
}
for(let n=0;n<24;n++){
 wheel.save();wheel.translate(198,198);wheel.rotate(n*Math.PI/12)
 wheel.strokeStyle='#1b1b38';wheel.lineWidth=3;wheel.beginPath();wheel.moveTo(0,0);wheel.lineTo(168,0);wheel.stroke()
 wheel.fillStyle='#ffcb99';wheel.fillRect(32,-.6,128,1.2)
 dot(wheel,175,0,12,'#131933');dot(wheel,175,0,8,n%3?'#ff8760':'#81effd')
 wheel.restore()
}
const grain=noise.createImageData(848,477)
for(let k=0;k<grain.data.length;k+=4){grain.data[k]=grain.data[k+1]=grain.data[k+2]=Math.random()*256;grain.data[k+3]=255}
noise.putImageData(grain,0,0)
const composite=layer(),moving=layer(396,396)
function image(settings,time){
 const [a,t,g,f]=settings
 const blur=[10,7,4,2,1,0][a]
 const c=composite
 c.filter=!f&&blur?'blur('+blur+'px)':'none';c.drawImage(city.canvas,-20,-12,888,501)
 c.filter=f&&blur?'blur('+blur+'px)':'none'
 c.lineWidth=15;c.strokeStyle='#141b32';c.beginPath();c.moveTo(149,429);c.lineTo(278,214);c.lineTo(406,429);c.stroke()
 moving.clearRect(0,0,396,396)
 const samples=[12,7,4,2,1,1][t]
 moving.globalCompositeOperation='lighter';moving.globalAlpha=1/samples
 for(let k=0;k<samples;k++){
 moving.save();moving.translate(198,198);moving.rotate(time*.00034-k*.12/2**t/samples);moving.drawImage(wheel.canvas,-198,-198);moving.restore()
 }
 c.drawImage(moving.canvas,80,16);dot(c,278,214,23,'#101830');dot(c,278,214,12,'#ffd197')
 c.fillStyle='#101629';c.fillRect(0,418,848,59);c.fillStyle='#fd9c54';c.fillRect(0,420,848,3)
 c.filter='none'
 ctx.filter='brightness('+2**(ev(settings)*.62)+')';ctx.drawImage(c.canvas,0,0);ctx.filter='none'
 ctx.globalAlpha=[0,.012,.025,.05,.1,.18,.3][g];ctx.drawImage(noise.canvas,0,0);ctx.globalAlpha=1
}
let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,last=0
function paint(){
 image(v,time)
 if(compare){ctx.save();ctx.beginPath();ctx.rect(0,0,424,477);ctx.clip();image(shots[j][2],time);ctx.restore();ctx.fillStyle='white';ctx.fillRect(423,0,2,477)}
}
function tick(now){
 if(playing&&now-last>=50){time+=Math.min(now-last,100);last=now;paint()}
 requestAnimationFrame(tick)
}
function first(){return shots.findIndex((_,k)=>!best(k))}
function msg(text,ok=false){$('feedback').textContent=text;$('feedback').className=ok?'good':''}
function update(){
 $('scene').textContent=compare?'START   |   CURRENT':'CAM 01   •   25p'
 $('compare').setAttribute('aria-pressed',compare)
 $('light').textContent=['Daylight','Dusk','Night'][Math.abs(shots[j][3])]
 $('ev').textContent=(ev(v)>0?'+':'')+ev(v)+' EV'
 $('ev').className=ev(v)===0?'green':'orange'
 $('play').textContent=playing?'Pause':'Play'
 $('score').textContent=xp+' XP · Best '+best(j)
 values.forEach((list,k)=>{
 const el=$('k'+k)
 el.value=v[k];el.disabled=done||!shots[j][4].includes(k)
 el.setAttribute('aria-valuetext',list[v[k]])
 $('val'+k).textContent=list[v[k]]
 })
 $('tasks').innerHTML=goals().map(([name,ok])=>'<li class="'+(ok?'green':'')+'">'+(ok?'✓ ':'○ ')+name+'</li>').join('')
 $('check').textContent=done?(first()<0?'View progress →':'Next shot →'):'Capture shot'
 $('hint').hidden=done;$('hint').textContent=hinted?'View hint':'Hint −15 XP'
 paint()
}
function start(id){
 j=id;v=shots[j][2].slice();xp=100;done=hinted=compare=false
 $('modal').close();$('step').textContent='Camera Lab / Shot 0'+(j+1)+' of 06'
 $('title').textContent=shots[j][0];$('brief').textContent=shots[j][1]
 msg('Move the active sliders. An incomplete capture costs 10 XP.');update();window.scrollTo(0,0)
}
$('knobs').innerHTML=labels.map((label,k)=>'<label>'+label+'<input id="k'+k+'" aria-label="'+label+'" type="range" min="0" max="'+(values[k].length-1)+'"><output id="val'+k+'"></output></label>').join('')
labels.forEach((_,k)=>$('k'+k).oninput=e=>{
 v[k]=Number(e.target.value);update()
 const ready=goals().every(g=>g[1]);msg(ready?'Ready to capture.':ev(v)>0?'Too bright. Reduce the exposure.':ev(v)<0?'Too dark. Increase the exposure.':'Exposure is balanced. Check the remaining targets.',ready)
})
$('play').onclick=()=>{playing=!playing;update()}
$('compare').onclick=()=>{compare=!compare;update()}
$('restart').onclick=()=>start(j)
$('hint').onclick=()=>{if(!hinted)xp=Math.max(10,xp-15);hinted=true;msg(shots[j][5]);update()}
$('check').onclick=()=>{
 if(done){if(first()<0){location.href='labs.html';return}return start(first())}
 const missing=goals().find(g=>!g[1])
 if(missing){xp=Math.max(10,xp-10);msg('Try again · '+missing[0]);update();return}
 done=true;stats[j]=Math.max(xp,best(j));try{localStorage.setItem(key,JSON.stringify(stats))}catch{saved=false}
 msg(shots[j][6]+(saved?'':' Session only.'),true);update()
}
$('shots').onclick=()=>{
 $('menu').innerHTML=shots.map((s,k)=>'<button data-id="'+k+'">'+(k+1)+'. '+s[0]+'<b>'+(best(k)?best(k)+' XP':'→')+'</b></button>').join('')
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
start(fromCareer?careerStep-1:Math.max(0,first()));requestAnimationFrame(tick)
