const titles=[
 [
  "Find the light",
  "Freeze the ride",
  "Isolate the wheel",
  "Hold the skyline",
  "After sunset",
  "The final take"
 ],
 [
  "Shape the face",
  "Lift the shadows",
  "Separate the silhouette",
  "Warm the interview",
  "Go low-key",
  "Build the full rig"
 ],
 [
  "Find the level",
  "Catch the hidden clip",
  "Remove the buzz",
  "Tame the snap",
  "Control the peaks",
  "Deliver the mix"
 ],
 [
  "Wire the studio",
  "Take the host",
  "Bring up the mic",
  "Align the voice",
  "Roll the package",
  "Back to the studio"
 ],
 [
  "Fit the uplink",
  "Meet the receiver",
  "Keep the action sharp",
  "Leave room for traffic",
  "Survive a blackout",
  "Stream the final"
 ],
 [
  "Split the signal",
  "Find house time",
  "Join the right group",
  "Take camera two",
  "Protect the port",
  "Rebuild the sequence",
  "Beat the deadline",
  "Keep the show on air"
 ],
 [
  "Camera 3 is black.",
  "The guest is silent.",
  "The clap arrives early.",
  "The title has a black box.",
  "The replay will not lock.",
  "The remote feed breaks up.",
  "The graphics drift.",
  "The show runs long."
 ],
 [
  "Breaking news",
  "Festival stream",
  "Courtside replay",
  "Election night"
 ]
]
// Each range is a lab index and inclusive, one-based assignment numbers.
const roles=['Production Assistant','Camera Operator','Studio Technician','Live Producer','Broadcast Engineer','Technical Director']
const stages=[
 ['Control exposure, motion and focus.',[[0,1,6]]],
 ['Light a portrait and deliver a clean mix.',[[1,1,6],[2,1,6]]],
 ['Direct a studio show and deliver the stream.',[[3,1,6],[4,1,6]]],
 ['Route IP signals and recover from eight faults.',[[5,1,8],[6,1,8]]],
 ['Take four shows live. Use Start 60s for a scored run.',[[7,1,4]]]
]
const field=id=>document.getElementById(id)
function careerState(scores){
 const groups=stages.map(([brief,ranges],i)=>{
  const items=ranges.flatMap(([lab,from,to])=>Array.from({length:to-from+1},(_,k)=>{
   const n=from+k
   return {name:titles[lab][n-1],lab:labs[lab][0],url:labs[lab][1]+'?career='+n,score:scores[lab][n-1],n}
  }))
  return {role:roles[i+1],brief,items,left:items.filter(x=>!x.score).length}
 })
 const all=groups.flatMap(g=>g.items)
 const index=groups.findIndex(g=>g.left)
 const rank=index<0?groups.length:index
 const next=all.find(x=>!x.score)||all.reduce((a,b)=>a.score<=b.score?a:b)
 return {groups,rank,next,all,xp:all.reduce((sum,x)=>sum+x.score,0)}
}
function drawCareer(){
 const {groups,rank,next,all,xp}=careerState(labs.map(([,,key,n])=>labScores(key,n)))
 const finished=rank===groups.length
 field('rank').textContent='0'+(rank+1)+' / 06'
 field('role').textContent=roles[rank]
 field('badge').innerHTML=roles.map((_,i)=>'<path d="M'+(15+i*32)+' 75l17-23 -17-23h18l17 23 -17 23z" fill="'+(i<=rank?'#ffa047':'#364052')+'"/>').join('')
 field('done').value=all.filter(x=>x.score).length
 field('completed').textContent=field('done').value+' / '+all.length+' complete'
 field('xp').textContent=xp+' XP'
 field('tag').textContent=finished?'Top rank earned':'Next assignment'
 field('todo').textContent=next.name
 field('description').textContent=finished?(xp===5000?'Perfect run. Replay any exercise.':'All 50 complete. Improve your lowest score of '+next.score+' XP.') : next.lab+' · '+groups[rank].left+' left to earn '+groups[rank].role
 field('launch').href=next.url
 field('launch').textContent=(finished?'Replay ':'Open ')+next.lab+' →'
 const path=field('path')
 const opened=[...path.children].map(d=>d.open)
 path.innerHTML=groups.map(({role,brief,items,left},i)=>{
  const status=i<rank?'Earned':i===rank?'In progress':'Upcoming'
  return `<details class="stage ${i===rank?'current':''}" ${(opened[i]??(i===rank||finished&&items.includes(next)))?'open':''}>
  <summary><span class="label">${status} · ${items.length-left}/${items.length}</span><strong>${role}</strong></summary>
  <p>${brief}</p>${items.map(x=>`<a href="${x.url}" class="assignment"><span><small>${x.lab} · ${x.n}</small>${x.name}</span><b>${x.score?x.score+' XP':x===next?'Next →':'Open ↗'}</b></a>`).join('')}</details>`
 }).join('')
 for(const section of path.children)section.ontoggle=updateExpand
 updateExpand()
}
function updateExpand(){
 field('expand').textContent=field('path').querySelector('details:not([open])')?'Show all':'Collapse all'
}
field('expand').onclick=()=>{
 const open=field('expand').textContent==='Show all'
 for(const section of field('path').children)section.open=open
}
window.addEventListener('pageshow',drawCareer)
window.addEventListener('storage',drawCareer)
