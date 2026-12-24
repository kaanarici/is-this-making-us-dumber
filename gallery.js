document.querySelectorAll('.audience button').forEach((btn,i,buttons)=>btn.onclick=()=>{
 buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===btn)))
 const ratings=i?[30,26]:[53,43]
 document.querySelectorAll('.measure b').forEach((b,j)=>{b.textContent=ratings[j]+'%';document.querySelectorAll('.track i')[j].style.width=b.textContent})
 document.querySelector('#gap').textContent=i?'The gap shrinks to four points when people think about themselves.':'A ten-point gap. Social media drew more negative ratings.'
})
const $=s=>document.querySelector(s), list=s=>Array.from(document.querySelectorAll(s))
function toggle(id,fn){
 const buttons=list('#'+id+' button')
 buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));fn(i)})
}
const editions=[
 ['The Atlantic','https://www.theatlantic.com/magazine/archive/2008/07/is-google-making-us-stupid/306868/','Nicholas Carr was struggling to finish long articles.'],
 ['TIME','https://time.com/9207/social-media-is-making-you-stupid/','This ran eight years before ChatGPT.'],
 ['The Guardian','https://www.theguardian.com/books/2023/jun/19/the-big-idea-will-ai-make-us-stupid','Simon Winchester made a case for letting machines take over some of the work.']
]
let issue=1, touchOrigin=null
const papers=list('#papers .press')
toggle('guess',i=>{
 const keyboardGuess=document.activeElement?.matches(':focus-visible')
 list(".secret").forEach(s=>s.textContent="2014")
 $('#blank').textContent='Social Media';$('#blank').className='shown';$('#date').textContent='21 Feb 2014'
 $('#answer').textContent=(i?'You had it. ':'Social media. ')+editions[1][2]
 $('#guess').remove()
 $('#editions').hidden=false
 if(keyboardGuess)$('#editions button[aria-pressed=true]').focus({preventScroll:true})
})
toggle('editions',i=>{
 if(issue===i)return
 const dir=issue<i?1:-1
 papers[issue].hidden=true
 issue=i
 const paper=papers[i]
 paper.hidden=false
 if($('#papers').getBoundingClientRect().top<46)$('#papers').scrollIntoView({block:'start'})
 const [outlet,url,caption]=editions[i]
 $('#answer').textContent=caption
 $('#paperlink a').href=url
 $('#paperlink a').textContent='Read in '+outlet+' ↗'
 animate(paper,[{opacity:.2,transform:'translateX('+dir*8+'%) rotate('+dir*1.3+'deg)'},{opacity:1,transform:'none'}],520)
 animate(paper.querySelector('.print'),[{transform:'translateX('+dir*7+'%)',opacity:0},{opacity:1,transform:'none'}],720)
})
$('#papers').addEventListener('touchstart',e=>{touchOrigin=e.touches.length===1?e.touches[0]:null},{passive:true})
$('#papers').addEventListener('touchend',e=>{
 if(!touchOrigin||$('#editions').hidden)return
 const dx=e.changedTouches[0].clientX-touchOrigin.clientX,dy=e.changedTouches[0].clientY-touchOrigin.clientY
 if(Math.abs(dx)>Math.max(35,Math.abs(dy)*1.8))list('#editions button')[issue-Math.sign(dx)]?.click()
 touchOrigin=null
},{passive:true})
let examined=false
$('#focus').onclick=e=>{
 const b=e.currentTarget,on=b.getAttribute('aria-pressed')!=='true'
 examined=true
 b.setAttribute('aria-pressed',String(on));b.querySelector('span').textContent=on?'− See the room':'＋ Look closer'
}
toggle('memory',i=>{
 const v=i?[74,67,45]:[44,38,46]
 list('#results b').forEach((b,k)=>{b.textContent=v[k]+'%';list('.rail i')[k].style.width=b.textContent})
 $('#results p').textContent=i?'Location recall fell from 74% to 45% when students zoomed in.':'The difference between looking and zooming, 44% versus 46%, wasn’t statistically significant.'
})
const dialog=$('dialog'),canvas=$('.canvas'),photo=$('.canvas img')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const ease='cubic-bezier(.22,.72,.24,1)'
function animate(el,frames,duration=420){
 if(!reduced.matches)return el.animate(frames,{duration,easing:ease})
}
let zoom=1, zoomMotion, opener, ratio=1, firstFocus
function fromRect(r,t){
 return 'translate('+(r.x+r.width/2-t.x-t.width/2)+'px,'+(r.y+r.height/2-t.y-t.height/2)+'px) scale('+Math.min(r.width/t.width,r.height/t.height)+')'
}
// Size the page itself, so zooming never creates empty space inside a fixed-width box.
function size(f,opening=false,pivot=null,instant=false){
 const before=opening?opener.getBoundingClientRect():photo.getBoundingClientRect()
 zoomMotion?.cancel()
 const view=canvas.getBoundingClientRect()
 const cx=pivot?.x??view.left+canvas.clientWidth/2
 const cy=pivot?.y??view.top+canvas.clientHeight/2
 const x=opening?(firstFocus?.[0]??.5):(cx-before.left)/before.width
 const y=opening?(firstFocus?.[1]??.5):(cy-before.top)/before.height
 zoom=Math.max(1,Math.min(5,f))
 const width=Math.min(canvas.clientWidth,canvas.clientHeight*ratio)*zoom
 photo.style.width=width+'px'
 photo.style.height=width/ratio+'px'
 photo.classList.toggle('closeup',zoom>1)
 canvas.scrollLeft=x*width-(cx-view.left)
 canvas.scrollTop=y*width/ratio-(cy-view.top)
 const after=photo.getBoundingClientRect()
 if(!instant)zoomMotion=animate(photo,[{transform:fromRect(before,after)},{transform:'none'}],opening?380:310)
 $('#fit').textContent=Math.round(100*zoom)+'%'
 $('#minus').disabled=zoom<=1;$('#plus').disabled=zoom>=5
}
$('#fit').onclick=()=>size(1)
$('#minus').onclick=()=>size(Math.ceil(zoom)-1)
$('#plus').onclick=()=>size(Math.floor(zoom)+1)
function dismiss(){
 if(dialog.classList.contains('closing'))return
 if(reduced.matches){dialog.close();return}
 dialog.classList.add('closing')
 zoomMotion?.cancel()
 const end=fromRect(opener.getBoundingClientRect(),photo.getBoundingClientRect())
 animate(photo,[{transform:'none'},{transform:end}],240)
 const fade=animate(dialog,[{opacity:1},{opacity:0}],240)
 fade.finished.finally(()=>{dialog.close();dialog.classList.remove('closing')})
}
dialog.oncancel=e=>{e.preventDefault();dismiss()}
$('#close').onclick=dismiss
let drag=null, moved=false
photo.addEventListener('pointerdown',e=>{
 moved=false
 if(e.pointerType==='mouse'&&zoom>1){
  drag=[e.clientX,e.clientY,canvas.scrollLeft,canvas.scrollTop]
  photo.setPointerCapture(e.pointerId)
 }
})
photo.addEventListener('pointermove',e=>{
 if(!drag)return
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
 if(Math.abs(dx)+Math.abs(dy)>4)moved=true
 if(moved){canvas.scrollLeft=drag[2]-dx;canvas.scrollTop=drag[3]-dy}
})
photo.onlostpointercapture=()=>{drag=null}
photo.onclick=e=>{if(!moved)size(zoom>1?1:2.5,false,{x:e.clientX,y:e.clientY})}
dialog.addEventListener('keydown',e=>{
 if(['+','=','-','0'].includes(e.key)){
  e.preventDefault()
  size(e.key==='0'?1:zoom+(e.key==='-'?-1:1))
 }
})
window.addEventListener('resize',()=>{if(dialog.open)requestAnimationFrame(()=>{if(dialog.open)size(zoom,false,null,true)})})
toggle('lens',i=>{
 list('.phonecase .plate').forEach((plate,k)=>{
  plate.hidden=k!==i
  if(k===i)animate(plate,[{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}])
 })
})
list('.plate').forEach(item=>item.querySelector('button').onclick=()=>{
  const src=item.querySelector('img');photo.src=src.src;photo.alt=src.alt
  $('.credit').innerHTML=item.querySelector('.caption').innerHTML
  const page=src.getAttribute('src').split('/').pop()
  const notes={
   'math29.png':'Both students ask for the answer. The ordinary chatbot starts solving. The tutor asks the student to name a transformation first.',
   'math10.png':'Standard chat went from 13.7 points ahead in practice to 5.4 points behind on the exam. The tutor’s exam estimate was −0.4.',
   'henkel.jpg':'The last two rows show the trade. Zooming preserved detail, but students could place only 45% of those objects in the right room.',
   'pew-summary.webp':'77% saw better research habits. 87% saw a generation easily distracted by digital technology.',
   'pew2.webp':'The survey reached Advanced Placement and National Writing Project teachers. That matters when you interpret the results.',
   'poll1.png':'Negative effect on society — social media 53%, artificial intelligence 43%.',
   'poll2.png':'Negative effect on the respondent’s own life — social media 30%, artificial intelligence 26%.',
   'ai-chart.webp':'53% expected AI to make people worse at thinking creatively.',
   'brain1.png':'Each little head is a comparison between writing conditions. The lines represent estimates of electrical connectivity.',
   'insta-post.webp':'An internal study used focus groups and diaries to examine comparisons of appearance on Instagram.',
   'senate.webp':'Instagram’s head describes the company’s responsibility for the safety of young users.'
  }
  if(notes[page]){
   const note=document.createElement('span');note.className='reading';note.textContent=notes[page];$('.credit').prepend(note)
  }
  opener=src.classList.contains('detail')?src.parentElement:src
  firstFocus=null
  ratio=(src.naturalWidth||Number(src.getAttribute('width')))/(src.naturalHeight||Number(src.getAttribute('height')))
  dialog.showModal();size(1,true);animate(dialog,[{opacity:0},{opacity:1}],260)
})
const exercise=$('#exercise'),initial=exercise.innerHTML
exercise.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.help)exercise.innerHTML='<p>'+(b.dataset.help==='answer'?'The guide costs $2.':'Remove the extra $10. What’s left pays for two copies of the cheaper item.')+'</p><button id="next">Try a new problem →</button>'
 else if(b.id==='next'){
  $('.exit h3').textContent='Now try it alone.'
  exercise.innerHTML='<p>Two prints cost $52 together. The framed one costs $28 more. How much is the unframed one?</p><div class="choices"><button>$24</button><button>$12</button><button>$14</button></div>'
 }else if(b.id==='restart'){
  $('.exit h3').textContent='A ticket and a guide';exercise.innerHTML=initial
 }else exercise.innerHTML='<p>'+(b.textContent==='$12'?'Exactly. ':'The unframed print is $12. ')+'Subtract the extra $28 and the remaining $24 pays for two equal prints. $12 and $40 add up to $52.</p><p>The numbers changed. The move you needed was the same. The Oregon study used three different puzzles. Here you got two versions of the same one.</p><button id="restart">Try the other route ↺</button>'
 exercise.querySelector('button').focus({preventScroll:true})
}
const rooms=list('article'),nav=list('.heads a'),reader=$('.reader')
const jump=$('#jump'),drawer=$('#drawer')
function setupIndex(){
 drawer.replaceChildren()
 for(const a of [...nav,$('.home')]){
  const link=a.cloneNode(true)
  link.removeAttribute('class')
  link.onclick=()=>setIndex(false)
  drawer.append(link)
 }
}
function setIndex(open){
 jump.setAttribute('aria-expanded',String(open))
 drawer.hidden=!open
 if(open){
  setupIndex()
  animate(drawer,[{opacity:.45,transform:'translateY(-10px)'},{opacity:1,transform:'none'}],250)
 }
}
jump.onclick=()=>setIndex(drawer.hidden)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!drawer.hidden){setIndex(false);jump.focus({preventScroll:true})}
})
document.addEventListener('click',e=>{if(!drawer.hidden&&!drawer.contains(e.target)&&!jump.contains(e.target))setIndex(false)})
reader.addEventListener('focusout',e=>{if(!reader.contains(e.relatedTarget)&&!drawer.hidden)setIndex(false)})
const exhibits=list('.showpiece,.museum,.quote,.data,.poll,.press,.exit')
const line=$('.line'),segments=list('.line i')
let active=-2, pending=false
function read(){
 pending=false
 const h=innerHeight
 const starts=rooms.map(r=>r.getBoundingClientRect().top+scrollY)
 const endY=document.documentElement.scrollHeight-h
 const bottom=Math.max(starts[0]+1,endY)
 starts[starts.length-1]=Math.min(starts.at(-1),bottom-1)
 const y=Math.min(bottom,Math.max(starts[0],scrollY))
 const i=scrollY<starts[0]-86?-1:starts.reduce((a,v,j)=>v<=y+Math.max(86,Math.round(.12*h))?j:a,0)
 const progress=(y-starts[0])/(bottom-starts[0])
 const views=exhibits.map(el=>{
  if(!el.offsetHeight)return 0
  const rect=el.getBoundingClientRect()
  // Fraction of the entrance travelled, independent of the element's own scale.
  const top=rect.top+(rect.height-el.offsetHeight)/2
  return Math.max(0,Math.min(1,(h-top)/Math.min(h*.53,el.offsetHeight*.85)))
 })
 if(i!==active){
  if(i<0)setIndex(false)
  active=i
  nav.forEach((a,j)=>{if(i===j)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
  reader.classList.toggle('active',i>=0)
  if(i>=0){
   const next=reader.querySelector('.readerNav a:last-child')
   next.href=rooms[i+1]?'#'+rooms[i+1].id:'#cover';next.textContent=rooms[i+1]?'Next →':'Top ↑'
   const label=reader.querySelector('span')
   label.textContent=rooms[i].querySelector('.tag span').textContent
   animate(label,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],320)
  }
 }
 const pct=String(Math.round(100*progress))
 if(line.getAttribute('aria-valuenow')!==pct)line.setAttribute('aria-valuenow',pct)
 segments.forEach((bar,j)=>{
  const length=Math.max(1,(starts[j+1]??bottom)-starts[j])
  bar.style.flexGrow=String(length)
  bar.style.setProperty('--filled',Math.min(1,Math.max(0,(y-starts[j])/length)).toFixed(4))
 })
 exhibits.forEach((el,k)=>{
  const v=views[k]
  const scale=(.945+.055*v*v*(3-2*v)).toFixed(4)
  if(el.style.getPropertyValue('--growth')!==scale)el.style.setProperty('--growth',scale)
  if(v>.16&&!el.classList.contains('entered')){
   el.classList.add('entered')
   el.querySelectorAll('.rail i,.axis i,.track i').forEach((bar,n)=>{
    if(!reduced.matches)bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:850,delay:n*85,easing:ease,fill:'backwards'})
   })
  }
 })
}
function scheduleRead(){
 if(!pending){pending=true;requestAnimationFrame(read)}
}
addEventListener('scroll',scheduleRead,{passive:true})
addEventListener('resize',scheduleRead)
new ResizeObserver(scheduleRead).observe($('main'))
read()
list('.notes').forEach(d=>{
 const summary=d.querySelector('summary')
 let motion
 summary.onclick=e=>{
  if(reduced.matches)return
  e.preventDefault()
  const start=d.getBoundingClientRect().height
  const expand=!d.open||d.classList.contains('collapsing')
  motion?.cancel()
  d.classList.toggle('collapsing',!expand)
  d.open=true
  const height=expand?d.offsetHeight:summary.offsetHeight+1
  motion=animate(d,[{height:start+'px'},{height:height+'px'}],380)
  motion.onfinish=()=>{d.open=expand;d.classList.remove('collapsing')}
 }
})
new MutationObserver(()=>{
 animate(exercise,[{opacity:.2,transform:'translateY(8px)'},{opacity:1,transform:'none'}],350)
}).observe(exercise,{childList:true})

for(const image of list('main img')){
 const original=image.getAttribute('src')
 const wrap=image.parentElement
 let retried=false
 const loaded=()=>{
  image.classList.add('loaded')
  wrap.classList.remove('failed')
  wrap.querySelector('.retry')?.remove()
 }
 const failed=()=>{
  if(!retried){
   retried=true
   setTimeout(()=>{image.src=original+'?retry=1'},600)
   return
  }
  wrap.classList.add('failed')
  if(!wrap.querySelector('.retry')){
   const retry=document.createElement('span')
   retry.className='retry'
   retry.textContent='Image unavailable · Tap to retry'
   wrap.append(retry)
  }
 }
 wrap.addEventListener('click',e=>{
  if(!wrap.classList.contains('failed'))return
  e.preventDefault();e.stopImmediatePropagation()
  wrap.querySelector('.retry').textContent='Loading…'
  image.src=original+'?retry='+Date.now()
 },true)
 image.addEventListener('load',loaded)
 image.addEventListener('error',()=>{wrap.querySelector('.retry')?.remove();failed()})
 if(image.complete)image.naturalWidth?loaded():failed()
}
const findings=[["809627","2009-09-07","Social","claim","809627","dumber"],["7197753","2014-02-07","Social","question","7197753","stupid"],["10875191","2016-01-10","Social","claim","10875191","dumber"],["16130072","2018-01-12","Social","claim","16130072","dumber"],["16131090","2018-01-12","Social","question","16130072","dumber"],["31060917","2022-04-17","Social","claim","31060917","stupid"],["35409144","2023-04-02","AI","claim","35409144","dumber"],["35615753","2023-04-18","AI","claim","35615753","dumb"],["37113918","2023-08-13","AI","question","37113918","dumb"],["38768755","2023-12-26","Social","question","38768755","stupid"],["38832661","2024-01-01","Social","question","38768755","stupid"],["40678990","2024-06-14","AI","claim","40678990","dumb"],["40747673","2024-06-21","AI","question","40747673","dumber"],["43010372","2025-02-11","AI","question","43010372","dumb"],["43126777","2025-02-21","AI","question","43126777","dumber"],["43381215","2025-03-16","AI","claim","43381215","dumb"],["43577080","2025-04-04","AI","claim","43577080","stupid"],["43821242","2025-04-28","AI","question","43821242","dumber"],["43828388","2025-04-29","AI","claim","43828388","dumber"],["43850804","2025-04-30","AI","question","43850804","dumber"],["43990012","2025-05-14","AI","claim","43990012","dumber"],["44059086","2025-05-22","AI","question","43126777","dumber"],["44105013","2025-05-27","AI","claim","44105013","stupid"],["44248076","2025-06-11","AI","denial","44248076","dumber"],["44274525","2025-06-14","AI","claim","44274525","dumb"],["44323314","2025-06-19","AI","claim","44323314","dumber"],["44373853","2025-06-25","AI","question","44373853","stupid"],["44405350","2025-06-28","AI","question","44405350","dumber"],["44534249","2025-07-11","AI","denial","44534249","stupider"],["44570491","2025-07-15","AI","claim","44570491","dumber"],["44593381","2025-07-17","AI","question","44593381","stupid"],["44601784","2025-07-18","AI","question","44593381","stupid"],["44665651","2025-07-24","AI","claim","44665651","dumb"],["44701545","2025-07-27","AI","question","44701545","stupid"],["44821205","2025-08-07","AI","question","44593381","stupid"],["44858641","2025-08-10","AI","claim","44858641","stupid"],["44976815","2025-08-21","AI","claim","44976815","dumber"],["45265443","2025-09-16","AI","prevention","45265443","stupid"],["45270787","2025-09-17","AI","prevention","45265443","stupid"],["45286194","2025-09-18","AI","prevention","45265443","stupid"],["45422044","2025-09-30","AI","question","45422044","dumber"],["45567617","2025-10-13","AI","prevention","45265443","stupid"],["45679307","2025-10-23","AI","claim","45679307","dumb"],["45867558","2025-11-09","AI","question","45867558","dumber"],["45942793","2025-11-16","AI","claim","45867558","dumber"],["46338803","2025-12-20","AI","claim","46338803","stupid"]]
const comments={"809627":0,"7197753":0,"10875191":118,"16130072":0,"16131090":107,"31060917":2,"35409144":1,"35615753":2,"37113918":2,"38768755":8,"38832661":0,"40678990":77,"40747673":16,"43010372":0,"43126777":3,"43381215":212,"43577080":4,"43821242":0,"43828388":0,"43850804":3,"43990012":80,"44059086":0,"44105013":2,"44248076":0,"44274525":1,"44323314":3,"44373853":0,"44405350":0,"44534249":0,"44570491":4,"44593381":2,"44601784":3,"44665651":10,"44701545":1,"44821205":3,"44858641":157,"44976815":89,"45265443":0,"45270787":0,"45286194":0,"45422044":3,"45567617":0,"45679307":14,"45867558":0,"45942793":0,"46338803":92}
toggle('sample',i=>{
 $('#normalized').hidden=!!i
 $('#raw').hidden=!i
 $('#sampleYear').textContent=i?'2009–2025':'16 full years'
 animate(i?$('#raw'):$('#normalized'),[{opacity:.15,transform:'translateY(5px)'},{opacity:1,transform:'none'}],400)
})
const rule=$('#rule')
function count(){
 const mode=rule.selectedIndex
 const selected=findings.filter(([id,date,topic,stance,group,word])=>[true,stance==='claim',id===group,word.includes('dumber')][mode])
 const counts=['AI','Social','Instagram'].map(name=>selected.filter(r=>r[2]===name).length)
 $('#tally').innerHTML=counts.map((n,i)=>'<div><strong>'+n+'</strong>'+['AI','Social media','Instagram'][i]+'</div>').join('')
 const bars=$('.strip')
 bars.replaceChildren()
 
 for(let year=2009;year<=2025;year++){
  const col=document.createElement('div')
  const yearRows=selected.filter(d=>+d[1].slice(0,4)===year)
  yearRows.forEach(row=>{
   const dot=document.createElement('i')
   dot.className=row[2]
   col.append(dot)
  })
  if(yearRows.length){
   const num=document.createElement('b')
   num.textContent=yearRows.length
   col.append(num)
   
  }
  bars.append(col)
  animate(col,[{transform:'translateY(5px)',opacity:.15},{transform:'none',opacity:1}],470)
 }
 $('#variant').textContent=['One mark per submission, including questions, denials, advice and repeat links.','Only affirmative claims. Questions, denials and prevention advice drop out.','Only the first appearance of each exact URL. Text posts still count individually.','The same rules, narrowed to “dumber.” Questions, denials, advice and reposts count.'][mode]
 const reg=$('#register')
 reg.replaceChildren()
 selected.slice().reverse().forEach(([id,date,topic,stance,group,word])=>{
  const a=document.createElement('a')
  a.href='https://news.ycombinator.com/item?id='+id
  a.innerHTML='<time>'+date+'</time> <span>'+(topic==='Social'?'Social media':topic)+' · '+word+'<br>'+comments[id]+' replies · '+stance+(id===group?'':' · repeat link')+'</span><b aria-hidden="true">↗</b>'
  reg.append(a)
 })
}
rule.onchange=count
count()
// Rows are chronological. Only matching phrases and URLs need to be embedded.
const archives={"Instagram":[[2153,[[450,"media/2015/nov/04/instagram-young-women-self-esteem-essena-oneill","","self-esteem","","2015-11-04"],[669,"society/2017/mar/05/friends-pictures-on-social-media-biggest-impact-body-image","","body image","","2017-03-05"],[693,"society/2017/may/19/popular-social-media-sites-harm-young-peoples-mental-health","","mental health","","2017-05-19"],[900,"commentisfree/2018/aug/29/the-guardian-view-on-self-harm-we-live-in-uniquely-pressurised-times-and-girls-are-suffering","","self-harm","","2018-08-29"],[971,"commentisfree/2019/jan/28/the-guardian-view-on-mental-health-online-protect-the-vulnerable","","mental health","","2019-01-28"],[979,"technology/2019/feb/07/instagram-bans-graphic-self-harm-images-after-molly-russells-death","","self-harm","","2019-02-07"],[982,"technology/2019/feb/08/instagram-heads-off-regulations-with-ban-on-self-harm-images","","self-harm","","2019-02-08"],[983,"technology/2019/feb/08/instagram-urged-to-crack-down-on-eating-disorder-images","","eating disorder","","2019-02-08"],[984,"society/2019/feb/12/hold-social-networks-responsible-for-child-self-harm-says-nspcc","","self-harm","","2019-02-12"],[986,"society/2019/feb/15/hospital-admissions-for-eating-disorders-surge-to-highest-in-eight-years","","eating disorders","","2019-02-15"],[1114,"technology/2019/sep/10/facebook-instagram-tighten-rules-self-harm-images","","self-harm","","2019-09-10"],[1141,"technology/2019/oct/28/instagram-extend-ban-images-self-harm-cartoons","","self-harm","","2019-10-28"],[1175,"society/2020/jan/08/social-medias-contribution-to-eating-disorders","","eating disorders","","2020-01-08"],[1178,"technology/2020/jan/10/has-instagram-changed-after-its-ban-on-self-harm-images","","self-harm","","2020-01-10"],[1411,"technology/2021/apr/15/instagram-apologises-for-promoting-weight-loss-content-to-users-with-eating-disorders","","eating disorders","","2021-04-15"],[1435,"commentisfree/2021/jun/14/peonies-envy-do-i-really-love-blowsy-flowers-or-has-instagram-destroyed-my-ability-to-think","ability to think","","","2021-06-14"],[1472,"lifeandstyle/2021/sep/15/tell-us-how-has-instagram-affected-young-peoples-body-image","","body image","","2021-09-15"],[1476,"technology/2021/sep/18/teenage-girls-body-image-and-instagrams-perfect-storm","","body image","","2021-09-18"],[1480,"technology/2021/sep/27/facebook-pauses-instagram-kids-teen-mental-health-concerns","","mental health","","2021-09-27"],[1483,"technology/2021/sep/29/facebook-hearing-latest-children-impact","","mental health","","2021-09-30"],[1499,"technology/2021/oct/12/instagram-eating-disorders-teen-girls-parents","","eating disorders","","2021-10-12"],[1628,"tv-and-radio/2022/aug/01/love-island-will-be-banned-in-50-years","brain-rotting","","","2022-08-01"],[1670,"technology/2022/oct/08/instagram-still-hosting-self-harm-images-after-molly-russell-inquest-verdict","","self-harm","","2022-10-08"],[1696,"us-news/2023/jan/08/seattle-public-schools-sue-social-media-platforms-youth-mental-health-crisis","","mental health","","2023-01-08"],[1809,"technology/2023/oct/24/instagram-lawsuit-meta-sued-teen-mental-health-us","","mental health","","2023-10-24"],[1879,"technology/2024/mar/16/instagram-meta-lotte-rubaek-adviser-quits-failure-to-remove-self-harm-content-","","self-harm","","2024-03-16"],[1958,"society/article/2024/sep/07/worrying-lack-of-moderation-how-eating-disorder-posts-proliferate-on-x","","eating disorder","","2024-09-07"],[1970,"australia-news/2024/oct/09/albaneses-knee-jerk-social-media-ban-not-enough-to-curb-growing-harm-from-eating-disorders-experts-say","","eating disorders","","2024-10-09"],[2000,"technology/2024/nov/30/instagram-actively-helping-to-spread-of-self-harm-among-teenagers-study-suggests","","self-harm","","2024-11-30"]]],[691,[[180,"media/2015/nov/04/instagram-young-women-self-esteem-essena-oneill","","self-esteem","","2015-11-04"],[382,"technology/2019/feb/07/instagram-bans-graphic-self-harm-images-after-molly-russells-death","","self-harm","","2019-02-07"],[384,"technology/2019/feb/08/instagram-heads-off-regulations-with-ban-on-self-harm-images","","self-harm","","2019-02-08"],[385,"technology/2019/feb/08/instagram-urged-to-crack-down-on-eating-disorder-images","","eating disorder","","2019-02-08"],[435,"technology/2019/sep/10/facebook-instagram-tighten-rules-self-harm-images","","self-harm","","2019-09-10"],[444,"technology/2019/oct/28/instagram-extend-ban-images-self-harm-cartoons","","self-harm","","2019-10-28"],[459,"technology/2020/jan/10/has-instagram-changed-after-its-ban-on-self-harm-images","","self-harm","","2020-01-10"],[520,"technology/2021/apr/15/instagram-apologises-for-promoting-weight-loss-content-to-users-with-eating-disorders","","eating disorders","","2021-04-15"],[525,"commentisfree/2021/jun/14/peonies-envy-do-i-really-love-blowsy-flowers-or-has-instagram-destroyed-my-ability-to-think","ability to think","","","2021-06-14"],[536,"lifeandstyle/2021/sep/15/tell-us-how-has-instagram-affected-young-peoples-body-image","","body image","","2021-09-15"],[539,"technology/2021/sep/18/teenage-girls-body-image-and-instagrams-perfect-storm","","body image","","2021-09-18"],[541,"technology/2021/sep/27/facebook-pauses-instagram-kids-teen-mental-health-concerns","","mental health","","2021-09-27"],[543,"technology/2021/sep/29/facebook-hearing-latest-children-impact","","mental health","","2021-09-30"],[548,"technology/2021/oct/12/instagram-eating-disorders-teen-girls-parents","","eating disorders","","2021-10-12"],[589,"technology/2022/oct/08/instagram-still-hosting-self-harm-images-after-molly-russell-inquest-verdict","","self-harm","","2022-10-08"],[617,"technology/2023/oct/24/instagram-lawsuit-meta-sued-teen-mental-health-us","","mental health","","2023-10-24"],[637,"technology/2024/mar/16/instagram-meta-lotte-rubaek-adviser-quits-failure-to-remove-self-harm-content-","","self-harm","","2024-03-16"],[661,"technology/2024/nov/30/instagram-actively-helping-to-spread-of-self-harm-among-teenagers-study-suggests","","self-harm","","2024-11-30"]]]],"Social media":[[10964,[[5,"technology/2010/jan/05/social-media-cory-doctorow","","","stupid","2010-01-05"],[1442,"local-government-network/2013/jul/03/councillors-warned-stupid-social-media","","","stupid","2013-07-03"],[1506,"society/2013/aug/06/cyberbullying-social-networks-self-harm","","self-harm","","2013-08-06"],[2111,"commentisfree/2014/may/20/children-mental-health-crisis-self-harm-young-web","","mental health","","2014-05-20"],[2122,"media/2014/may/23/bbc-news-stupid-social-media-tweet-jasmine-lawrence-ukip","","","stupid","2014-05-23"],[2179,"technology/2014/jun/18/chat-app-yo","","","stupid","2014-06-18"],[2422,"commentisfree/2014/sep/12/stupid-brand-tweets-social-media-news","","","stupid","2014-09-12"],[2571,"society/2014/nov/05/children-cyberbullying-self-harm-gaming-mps-concern","","mental health","","2014-11-05"],[2676,"society/christmas-charity-appeal-2014-blog/2014/dec/05/-sp-elefriends-the-social-network-for-the-mental-health-community","","mental health","","2014-12-05"],[2765,"commentisfree/2015/jan/13/internet-support-system-mental-health","","mental health","","2015-01-13"],[2844,"technology/2015/feb/05/timetotalk-is-social-media-helping-people-talk-about-mental-health","","mental health","","2015-02-05"],[3063,"lifeandstyle/2015/apr/27/nancy-dell-olio-nigella-lawson-google-sven-goran-eriksson-internet","","","stupid","2015-04-27"],[3187,"books/2015/jun/21/selfies-sex-body-image-teenage-girls-young-adult-fiction-louise-oneill-interview","","body image","","2015-06-20"],[3287,"commentisfree/2015/jul/29/give-kids-rights-over-their-digital-world-stupid-and-foolish-suzanne-moore","","","stupid","2015-07-29"],[3382,"society/2015/sep/11/teens-social-media-night-risk-harm-mental-health-research","","mental health","","2015-09-10"],[3401,"commentisfree/2015/sep/16/social-media-mental-health-teenagers-government-pshe-lessons","","mental health","","2015-09-16"],[3441,"education/2015/oct/04/depression-self-harm-eating-disorders-private-school-pupils-headteachers-poll","","self-harm","","2015-10-04"],[3510,"media/2015/nov/04/instagram-young-women-self-esteem-essena-oneill","","self-esteem","","2015-11-04"],[3675,"women-in-leadership/2016/jan/19/mental-health-affects-all-of-us-and-we-need-to-talk-about-it","","mental health","","2016-01-19"],[4115,"science/blog/2016/aug/31/can-social-media-help-maternal-mental-health","","mental health","","2016-08-31"],[4154,"lifeandstyle/2016/sep/18/bishop-gloucester-rachel-treweek-campaign-children-body-image","","body image","","2016-09-18"],[4453,"society/2017/mar/05/friends-pictures-on-social-media-biggest-impact-body-image","","body image","","2017-03-05"],[4582,"news/2017/may/21/facebook-users-livestream-self-harm-leaked-documents","","self-harm","","2017-05-21"],[4699,"society/2017/jul/12/gloucestershire-school-clamps-down-smartphones-activity-trackers-pupils","","body image","","2017-07-12"],[4803,"society/2017/sep/26/ban-mobile-phones-in-schools-to-protect-pupils-mental-health","","mental health","","2017-09-26"],[4821,"uk-news/2017/oct/05/poor-body-image-makes-girls-less-assertive-and-risks-health-study-finds","","body image","","2017-10-05"],[4959,"film/2017/dec/07/star-wars-daisy-ridley-social-media-mental-health","","mental health","","2017-12-07"],[4978,"technology/2017/dec/15/facebook-mental-health-psychology-social-media","","mental health","","2017-12-15"],[5017,"commentisfree/2018/jan/05/perfectionism-mental-health-millennial-social-media","","mental health","","2018-01-05"],[5338,"society/2018/jun/14/nhs-child-mental-health-costs-social-media-firms-must-share","","mental health","","2018-06-13"],[5365,"global/2018/jun/30/matt-haig-notes-on-a-nervous-planet-mental-health-q-and-a-interview-lisa-o-kelly","","mental health","","2018-06-30"],[5432,"society/2018/aug/06/hospital-admissions-for-teenage-girls-who-self-harm-nearly-double","","self-harm","","2018-08-05"],[5472,"commentisfree/2018/aug/29/the-guardian-view-on-self-harm-we-live-in-uniquely-pressurised-times-and-girls-are-suffering","","self-harm","","2018-08-29"],[5538,"careers/2018/oct/16/tackling-the-rise-in-self-harm-many-professionals-feel-ill-equipped","","self-harm","","2018-10-16"],[5594,"society/2018/nov/22/mental-health-disorders-on-rise-among-children-nhs-figures","","mental health","","2018-11-22"],[5647,"commentisfree/2019/jan/03/smartphone-mobile-children-tech-addiction","","","dumb","2019-01-03"],[5655,"society/2019/jan/07/learning-to-deal-with-mental-health-issues","","mental health","","2019-01-07"],[5690,"commentisfree/2019/jan/28/the-guardian-view-on-mental-health-online-protect-the-vulnerable","","mental health","","2019-01-28"],[5724,"technology/2019/feb/07/instagram-bans-graphic-self-harm-images-after-molly-russells-death","","self-harm","","2019-02-07"],[5729,"technology/2019/feb/08/instagram-heads-off-regulations-with-ban-on-self-harm-images","","self-harm","","2019-02-08"],[5730,"technology/2019/feb/08/instagram-urged-to-crack-down-on-eating-disorder-images","","eating disorder","","2019-02-08"],[5739,"society/2019/feb/12/hold-social-networks-responsible-for-child-self-harm-says-nspcc","","self-harm","","2019-02-12"],[5842,"media/2019/mar/29/dont-say-anything-stupid-social-media-minefield-for-journalists-at-nine-newspapers","","","stupid","2019-03-28"],[5847,"society/2019/mar/30/nhs-psychiatrists-young-patients-social-media-mental-health","","mental health","","2019-03-30"],[5896,"society/2019/apr/16/got-a-minute-global-attention-span-is-narrowing-study-reveals","attention span","","","2019-04-17"],[5950,"lifeandstyle/2019/may/13/body-image-survey-one-in-eight-uk-adults-suicidal-thoughts","","body image","","2019-05-12"],[6195,"lifeandstyle/2019/oct/03/before-the-internet-broke-my-attention-span-i-read-books-compulsively-now-it-takes-willpower","attention span","","","2019-10-02"],[6241,"technology/2019/oct/28/instagram-extend-ban-images-self-harm-cartoons","","self-harm","","2019-10-28"],[6355,"society/2020/jan/08/social-medias-contribution-to-eating-disorders","","eating disorders","","2020-01-08"],[6489,"society/2020/mar/31/young-peoples-mental-health-hit-by-coronavirus-uk-poll","","mental health","","2020-03-30"],[6554,"commentisfree/2020/may/16/tiktok-perfect-medium-splintered-attention-spans-coronavirus-lockdown","attention spans","","","2020-05-16"],[6908,"lifeandstyle/2020/dec/09/when-to-unfriend-i-just-got-so-sick-of-seeing-these-stupid-opinions-on-my-feeds","","","stupid","2020-12-08"],[6983,"technology/2021/jan/16/tiktok-photoshoot-of-car-on-uk-level-crossing-sheer-stupidity","","","stupidity","2021-01-16"],[7055,"fashion/2021/feb/13/as-much-as-i-love-depop-it-triggers-me-is-body-image-a-fashion-disruptors-final-frontier","","body image","","2021-02-12"],[7189,"technology/2021/apr/15/instagram-apologises-for-promoting-weight-loss-content-to-users-with-eating-disorders","","eating disorders","","2021-04-15"],[7278,"commentisfree/2021/jun/14/peonies-envy-do-i-really-love-blowsy-flowers-or-has-instagram-destroyed-my-ability-to-think","ability to think","","","2021-06-14"],[7363,"lifeandstyle/2021/jul/29/mental-health-memes-can-they-offer-more-than-comic-relief","","mental health","","2021-07-29"],[7470,"society/2021/sep/30/it-took-about-a-year-to-get-help-generation-z-on-mental-health-decline","","mental health","","2021-09-30"],[7471,"technology/2021/sep/29/facebook-hearing-latest-children-impact","","mental health","","2021-09-30"],[7503,"technology/2021/oct/12/instagram-eating-disorders-teen-girls-parents","","eating disorders","","2021-10-12"],[7685,"society/2022/jan/06/youth-mental-health-australia-needs-to-look-beyond-ills-of-social-media-to-fix-crisis-childrens-commissioner-says","","mental health","","2022-01-05"],[7859,"science/2022/mar/28/social-media-may-affect-girls-mental-health-earlier-than-boys-study-finds","","mental health","","2022-03-28"],[8083,"tv-and-radio/2022/aug/01/love-island-will-be-banned-in-50-years","brain-rotting","","","2022-08-01"],[8192,"society/2022/sep/30/safeguarding-teenagers-online-is-about-more-than-removing-self-harm-material","","self-harm","","2022-09-30"],[8214,"technology/2022/oct/08/instagram-still-hosting-self-harm-images-after-molly-russell-inquest-verdict","","self-harm","","2022-10-08"],[8229,"technology/2022/oct/14/online-safety-bill-must-protect-adults-self-harm-content-charities-samaritans","","self-harm","","2022-10-14"],[8270,"technology/2022/oct/30/tiktok-mental-health-social-media","","mental health","","2022-10-30"],[8345,"technology/2022/nov/26/abhorrent-trolls-who-encourage-self-harm-online-face-criminal-prosecution-says-minister","","self-harm","","2022-11-26"],[8445,"us-news/2023/jan/08/seattle-public-schools-sue-social-media-platforms-youth-mental-health-crisis","","mental health","","2023-01-08"],[8569,"technology/2023/mar/03/tiktok-too-slow-tackle-self-harm-eating-disorder-content","","self-harm | eating disorder","","2023-03-03"],[8617,"society/2023/mar/21/unregulated-eating-disorder-coaches-putting-people-at-risk-say-experts","","eating disorder","","2023-03-21"],[8622,"technology/2023/mar/23/tiktok-shou-zi-chew-congress","","mental health","","2023-03-23"],[8693,"media/2023/apr/28/social-media-mental-health-gen-z","","mental health","","2023-04-28"],[8735,"society/2023/jun/03/uk-mental-health-charities-handed-sensitive-data-to-facebook-for-targeted-ads","","mental health","","2023-06-03"],[8743,"education/2023/jun/07/children-attention-span-shorter-covid-crisis-teachers-england-primary","attention span","","","2023-06-07"],[8937,"science/audio/2023/sep/12/smartphones-and-teen-mental-health-what-does-the-evidence-tell-us-podcast","","mental health","","2023-09-12"],[9005,"technology/2023/oct/24/instagram-lawsuit-meta-sued-teen-mental-health-us","","mental health","","2023-10-24"],[9010,"commentisfree/2023/oct/31/distressing-images-and-videos-can-take-a-toll-on-our-mental-health-how-can-we-stay-informed-without-being-traumatised","","mental health","","2023-10-30"],[9052,"society/2023/nov/28/successive-australian-generations-suffering-worse-mental-health-than-the-one-before-study-shows","","mental health","","2023-11-27"],[9192,"commentisfree/2024/feb/16/rochdale-azhar-ali-israel-conspiracy-theories-labour","","","dumb","2024-02-16"],[9247,"technology/2024/mar/16/instagram-meta-lotte-rubaek-adviser-quits-failure-to-remove-self-harm-content-","","self-harm","","2024-03-16"],[9444,"books/article/2024/may/20/the-big-idea-the-simple-trick-that-can-sabotage-your-critical-thinking","critical thinking","","","2024-05-20"],[9452,"commentisfree/picture/2024/may/22/its-moral-panic-time-thank-goodness-for-news-corp-who-continue-to-champion-the-mental-health-of-kiddies","","mental health","","2024-05-22"],[9504,"commentisfree/article/2024/jun/14/young-men-eating-disorders-male-body-dysmorphia","","eating disorders","","2024-06-14"],[9517,"australia-news/article/2024/jun/17/betterhelp-online-therapy-potential-investigation-australian-privacy-laws","","mental health","","2024-06-18"],[9520,"commentisfree/article/2024/jun/18/the-guardian-view-on-the-us-and-vaccine-disinformation-a-stupid-shocking-and-deadly-game","","","stupid","2024-06-18"],[9634,"australia-news/article/2024/aug/08/tiktok-content-women-body-image-study","","body image","","2024-08-07"],[9735,"society/article/2024/sep/07/worrying-lack-of-moderation-how-eating-disorder-posts-proliferate-on-x","","eating disorder","","2024-09-07"],[9816,"stage/2024/oct/07/dear-evan-hansen-australian-production-of-broadway-hit-puts-mental-health-centre-stage","","mental health","","2024-10-06"],[9822,"technology/2024/oct/08/us-states-tiktok-lawsuit-mental-health","","mental health","","2024-10-08"],[9823,"australia-news/2024/oct/09/albaneses-knee-jerk-social-media-ban-not-enough-to-curb-growing-harm-from-eating-disorders-experts-say","","eating disorders","","2024-10-09"],[9957,"media/video/2024/nov/25/social-media-inquiry-experts-explain-how-the-social-media-ban-could-affect-mental-health-video","","mental health","","2024-11-25"],[9962,"technology/2024/nov/26/tiktok-to-block-teenagers-from-beauty-filters-over-mental-health-concerns","","mental health","","2024-11-26"],[9984,"technology/2024/nov/30/instagram-actively-helping-to-spread-of-self-harm-among-teenagers-study-suggests","","self-harm","","2024-11-30"],[9991,"media/2024/dec/02/brain-rot-oxford-word-of-the-year-2024","brain rot","","","2024-12-02"],[9992,"media/2024/dec/02/do-you-have-brain-rot-from-endless-social-media-try-our-quiz","brain rot","","","2024-12-02"],[10008,"commentisfree/2024/dec/09/brain-rot-word-of-the-year-reality-internet-cognitive-function","rotting our brains","","","2024-12-09"],[10041,"australia-news/2024/dec/23/brain-rot-2024-the-best-and-funniest-viral-moments-of-the-year","brain rot","","","2024-12-22"],[10061,"commentisfree/2025/jan/01/bird-flu-public-health-issues-2025-pandemic-social-media-alcohol","brain rot","","","2025-01-01"],[10064,"commentisfree/2025/jan/03/psychiatrist-children-smartphones-mental-health-harm","","mental health","","2025-01-03"],[10100,"science/audio/2025/jan/09/where-did-our-attention-spans-go-and-can-we-get-them-back-podcast","attention spans","","","2025-01-09"],[10254,"society/2025/mar/03/youth-mental-health-crisis-happiness-un-uk-us-australia","","mental health","","2025-03-03"],[10424,"global/2025/may/02/orthorexia-eating-disorders-rfk-jr","","eating disorder","","2025-05-02"],[10482,"society/2025/may/31/more-than-half-of-top-100-mental-health-tiktoks-contain-misinformation-study-finds","","mental health","","2025-05-31"],[10483,"technology/2025/may/31/what-is-the-most-common-mental-health-misinformation-on-tiktok","","mental health","","2025-05-31"],[10533,"media/2025/jun/26/excessive-social-media-found-to-harm-teenagers-mental-health-but-experts-say-moderation-may-be-key","","mental health","","2025-06-25"],[10535,"society/2025/jun/25/from-chimpanzini-bananini-to-ballerina-cappuccina-how-gen-alpha-went-wild-for-italian-brain-rot-animals","brain rot","","","2025-06-25"],[10561,"technology/2025/jul/10/children-limiting-own-smartphone-use-manage-mental-health-survey","","mental health","","2025-07-10"],[10602,"science/audio/2025/jul/29/summer-picks-where-did-our-attention-spans-go-and-can-we-get-them-back-podcast","attention spans","","","2025-07-29"],[10738,"artanddesign/2025/sep/30/danielle-brathwaite-shirley-the-delusion-review-serpentine-north","","","stupid","2025-09-30"],[10822,"world/ng-interactive/2025/nov/13/black-youth-filters-mental-health","","mental health","","2025-11-13"]]],[1531,[[1,"technology/2010/jan/05/social-media-cory-doctorow","","","stupid","2010-01-05"],[161,"local-government-network/2013/jul/03/councillors-warned-stupid-social-media","","","stupid","2013-07-03"],[229,"media/2014/may/23/bbc-news-stupid-social-media-tweet-jasmine-lawrence-ukip","","","stupid","2014-05-23"],[326,"technology/2015/feb/05/timetotalk-is-social-media-helping-people-talk-about-mental-health","","mental health","","2015-02-05"],[396,"society/2015/sep/11/teens-social-media-night-risk-harm-mental-health-research","","mental health","","2015-09-10"],[400,"commentisfree/2015/sep/16/social-media-mental-health-teenagers-government-pshe-lessons","","mental health","","2015-09-16"],[493,"science/blog/2016/aug/31/can-social-media-help-maternal-mental-health","","mental health","","2016-08-31"],[547,"society/2017/mar/05/friends-pictures-on-social-media-biggest-impact-body-image","","body image","","2017-03-05"],[624,"film/2017/dec/07/star-wars-daisy-ridley-social-media-mental-health","","mental health","","2017-12-07"],[684,"society/2018/jun/14/nhs-child-mental-health-costs-social-media-firms-must-share","","mental health","","2018-06-13"],[770,"media/2019/mar/29/dont-say-anything-stupid-social-media-minefield-for-journalists-at-nine-newspapers","","","stupid","2019-03-28"],[772,"society/2019/mar/30/nhs-psychiatrists-young-patients-social-media-mental-health","","mental health","","2019-03-30"],[834,"society/2020/jan/08/social-medias-contribution-to-eating-disorders","","eating disorders","","2020-01-08"],[1016,"society/2022/jan/06/youth-mental-health-australia-needs-to-look-beyond-ills-of-social-media-to-fix-crisis-childrens-commissioner-says","","mental health","","2022-01-05"],[1045,"science/2022/mar/28/social-media-may-affect-girls-mental-health-earlier-than-boys-study-finds","","mental health","","2022-03-28"],[1104,"us-news/2023/jan/08/seattle-public-schools-sue-social-media-platforms-youth-mental-health-crisis","","mental health","","2023-01-08"],[1130,"media/2023/apr/28/social-media-mental-health-gen-z","","mental health","","2023-04-28"],[1158,"science/audio/2023/sep/12/smartphones-and-teen-mental-health-what-does-the-evidence-tell-us-podcast","","mental health","","2023-09-12"],[1312,"australia-news/2024/oct/09/albaneses-knee-jerk-social-media-ban-not-enough-to-curb-growing-harm-from-eating-disorders-experts-say","","eating disorders","","2024-10-09"],[1346,"media/video/2024/nov/25/social-media-inquiry-experts-explain-how-the-social-media-ban-could-affect-mental-health-video","","mental health","","2024-11-25"],[1360,"media/2024/dec/02/brain-rot-oxford-word-of-the-year-2024","brain rot","","","2024-12-02"],[1361,"media/2024/dec/02/do-you-have-brain-rot-from-endless-social-media-try-our-quiz","brain rot","","","2024-12-02"],[1423,"media/2025/jun/26/excessive-social-media-found-to-harm-teenagers-mental-health-but-experts-say-moderation-may-be-key","","mental health","","2025-06-25"],[1478,"world/ng-interactive/2025/nov/13/black-youth-filters-mental-health","","mental health","","2025-11-13"]]]],"AI":[[4295,[[543,"small-business-network/2017/jun/22/alphabets-eric-schmidt-google-artificial-intelligence-viva-technology-mckinsey","critical thinking","","","2017-06-22"],[721,"commentisfree/2018/apr/16/depressed-robots-mental-health-artificial-intelligence-human-brain","","mental health","","2018-04-16"],[732,"society/2018/apr/25/meet-tess-the-mental-health-chatbot-that-thinks-like-a-therapist","","mental health","","2018-04-25"],[772,"technology/2018/jun/11/killer-robots-will-only-exist-if-we-are-stupid-enough-to-let-them","","","stupid","2018-06-11"],[799,"society/2018/jul/11/dont-dismiss-tech-solutions-to-mental-health-problems","","mental health","","2018-07-11"],[1146,"commentisfree/2021/jan/20/the-matrix-made-me-think-about-how-stupid-ai-is-making-us","stupider","","stupider","2021-01-20"],[1243,"technology/2021/nov/11/algorithmic-monitoring-mental-health-uk-employees","","mental health","","2021-11-11"],[1494,"technology/2023/mar/16/the-stupidity-of-ai-artificial-intelligence-dall-e-chatgpt","","","stupidity","2023-03-16"],[1541,"technology/audio/2023/apr/07/the-stupidity-of-ai-podcast","","","stupidity","2023-04-07"],[1692,"technology/2023/may/31/eating-disorder-hotline-union-ai-chatbot-harm","","eating disorder","","2023-05-31"],[1712,"politics/2023/jun/07/rish-demonstrates-incapabilities-artificial-stupidity-us-jolly","","","stupidity","2023-06-07"],[1743,"books/2023/jun/19/the-big-idea-will-ai-make-us-stupid","make us stupid","","stupid","2023-06-19"],[1996,"artanddesign/2023/oct/02/ai-vincent-van-gogh-talks-of-mental-health-struggles-in-paris-exhibition","","mental health","","2023-10-02"],[2292,"business/2024/feb/05/is-ai-really-the-biggest-threat-when-our-world-is-guided-more-by-human-stupidity","","","stupidity","2024-02-05"],[3273,"technology/2025/mar/02/students-use-of-ai-spells-death-knell-for-critical-thinking","critical thinking","","","2025-03-02"],[3585,"society/2025/jun/25/from-chimpanzini-bananini-to-ballerina-cappuccina-how-gen-alpha-went-wild-for-italian-brain-rot-animals","brain rot","","","2025-06-25"],[3628,"commentisfree/2025/jul/07/worst-thing-about-ai-stupid-samsung-ad-where-guy-adds-too-much-sugar-pasta-sauce","","","stupid","2025-07-07"],[3719,"australia-news/2025/aug/03/ai-chatbot-as-therapy-alternative-mental-health-crises-ntwnfb","","mental health","","2025-08-02"],[3816,"society/2025/aug/30/therapists-warn-ai-chatbots-mental-health-support","","mental health","","2025-08-30"],[3842,"technology/2025/sep/08/chatbots-mental-health-warning-super-intelligent-ai-nate-soares","","mental health","","2025-09-08"],[3989,"commentisfree/2025/oct/18/critical-thinking-is-one-of-the-most-important-aspects-of-being-human-according-to-stoicism-so-why-are-we-handing-it-over-to-a-machine","critical thinking","","","2025-10-17"],[4000,"technology/2025/oct/18/are-we-living-in-a-golden-age-of-stupidity-technology","","","stupidity","2025-10-18"],[4179,"science/audio/2025/dec/02/is-ai-making-us-stupid-podcast","making us stupid","","stupid","2025-12-02"],[4211,"technology/2025/dec/09/teenagers-ai-chatbots-mental-health-support","","mental health","","2025-12-09"],[4234,"society/2025/dec/15/children-need-mental-health-care-provided-by-humans-not-chatbots","","mental health","","2025-12-15"]]],[2232,[[419,"technology/2023/mar/16/the-stupidity-of-ai-artificial-intelligence-dall-e-chatgpt","","","stupidity","2023-03-16"],[443,"technology/audio/2023/apr/07/the-stupidity-of-ai-podcast","","","stupidity","2023-04-07"],[562,"technology/2023/may/31/eating-disorder-hotline-union-ai-chatbot-harm","","eating disorder","","2023-05-31"],[599,"books/2023/jun/19/the-big-idea-will-ai-make-us-stupid","make us stupid","","stupid","2023-06-19"],[775,"artanddesign/2023/oct/02/ai-vincent-van-gogh-talks-of-mental-health-struggles-in-paris-exhibition","","mental health","","2023-10-02"],[967,"business/2024/feb/05/is-ai-really-the-biggest-threat-when-our-world-is-guided-more-by-human-stupidity","","","stupidity","2024-02-05"],[1592,"technology/2025/mar/02/students-use-of-ai-spells-death-knell-for-critical-thinking","critical thinking","","","2025-03-02"],[1817,"commentisfree/2025/jul/07/worst-thing-about-ai-stupid-samsung-ad-where-guy-adds-too-much-sugar-pasta-sauce","","","stupid","2025-07-07"],[1872,"australia-news/2025/aug/03/ai-chatbot-as-therapy-alternative-mental-health-crises-ntwnfb","","mental health","","2025-08-02"],[1932,"society/2025/aug/30/therapists-warn-ai-chatbots-mental-health-support","","mental health","","2025-08-30"],[1946,"technology/2025/sep/08/chatbots-mental-health-warning-super-intelligent-ai-nate-soares","","mental health","","2025-09-08"],[2161,"science/audio/2025/dec/02/is-ai-making-us-stupid-podcast","making us stupid","","stupid","2025-12-02"],[2181,"technology/2025/dec/09/teenagers-ai-chatbots-mental-health-support","","mental health","","2025-12-09"]]]]}
let family=0
function drawPaper(){
 const topic=$('#gtopic').value
 const narrow=$('#named').checked
 const [total,items]=archives[topic][narrow?1:0]
 const matches=items.filter(row=>row[2+family])
 const fmt=n=>n.toLocaleString('en-US')
 const phrases=['the thinking list','the health and body image list','variants of “dumb” or “stupid”']
 $('#ghits').textContent=fmt(matches.length)
 $('#gtotal').textContent=fmt(total)
 $('#gsummary').textContent='Each square is a headline, oldest first. '+matches.length+' matched '+phrases[family]+' in '+fmt(total)+' '+topic+' headlines'+(narrow?' naming the topic':'')+'.'
 const canvas=$('.matrix canvas'),cx=canvas.getContext('2d')
 const cols=Math.ceil(Math.sqrt(total*560/245)),rows=Math.ceil(total/cols)
 const dx=560/cols,dy=245/rows
 const scale=2
 canvas.width=560*scale; canvas.height=245*scale;cx.scale(scale,scale)
 function mark(i,hit){
  const x=dx*(i%cols),y=dy*Math.floor(i/cols), pad=hit?-1:Math.max(.65,dx*.13)
  cx.fillStyle=hit?'#731433':'#c99aab'
  cx.fillRect(x+pad,y+pad,dx-pad*2,dy-pad*2)
 }
 for(let i=0;i<total;i++)mark(i,false)
 matches.forEach(row=>mark(row[0],true))
 animate(canvas,[{opacity:.35},{opacity:1}],450)
 const links=$('#glist')
 links.replaceChildren()
 $('#ghitlist').textContent=matches.length?'Open '+(matches.length===1?'the matching headline':fmt(matches.length)+' matching headlines'):'Why no matches?'
 if(!matches.length)links.textContent='None of these titles used the selected words. A writer could make the argument in other words.'
 for(const row of matches.slice().reverse()){
  const link=document.createElement('a')
  link.href='https://www.theguardian.com/'+row[1]
  const date=document.createElement('time')
  date.textContent=row[5]
  const term=document.createElement('span')
  term.textContent=row[2+family]+' ↗'
  link.append(date,term)
  links.append(link)
 }
}
toggle('gridlist',i=>{family=i;drawPaper()})
$('#gtopic').onchange=$('#named').onchange=drawPaper
drawPaper()

const denominators={"Social media":[10964,2072,2542],"AI":[4295,346,2907],"Instagram":[2153,522,460]}
// Each numerator is filtered from the same dated cards behind the pink matrix.
let period=2
const periods=[[2010,2025],[2020,2022],[2023,2025]]
const barNames=['Social media','AI','Instagram']
const bars=$('#bars')
for(const name of barNames){
 const row=document.createElement('div')
 row.innerHTML='<div><b>'+name+'</b><span></span><strong></strong></div><div class="ruler"><i></i></div>'
 bars.append(row)
}
function rateChart(){
 const omit=$('#omit').checked
 const links=$('#rateList')
 links.replaceChildren()
 barNames.forEach((topic,i)=>{
  const n=denominators[topic][period]
  const [start,end]=periods[period]
  const hits=archives[topic][0][1].filter(row=>{
   const year=Number(row[5].slice(0,4))
   return row[2]&&year>=start&&year<=end&&!(omit&&/brain.?rot|rotting our brains/i.test(row[2]))
  })
  const rate=1000*hits.length/n
  const bar=bars.children[i]
  bar.querySelector('strong').textContent=rate?rate.toFixed(2):'0'
  bar.querySelector('span').textContent=hits.length+' of '+n.toLocaleString('en-US')
  bar.querySelector('i').style.width=(rate/4*100)+'%'
  for(const row of hits.slice().reverse()){
   const link=document.createElement('a')
   link.href='https://www.theguardian.com/'+row[1]
   link.textContent=row[5].slice(0,4)+' · '+topic+' · '+row[2]+' ↗'
   links.append(link)
  }
 })
 $('#rateNote').textContent=[
  ['Across all sixteen years, the AI and social media rates are close.','Without those phrases, the one remaining Instagram hit is the peony column.'],
  ['Only one AI title matched. It carries the whole rate.','The Love Island headline drops out of two sections at once.'],
  ['Six of the ten social media hits and one of the five AI hits use a form of “brain rot.”','Four hits apiece. The social media section has fewer titles, so its rate is still a little higher.']
 ][period][Number(omit)]
}
toggle('period',i=>{period=i;rateChart()})
$('#omit').onchange=rateChart
rateChart()

// The visitor can return to the room without sending or retaining any answers.
function recall(choice){
 const reveal=$('#reveal')
 const src=$('#focus img')
 const frame=document.createElement('div')
 frame.className='proof'
 const copy=src.cloneNode()
 copy.alt='The black frame is just to the right of the nearest statue.'
 frame.append(copy)
 const note=document.createElement('p')
 note.textContent=(choice==='Black'?'You remembered. The frame was black. ':'It was black. ')+(examined?'You used the close-up on the way in.':'It’s just behind the shoulder of the first statue.')
 reveal.replaceChildren(note,frame)
 const back=document.createElement('a')
 back.href='#focus';back.textContent='Return to the room ↑'
 reveal.append(back)
 $('#pass').hidden=true
 list('#colors button').forEach(b=>{b.disabled=true;b.setAttribute('aria-pressed',String(b.textContent===choice))})
 reveal.tabIndex=-1
 reveal.focus({preventScroll:true})
 animate(frame,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],520)
}
list('#colors button,#pass').forEach(button=>button.onclick=()=>recall(button.textContent))
