const labs=[
 ['Camera Lab','camera.html','vl-camera-1',6,'Shape the light, freeze motion and pull focus at the waterfront.','<circle cx="140" cy="75" r="60"/><circle cx="140" cy="75" r="24"/>'+Array.from({length:6},(_,k)=>'<path transform="rotate('+60*k+' 140 75)" d="M140 51L194 51"/>').join('')],
 ['Lighting Lab','lighting.html','vl-lighting-1',6,'Shape a portrait with three lamps, then explore the free studio.','<path d="M92 48L140 92 188 48M140 92V18" stroke-dasharray="4 6"/><circle cx="140" cy="92" r="22"/><circle cx="92" cy="48" r="13"/><circle cx="188" cy="48" r="13"/><circle cx="140" cy="18" r="9"/>'],
 ['Audio Lab','audio.html','vl-audio-1',6,'Listen for distortion, cut hum and tame peaks in a working audio mixer.',Array.from({length:31},(_,i)=>{const h=5+Math.abs(Math.sin(i*.72)*Math.cos(i*.19))*56;return '<path d="M'+(35+i*7)+' '+(75-h)+'v'+2*h+'"/>'}).join('')],
 ['Live Studio','studio.html','vl-studio-1',6,'Patch three feeds, cut between shots and mix a live programme.','<rect x="59" y="24" width="162" height="102" rx="10"/><path d="M94 41V109M140 41V109M186 41V109M80 66H108M126 94H154M172 52H200"/>'],
 ['Streaming Lab','stream.html','vl-stream-1',6,'Tune the encoder, handle bandwidth dips and switch to a backup link.','<circle cx="140" cy="75" r="10"/><path d="M114 49a37 37 0 0 0 0 52M166 49a37 37 0 0 1 0 52M96 31a62 62 0 0 0 0 88M184 31a62 62 0 0 1 0 88M78 13a88 88 0 0 0 0 124M202 13a88 88 0 0 1 0 124"/>'],
 ['Broadcast IP Lab','ip.html','vl-ip-1',8,'Route ST 2110 media, align clocks and rebuild a packet sequence across two paths.','<path d="M56 75L140 32 224 75 140 118Z" stroke-dasharray="6 5"/><g fill="#13243a"><circle cx="56" cy="75" r="16"/><circle cx="224" cy="75" r="16"/><rect x="114" y="16" width="52" height="32" rx="6"/><rect x="114" y="102" width="52" height="32" rx="6"/></g>'],
 ['Fault Lab','./','vl-broadcast-v1',8,'Trace signal faults and restore output under time pressure.','<path d="M30 78H76L100 26 128 126 152 51 174 96 190 78H250"/><circle cx="140" cy="75" r="66" stroke-dasharray="2 6"/>']
 ,['Crisis Mode','crisis.html','vl-crisis-1',4,'Fix three simultaneous faults and take a show live in 60 seconds.','<circle cx="140" cy="82" r="52"/><path d="M125 14h30M140 14v16M140 47v35l26 14M180 42l10-10M62 64h21M53 82h26M62 100h21"/>']
]
function labScores(key,n){
 let data
 try{data=JSON.parse(localStorage.getItem(key))}catch{}
 return Array.from({length:n},(_,i)=>{const x=data?.[i];return Number.isInteger(x)&&x>0&&x<=100?x:0})
}
function refresh(){
 let points=0,solved=0,next=''
 document.getElementById('cards').innerHTML=labs.map(([name,url,key,n,description,art],j)=>{
 const scores=labScores(key,n), count=scores.filter(Boolean).length, xp=scores.reduce((a,b)=>a+b,0)
 points+=xp;solved+=count;if(!next&&count<n)next=url
 return '<a class="card" href="'+url+'"><svg viewBox="0 0 280 150" fill="none" stroke="currentColor" stroke-width="4" aria-hidden="true">'+art+'</svg><div class="label">0'+(j+1)+' / '+count+' of '+n+' complete</div><h2>'+name+' ↗</h2><p>'+description+'</p><progress value="'+count+'" max="'+n+'"></progress><strong>'+xp+' / '+n*100+' XP</strong></a>'
 }).join('')
 document.getElementById('total').textContent=solved+' / '+labs.reduce((n,x)=>n+x[3],0)+' exercises · '+points+' XP'
 const resume=document.getElementById('resume');resume.href=next||'camera.html';resume.textContent=!next?'Replay →':solved?'Continue →':'Start training →'
}
if(document.getElementById('cards')){window.addEventListener('pageshow',refresh);window.addEventListener('storage',refresh)}
