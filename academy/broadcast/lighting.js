const $=id=>document.getElementById(id)
const draw=portrait($('face'))
const base=[[-45,30,75,5600],[45,15,25,5600],[135,30,50,6800]]
const names=['Key','Fill','Rim'],colors=['#ffab5e','#6debc2','#99afff']
const controls=[['Angle',-180,180,15,'°'],['Height',0,75,15,'°'],['Power',0,100,5,'%'],['Colour',2800,8000,400,' K']]
// Each target identifies a lamp, a control and an inclusive interval.
const key=[[0,0,-45,-45],[0,1,30,30],[0,2,75,75],[0,3,5600,5600]]
const fill=[[1,0,45,45],[1,1,15,15],[1,2,25,25],[1,3,5600,5600]]
const rim=[[2,0,120,150],[2,1,30,45],[2,2,40,60],[2,3,6800,6800]]
const lessons=[
 ['Shape the face','Move the key off the camera axis. Light from camera left and above the eyes.',0,[[0,0,50,5600],[45,15,0,5600],[135,30,0,6800]],key,'Choose Key. Set angle to −45°, height to 30° and power to 75%.','Notice how the nose casts a shadow to the right. Moving the key gives the face depth.'],
 ['Lift the shadows','Keep the key in place. Add a weaker fill from the opposite side to reveal the shadow cheek.',1,[base[0],[-45,15,0,5600],[135,30,0,6800]],fill,'Choose Fill. Move it to +45° and raise power to 25%.','The fill opens the shadows while the key still defines the shape. Compare the cheeks.'],
 ['Separate the silhouette','Place a cool rim behind the subject on camera right. Watch the edge of the hair and shoulder.',2,[base[0],base[1],[60,15,0,5600]],rim,'Choose Rim. Try +135°, 30° high, 50% power and 6800 K.','The backlight draws a cool edge around the subject without flattening the face.'],
 ['Warm the interview','The camera stays at 5600 K. Warm the key and keep a cooler edge for contrast.',0,[base[0],base[1],[135,30,50,3200]],[[0,3,3200,3600],[2,3,6400,7200]],'Lower Key colour to 3200 K. Switch to Rim and raise it to 6800 K.','The fixed white balance makes the lower Kelvin key look warm and the higher Kelvin rim look cool.'],
 ['Go low-key','Make a dramatic side-lit portrait. Let the far cheek fall into shadow while retaining the edge light.',0,base,[[0,0,-90,-75],[0,2,60,80],[1,2,0,5],[2,2,40,60]],'Move Key to −75°. Choose Fill and drop power to 5% or less.','Moving the key towards the side and reducing fill increases contrast across the face.'],
 ['Build the full rig','Recreate a neutral three-point interview setup with a cool edge. Start with all three lamps off.',0,[[0,0,0,3200],[0,0,0,3200],[0,0,0,3200]],[...key,...fill,...rim],'Work down the list. Key and Fill sit on opposite sides. The Rim belongs behind the subject.','You built the rig from scratch. Use the free studio to try different moods.'],
 ['Free studio','Try any combination. Save a reference and compare it with your next lighting setup.',0,base,[]]
]
const storeKey='vl-lighting-1'
let stats={},saved=true
try{stats=JSON.parse(localStorage.getItem(storeKey))||{};if(!stats||typeof stats!=='object'||Array.isArray(stats))stats={}}catch{saved=false}
const best=i=>Number.isInteger(stats[i])&&stats[i]>0&&stats[i]<=100?stats[i]:0
const first=()=>lessons.findIndex((_,i)=>i<6&&!best(i))
let index,rig,reference,selected,xp,done,hinted,before,frame
const copy=r=>r.map(l=>l.slice())
const format=(k,v)=>(k===0&&v>0?'+':'')+v+controls[k][4]
const pass=([l,k,a,b])=>rig[l][k]>=a&&rig[l][k]<=b
const targets=()=>lessons[index][4]
const text=([l,k,a,b])=>names[l]+' '+controls[k][0].toLowerCase()+' '+format(k,a)+(a===b?'':' to '+format(k,b))
function feedback(t,good=false){$('feedback').textContent=t;$('feedback').className=good?'good':''}
function paint(){
 const visible=before?reference:rig
 $('compare').setAttribute('aria-pressed',before)
 $('compare').textContent=before?'Show current':index===6?'Compare':'Before'
 $('scene').textContent=before?'REFERENCE':'CAM 01'
 let plan='<circle r="56" fill="#0b1017" stroke="#424c5c" stroke-dasharray="3 4"/><circle r="10" fill="#b5bfca"/><path fill="#b5bfca" d="M-6 7L0 15 6 7"/><text y="78" fill="white" text-anchor="middle" font-size="10">CAM</text>'
 visible.forEach(([a,h,p],i)=>{
 const t=a*Math.PI/180,r=37+12*i,x=r*Math.sin(t),y=r*Math.cos(t)
 plan+='<g opacity="'+(p?.6+p/250:.38)+'"><path d="M0 0L'+x+' '+y+'" stroke="'+colors[i]+'" stroke-width="'+(p/35+.4)+'"/><circle cx="'+x+'" cy="'+y+'" r="9" fill="'+colors[i]+'" stroke="'+(i===selected?'white':'none')+'" stroke-width="2"/><text x="'+x+'" y="'+(y+3)+'" font-size="10" font-weight="bold" text-anchor="middle">'+names[i][0]+'</text></g>'
 })
 $('plan').innerHTML=plan
 cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>draw(visible))
}
function update(){
 Array.from($('tabs').children).forEach((el,i)=>{
 el.textContent=names[i]+' · '+rig[i][2]+'%';el.setAttribute('aria-pressed',selected===i)
 })
 controls.forEach((c,k)=>{
 const el=$('k'+k);el.value=rig[selected][k]
 el.disabled=done||(index!==6&&!targets().some(([l,id])=>l===selected&&k===id))
 $('v'+k).textContent=format(k,rig[selected][k]);el.setAttribute('aria-valuetext',$('v'+k).textContent)
 })
 $('tasks').innerHTML=targets().map(t=>'<li class="'+(pass(t)?'green':'')+'">'+(pass(t)?'✓ ':'○ ')+text(t)+'</li>').join('')
 $('points').textContent=index===6?'Free play':xp+' XP · Best '+best(index)
 $('hint').hidden=done||index===6;$('hint').textContent=hinted?'View hint':'Hint −15 XP'
 $('check').textContent=index===6?'Set reference':done?(first()<0?'View progress →':'Next setup →'):'Check setup'
 paint()
}
function start(i){
 $('modal').close();index=i
 const [title,brief,lamp,settings]=lessons[i]
 selected=lamp;rig=copy(settings);reference=copy(settings);before=done=hinted=false;xp=100
 $('title').textContent=title;$('brief').textContent=brief
 $('step').textContent='Lighting Lab / '+(i===6?'Sandbox':'Setup 0'+(i+1)+' of 06')
 feedback(i===6?'Set reference keeps the current look until you reset or leave.':'Select a lamp and move its active sliders. An incomplete check costs 10 XP.')
 update();window.scrollTo(0,0)
}
$('knobs').innerHTML=controls.map(([label,min,max,step],k)=>'<label>'+label+'<input type="range" aria-label="'+label+'" min="'+min+'" max="'+max+'" step="'+step+'" id="k'+k+'"><output id="v'+k+'"></output></label>').join('')
controls.forEach((_,k)=>$('k'+k).oninput=e=>{
 before=false;rig[selected][k]=Number(e.target.value);update()
 if(index<6){const next=targets().find(t=>!pass(t));feedback(next?'Next target · '+text(next):'Ready for a lighting check.',!next)}
})
Array.from($('tabs').children).forEach((el,i)=>el.onclick=()=>{
 selected=i;before=false;update()
 if(!done&&index<6)feedback(targets().some(t=>t[0]===i)?'Adjust the active controls.':'This lamp is locked for this setup. Choose a lamp in the brief.')
})
$('compare').onclick=()=>{before=!before;paint()}
$('restart').onclick=()=>start(index)
$('hint').onclick=()=>{if(!hinted)xp=Math.max(10,xp-15);hinted=true;feedback(lessons[index][5]);update()}
$('check').onclick=()=>{
 before=false
 if(index===6){reference=copy(rig);feedback('Reference saved. Change the lights and press Compare.',true);update();return}
 if(done){if(first()<0)location.href='labs.html';else start(first());return}
 const missing=targets().find(t=>!pass(t))
 if(missing){selected=missing[0];xp=Math.max(10,xp-10);feedback('Still open · '+text(missing));update();return}
 done=true;stats[index]=Math.max(best(index),xp)
 try{localStorage.setItem(storeKey,JSON.stringify(stats))}catch{saved=false}
 feedback(lessons[index][6]+(saved?'':' Session only.'),true);update()
}
$('shots').onclick=()=>{
 $('menu').innerHTML=lessons.map(([title],i)=>'<button data-setup="'+i+'">'+(i===6?'':(i+1)+'. ')+title+'<b>'+(best(i)?best(i)+' XP':'→')+'</b></button>').join('')
 $('modal').showModal()
}
$('menu').onclick=e=>{const b=e.target.closest('button');if(b)start(+b.dataset.setup)}
$('close').onclick=()=>$('modal').close()
const careerStep=Number(new URLSearchParams(location.search).get('career'))
const fromCareer=Number.isInteger(careerStep)&&careerStep>=1&&careerStep<=6
if(fromCareer){
 const link=document.querySelector('header a[href="labs.html"]')
 link.href='career.html'
 link.textContent='Career'
}
start(fromCareer?careerStep-1:Math.max(0,first()))
