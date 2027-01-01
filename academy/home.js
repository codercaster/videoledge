function showProgress(){
 const data=labs.map(([,,key,n])=>labScores(key,n))
 let game=0
 try{game=Math.max(Number(localStorage.getItem('earned-0'))||0,JSON.parse(localStorage.getItem('vl-attention-1'))?.best||0)}catch{}
 if(!Number.isInteger(game)||game<0||game>8)game=0
 const done=data.flat().filter(Boolean).length
 const xp=data.flat().reduce((sum,x)=>sum+x,0)
 document.querySelectorAll('[data-lab]').forEach(tile=>{
  const i=Number(tile.dataset.lab)
  if(i>8)return
  const count=i===8?game:data[i].filter(Boolean).length
  const max=i===8?8:labs[i][3]
  if(count)tile.querySelector('small').textContent=count===max?'✓ Complete':count+' / '+max+' done'
 })
 const summary=document.getElementById('summary'),detail=document.getElementById('detail'),go=document.getElementById('resumeLab')
 if(!done&&!game)return
 summary.textContent=done+' / 50 lab exercises · '+xp+' XP'
 detail.textContent='The Attention Game · '+game+' / 8 exercises'
 if(game>0&&game<8){go.href='attention.html';go.textContent='Continue the game →'}
 else if(done===50){go.href='broadcast/passport.html';go.textContent='View Skill Passport →'}
 else if(done){go.textContent='Continue career →'}
}
window.addEventListener('pageshow',showProgress)
window.addEventListener('storage',showProgress)
