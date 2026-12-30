const el=id=>document.getElementById(id),form=document.querySelector('form')
const modules=['The Attention Game','Camera & Light','Editing Timeline','FIZZ soda ad','AI Prompt Studio','Color Grading','Storyboard Builder','Sound Design','Retention Simulator']
const routes=['attention','studio','timeline','fizz','prompt','grade','board','sound','retention']
const sizes=[8,5,5,4,5,5,5,5,5]
function map(counts){
 el('modules').replaceChildren()
 modules.forEach((name,i)=>{
  const li=document.createElement('li'),a=document.createElement(i?'div':'a'),n=document.createElement('b'),s=document.createElement('span')
  n.textContent='0'+(i+1)
  s.textContent=counts?counts[i]+' / '+sizes[i]:i?'Soon':'Free →'
  if(!i)a.href='attention.html';else a.className='upcoming'
  a.append(n,name,s);li.append(a);el('modules').append(li)
 })
}
map()
let local=0
try{local=Math.min(8,Math.max(0,Number(localStorage.getItem('earned-0'))||0))}catch{}
if(local){el('saved').textContent=local+' / 8 exercises complete in this browser';el('start').textContent=local===8?'View my shot list →':'Continue playing →'}
