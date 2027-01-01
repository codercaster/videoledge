(()=>{
 const box=document.querySelector('.billboard')
 const slides=[...box.querySelectorAll('.feature')],dots=[...box.querySelectorAll('.jump')]
 const pause=box.querySelector('#pause')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let index=0,paused=reduced.matches,timer,hover=false,inView=true
 function schedule(){
  clearTimeout(timer)
  pause.textContent=paused?'▶':'Ⅱ'
  pause.setAttribute('aria-label',paused?'Play carousel':'Pause carousel')
  if(!paused&&!hover&&inView&&!document.hidden&&!slides[index].contains(document.activeElement))
   timer=setTimeout(()=>show(index+1,false),8000)
 }
 function show(target,manual=true){
  if(manual)paused=true
  index=(target+slides.length)%slides.length
  slides.forEach((s,i)=>{s.hidden=i!==index;dots[i].setAttribute('aria-pressed',String(i===index))})
  box.querySelector('.counter').textContent='0'+(index+1)+' / 0'+slides.length
  schedule()
 }
 pause.onclick=()=>{paused=!paused;hover=false;schedule()}
 dots.forEach((dot,i)=>dot.onclick=()=>show(i))
 box.querySelector('.prev').onclick=()=>show(index-1)
 box.querySelector('.next').onclick=()=>show(index+1)
 box.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1));dots[index].focus({preventScroll:true})
 })
 let touch
 box.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
 box.addEventListener('touchend',e=>{
  if(!touch)return
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)show(index+(dx<0?1:-1))
  touch=null
 },{passive:true})
 box.addEventListener('focusin',schedule)
 box.addEventListener('focusout',()=>requestAnimationFrame(schedule))
 box.querySelectorAll('.choices').forEach(el=>{
  el.onmouseenter=()=>{hover=true;schedule()}
  el.onmouseleave=()=>{hover=false;schedule()}
 })
 document.addEventListener('visibilitychange',schedule)
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;schedule()}).observe(box)
 schedule()
 document.querySelectorAll('.track,.guide-grid').forEach(rail=>{
  const heading=rail.previousElementSibling
  const tools=document.createElement('div')
  tools.className='guide-tools'
  // Translation replaces guide headings, so keep navigation outside those nodes.
  if(heading.classList.contains('guide-sub')){
   const row=document.createElement('div');row.className='guide-sub railhead'
   heading.before(row);heading.classList.remove('guide-sub');heading.classList.add('guide-name');row.append(heading,tools)
  }else heading.append(tools)
  const controls=[-1,1].map(d=>{
   const b=document.createElement('button');b.type='button';b.textContent=d<0?'‹':'›'
   b.setAttribute('aria-label',d<0?'Scroll left':'Scroll right')
   b.onclick=()=>rail.scrollBy({left:d*(rail.children[1]?.offsetLeft-rail.children[0].offsetLeft||rail.clientWidth),behavior:reduced.matches?'auto':'smooth'})
   tools.append(b);return b
  })
  function update(){
   const end=rail.scrollWidth-rail.clientWidth
   tools.hidden=end<2
   controls[0].disabled=rail.scrollLeft<2
   controls[1].disabled=rail.scrollLeft>=end-2
  }
  new ResizeObserver(update).observe(rail)
  rail.addEventListener('scroll',update,{passive:true});update()
 })
})()
