const labs=[
 ['Camera Lab','camera.html','vl-camera-1',6,'Shape the light, freeze motion and pull focus at the waterfront.','<circle cx="140" cy="75" r="60"/><circle cx="140" cy="75" r="24"/>'+Array.from({length:6},(_,k)=>'<path transform="rotate('+60*k+' 140 75)" d="M140 51L194 51"/>').join('')],
 ['Live Studio','studio.html','vl-studio-1',6,'Patch three feeds, cut between shots and mix a live programme.','<rect x="59" y="24" width="162" height="102" rx="10"/><path d="M94 41V109M140 41V109M186 41V109M80 66H108M126 94H154M172 52H200"/>'],
 ['Fault Lab','./','vl-broadcast-v1',8,'Trace signal faults and restore output under time pressure.','<path d="M30 78H76L100 26 128 126 152 51 174 96 190 78H250"/><circle cx="140" cy="75" r="66" stroke-dasharray="2 6"/>']
]
function refresh(){
 let points=0,solved=0,next=''
 document.getElementById('cards').innerHTML=labs.map(([name,url,key,n,description,art],j)=>{
 let stats={}
 try{stats=JSON.parse(localStorage.getItem(key))||{}}catch{}
 let count=0,xp=0
 for(let k=0;k<n;k++){let x=stats[k];if(Number.isInteger(x)&&x>0&&x<=100){xp+=x;count++}}
 points+=xp;solved+=count;if(!next&&count<n)next=url
 return '<a class="card" href="'+url+'"><svg viewBox="0 0 280 150" fill="none" stroke="currentColor" stroke-width="4" aria-hidden="true">'+art+'</svg><div class="label">0'+(j+1)+' / '+count+' of '+n+' complete</div><h2>'+name+' ↗</h2><p>'+description+'</p><progress value="'+count+'" max="'+n+'"></progress><strong>'+xp+' / '+n*100+' XP</strong></a>'
 }).join('')
 document.getElementById('total').textContent=solved+' / 20 exercises · '+points+' XP'
 const resume=document.getElementById('resume');resume.href=next||'camera.html';resume.textContent=!next?'Replay →':solved?'Continue →':'Start training →'
}
window.addEventListener('pageshow',refresh);window.addEventListener('storage',refresh)
