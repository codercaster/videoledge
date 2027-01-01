const lab={
 keys:['vl-attention-1','vl-sol-1','vl-cut1','vl-fizz-1','vl-prompt-1','vl-grade-1','vl-board-1','vl-sound-1','vl-retention-1'],
 size:[8,5,5,4,5,5,5,5,5],
 files:['attention.html','studio.html','timeline.html','fizz.html','prompt.html','grade.html','board.html','sound.html','retention.html'],
 read(key,def=null){try{return JSON.parse(localStorage.getItem(key))??def}catch{return def}},
 write(key,val){try{localStorage.setItem(key,JSON.stringify(val));return true}catch{return false}},
 count(i){let obj=this.read(this.keys[i],{});return Math.min(this.size[i],Math.max(0,Number(obj.best??obj.done)||0,Number(this.read('earned-'+i,0))||0))},
 mark(i,value){if(value>this.read('earned-'+i,0))this.write('earned-'+i,value)},
 visit(i){this.mark(i,this.count(i));if(location.hash!=='#free')this.write('lab-last',i)},
 step(max,current){let p=location.hash.match(/^#lesson-(\d+)$/);if(p){history.replaceState(null,'',location.pathname+location.search);return Math.max(0,Math.min(max,+p[1]-1))}return current}
}

lab.visit(0)

const $=id=>document.getElementById(id),modules=['Hook Studio','Edit Studio','AI Shot Builder']
const tasks=[
[0,'Stop the scroll.','You’re making a six-second Reel for a running store. The first shot shows a shoe hitting a puddle. Pick a question the image can start to answer.',
['Meet our latest arrival','Running in the rain?','The fastest shoe ever'],
['The launch matters to the store. Start with a problem the runner recognizes.','The splash gives the question context, even with the sound off.','Speed needs evidence. A splash shows wet conditions, not a speed record.'],1],
[0,'Make every word count.','Tap words in order to write a question about wet-weather running. Use six words or fewer. Tap a selected word to remove it.'],
[0,'Find room for the hook.','Move and resize the headline. Keep it inside the dashed guide, above the shoe, in one or two lines. This guide is for this layout.'],
[1,'Start on the action.','Drag the in-point past the empty lead-in. Start on the first frame where the splash appears. Leave as much of the action as possible.'],
[1,'Time the cut.','The camera finishes its push at 2 seconds. Set the first cut within 0.2 seconds of that moment. Preview the transition to the tread detail.'],
[1,'Give the ending time.','The store wants runners to try the shoe this Saturday. Choose a closing line, then give it at least 2 seconds without cutting the detail shot shorter than 1.5 seconds.'],
[2,'Direct the first shot.','Build an AI prompt for the impact. Keep the whole shoe in frame, show the splash from ground level and move closer without circling the runner.'],
[2,'Fix the AI edit.','The generator changes the shoe color and invents lettering. Lock the product reference and keep text editable. Preview how the two fixes work together.']]
let state={step:0,best:0,v:[-1,[],[45,8],0,1,[0,5],[0,0,0],[0,0]]},persistent=true
try{state=JSON.parse(localStorage.getItem('vl-attention-1'))||state}catch{persistent=false}
let n=state.step,v=state.v,t=0,playing=false,stamp=0,valid=false
function save(){lab.mark(0,state.best);state.step=n;try{localStorage.setItem('vl-attention-1',JSON.stringify(state))}catch{persistent=false}}
const words=['Are','Running','in','you','the','today','rain?','really','Run','rainy','weather?'],cta=['Follow for more','Try them in store Saturday','Shop online now'],fields=[['Framing','Extreme close-up','Full shoe in frame','Wide skyline'],['Camera height','Eye level','Overhead','Ground level'],['Movement','Fast orbit','Slow push-in','Static']],fix=[['Product','Reinvent the shoe for each shot','Reuse the same orange shoe reference'],['Typography','Generate lettering in the shot','Add captions in the editor']]
const hook=()=>v[1].map((x,i)=>i?words[x].toLowerCase():words[x]).join(' ')
function promptText(){return fields.map((f,i)=>f[1+v[6][i]]).join(', ')+'. An orange running shoe strikes a puddle. Freeze the spray against a dark blue street at dusk.'}
function plan(){return `RAIN RUN / 6-SECOND REEL / 9:16
Use the same reference photo for each generation. Preserve the orange mesh, cream sole and black sock. No text or logos. Generate separate clips with extra footage for trimming.

0–${v[4]}s / IMPACT
${promptText()} Leave space above the shoe. Start on the splash.
Overlay: ${hook()} (top ${v[2][0]}%, type size ${v[2][1]}% of frame width)
Source in-point in the simulation: ${v[3]}s.

${v[4]}–${v[5][1]}s / DETAIL
Tight side view of the same outsole at the waterline, droplets scattering in slow motion. Match the light and direction of travel.
Overlay: A closer look

${v[5][1]}–6s / CLOSE
Locked side view of the full shoe against wet pavement at dusk. Leave the top third dark.
Overlay: ${cta[v[5][0]]}

EDIT CHECK
Add all captions in your editor. Check color, sole shape and direction at every cut. Watch on mute and check the platform preview before posting. Confirm event details with the store. The splash alone does not prove grip or waterproofing.`}
function draw(){
 let lead=n===3&&t+v[3]<1.2,cut=n<4?2:v[4],end=n<5?4:v[5][1],detail=t>=cut&&t<end,ai=n===6,x=v[6],pic=$('photo'),cap=$('caption')
 let z=detail?1.95:t>=end?1:1+Math.min(t,2)*.045
 if(ai&&t<cut)z=[2.5,1,0.65][x[0]]+(x[2]===1?t*.045:0)
 pic.style.backgroundPosition='35% center'
 pic.style.transform='perspective(700px) translateY('+(detail?'-18%':'0')+') scale('+z+') rotateX('+(ai&&t<cut?[25,52,0][x[1]]:0)+'deg) rotateY('+(ai&&x[2]===0&&t<cut?Math.sin(t*3)*55:0)+'deg)'
 pic.style.opacity=lead?0:1
 pic.style.filter=n===7&&!v[7][0]&&t>=cut?'hue-rotate(155deg)':'none'
 let title=n===0?tasks[0][3][v[0]]||'Rain check.':hook()
 cap.textContent=lead?'':detail?'A closer look':t>=end?cta[n>=5?v[5][0]:1]:title
 if(n===7&&!v[7][1])cap.textContent='RΛ1N  R∪И?'
 cap.style.top=(n>=2&&t<cut?v[2][0]:16)+'%'
 cap.style.fontSize=(n>=2&&t<cut?v[2][1]:10)+'cqw'
 cap.style.width=n>=2?'78%':'90%';cap.style.left=n>=2?'11%':'5%'
 $('safe').style.display=n===2?'block':'none'
 $('seek').value=t;$('clock').textContent=t.toFixed(1)+' / 6s';$('play').textContent=playing?'Ⅱ':'▶'
}
function stop(time=0){playing=false;t=time;draw()}
function play(time){t=time;stamp=performance.now();playing=true;draw();requestAnimationFrame(frame)}
function frame(now){if(!playing)return;t=Math.min(6,t+Math.max(0,now-stamp)/1000);stamp=now;draw();if(t>=6)stop(6);else requestAnimationFrame(frame)}
$('play').onclick=()=>playing?stop(t):play(t>=6?0:t)
$('seek').oninput=e=>stop(+e.target.value)
function range(name,a,b,step,i=-1){let val=i===-1?v[n]:v[n][i];return `<label><output id="o${i}">${val}${n===2?'%':' s'}</output>${name}<input type="range" min="${a}" max="${b}" step="${step}" aria-label="${name}" value="${val}" data-field="${i}"></label>`}
function select(f,i){return '<label>'+f[0]+'<select data-field="'+i+'">'+f.slice(1).map((s,j)=>'<option value="'+j+'" '+(v[n][i]===j?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'}
function change(i,val){
 if(i<0)v[n]=val;else v[n][i]=val
 if($('o'+i))$('o'+i).textContent=val+(n===2?'%':' s')
 if(n===6){$('prompt').textContent=promptText();play(0)}
 else stop(n===4?val-.05:n===5?v[5][1]:n===7?2.6:0)
 check()
}
function choose(j){if(n===0)v[0]=j;else if(v[1].includes(j))v[1]=v[1].filter(k=>k!==j);else v[1].push(j);render()}
function check(){
 save();if(n===8)return
 let q=v[n],ok,msg
 switch(n){
 case 0:ok=q===1;msg=tasks[0][4][q]||'Pick a hook to see it on the first frame.';break
 case 1:ok=/^(Running|Run|Are you running) in the rain\?$/.test(hook());msg=ok?'The question matches the picture. Read it aloud once before moving on.':q.length>6?'Trim the extra words. Try starting with “Running”.':q.length?'Try “Running in the rain?” or a six-word version starting with “Are”.':'Start with the action. The picture already shows the shoe.';break
 case 2:let h=$('caption').getBoundingClientRect().height/$('screen').clientHeight*100;ok=q[0]>=13&&q[0]+h<=39&&q[1]>=9&&h<=q[1]*1.18;msg=q[0]<13?'Move down below the top guide.':q[0]+h>39?'Move the text up to clear the shoe.':q[1]<9?'Increase the type size to at least 9% of the frame width.':!ok?'Reduce the size to fit two lines.':'The hook reads clearly and the shoe stays visible.';break
 case 3:ok=q>=1.2&&q<=1.3;msg=q<1.2?'The opening is still empty. Move forward until the shoe appears.':ok?'The splash now lands on the first frame. You removed the dead time.':'You skipped part of the splash. Scrub back toward the first visible frame.';break
 case 4:ok=q>=1.8&&q<=2.2;msg=ok?'The change in scale punctuates the end of the move. Press play to check the cut.':q<1.8?'The push is still moving. Cut a little later.':'The camera has already stopped. Trim the pause.';break
 case 5:ok=q[0]===1&&q[1]<=4&&q[1]-v[4]>=1.49;msg=q[0]!==1?'Include the store visit and the day.':q[1]>4?'Start the last shot earlier to give the line two seconds.':!ok?'The detail needs more time. Move the final cut later.':'The invitation has time to land. Check that you can read it on mute.';break
 case 6:ok=q.join('')==='121';msg=ok?'The subject, viewpoint and motion are explicit. The preview only approximates camera changes.':q[0]!==1?'Choose a frame that shows the entire product.':q[1]!==2?'Bring the lens down to the puddle.':'Use one slow forward move. The preview is a framing simulation.';break
 case 7:ok=q.every(Boolean);msg=ok?'Play through both cuts to check the color and lettering. Always inspect the generated footage too.':!q[0]?'The shoe changes color after the cut. Give every shot the same reference.':'Look at the garbled headline. Keep text out of the generated footage.';break
 }
 if(!ok&&state.best>n){state.best=n;save();document.querySelectorAll("nav button").forEach((b,i)=>{if(i>n){b.disabled=true;b.className=""}})}valid=ok;$('next').disabled=!ok;$('tip').innerHTML=(ok?'<b>✓ </b>':'')+msg
}
function go(k){n=k;state.best=Math.max(state.best,k);render();window.scrollTo(0,0)}
function render(){
 let task=tasks[n],q=v[n]
 $('studio').textContent=n===8?'The Attention Game':modules[task[0]]
 $('progress').textContent=n===8?'8 / 8 COMPLETE':'0'+(n+1)+' / 08'
 $('progressbar').innerHTML=tasks.map((m,i)=>'<button aria-label="'+m[1]+'" class="'+(n===i?'active':i<state.best?'done':'')+'" '+(i>state.best?'disabled':'data-step="'+i+'"')+'></button>').join('')
 $('heading').textContent=task?task[1]:'Your Reel is mapped out.'
 $('brief').textContent=task?task[2]:'You finished The Attention Game. Watch your simulated edit, then take your shot list and prompts into production.'
 $('back').hidden=!n;$('next').textContent=n===8?'Back to Academy →':n===7?'Get my shot list →':'Continue →'
 let w=''
 if(n===0)w=task[3].map((s,i)=>'<button class="opt '+(q===i?'chosen':'')+'" data-choose="'+i+'"><span>'+'ABC'[i]+'</span>'+s+'</button>').join('')
 if(n===1)w='<div class="chips">'+words.map((s,i)=>'<button class="'+(q.includes(i)?'chosen':'')+'" data-choose="'+i+'">'+s+'</button>').join('')+'</div><div class="note">'+(hook()||'Your headline')+' · '+q.length+'/6</div>'
 if(n===2)w=range('Top position',5,60,1,0)+range('Type size',6,16,1,1)
 if(n===3)w=range('Source in-point',0,2,.1)
 if(n===4)w=range('Cut to detail',.5,3,.1)
 if(n===5)w=select(['Closing line',...cta],0)+range('Start of closing shot',2.5,5.5,.1,1)
 if(n===6)w=fields.map(select).join('')+'<div class="note" id="prompt">'+promptText()+'</div>'
 if(n===7)w=fix.map(select).join('')
 if(n===8){w='<textarea readonly aria-label="Production plan">'+plan()+'</textarea><div class="row"><button id="copyPlan">Copy plan</button><button id="downloadPlan">Save .txt ↓</button></div><a href="shoe.webp" download="Rain-Run-Reference.webp">Download the reference image ↓</a>';$('next').disabled=false;$('tip').textContent='Your shot list is ready. Try Camera Lab next to practise exposure and focus.'}
 $('work').innerHTML=w;stop(n===5?q[1]:n===7?2.6:0);check();if(n===8)play(0)
}
async function copyPlan(){try{await navigator.clipboard.writeText(plan());$('tip').textContent='Copied to clipboard.'}catch{document.querySelector('textarea').select();$('tip').textContent='Text selected. Choose Copy.'}}
function downloadPlan(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([plan()],{type:'text/plain'}));a.download='Videoledge-Rain-Run.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function menu(){
 $('status').textContent=state.best+' of 8 complete · '+(persistent?'Saved in this browser':'Session only')
 $('list').innerHTML=tasks.map((l,i)=>'<button '+(i>state.best?'disabled':'data-step="'+i+'"')+'>'+(state.best>i?'✓ ':'0'+(i+1)+'　')+l[1]+'</button>').join('')+(state.best===8?'<button data-step="8">View production plan</button>':'')
 $('map').showModal()
}
$('next').onclick=()=>{if(n===8)location.href='/academy/#path';else if(valid)go(n+1)}
$('back').onclick=()=>go(n-1)
n=lab.step(state.best,n);render()

$('openMap').onclick=menu
$('closeMap').onclick=()=>$('map').close()
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 if(b.dataset.step!=null){$('map').close();go(+b.dataset.step)}
 else if(b.dataset.choose!=null)choose(+b.dataset.choose)
 else if(b.id==='copyPlan')copyPlan()
 else if(b.id==='downloadPlan')downloadPlan()
})
document.addEventListener('input',e=>{if(e.target.dataset.field!=null)change(+e.target.dataset.field,+e.target.value)})
