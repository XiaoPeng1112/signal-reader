// All issue dates are Beijing calendar labels. ISO calendar arithmetic avoids local-DST shifts.
function issueRange(){
 const plus=(stamp,n)=>new Date(Date.parse(stamp)+n*864e5).toISOString().slice(0,10);
 const diff=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
 const mini=d=>d.slice(5).replace('-','/');
 const rangeName=(a,b)=>a===b?a.replaceAll('-','/'):a.slice(0,4)===b.slice(0,4)?mini(a)+' – '+mini(b):a.replaceAll('-','/')+' – '+b.replaceAll('-','/');
 let latest=issues[0].published.slice(0,10),first=issues.at(-1).published.slice(0,10);
 const dock=document.querySelector('.timeline'),chart=$('track');
 const calendar=$('dateWindow'),grid=$('calendarDays'),hint=$('rangeHint');
 let mode=0,start=first,end=latest,month=latest.slice(0,7),a=latest,b=latest,waiting=false;
 let counts=new Map(),bins=[],drag=null,lastKey='',lastDay='';
 const clampDay=d=>d<first?first:d>latest?latest:d;
 const time=i=>editions[i].published.slice(0,10);
 const inRange=i=>time(i)>=start&&time(i)<=end;
 function apply(s,e,m=-1){
  s=clampDay(s);e=clampDay(e);
  if(s>e)[s,e]=[e,s];
  start=s;end=e;mode=m;place=null;storyId=eligible()[0]??-1;
  if(calendar.open)calendar.close();
  world.home();paint(true)
 }
 function preset(n){apply(n?plus(latest,1-n):first,latest,n)}
 function bound(i){return Math.max(0,Math.min(bins.length-1,i))}
 function barAt(e){
  const r=chart.getBoundingClientRect();
  if(!r.width||!bins.length)return -1;
  if(drag&&Math.abs(e.clientX-drag.x)<drag.tolerance)return drag.bin;
  return bound(Math.floor((e.clientX-r.left)/r.width*bins.length))
 }
 function selectHint(i,j=i){
  if(!bins[i]||!bins[j])return;
  if(i>j)[i,j]=[j,i];
  const n=bins.slice(i,j+1).reduce((a,b)=>a+b.n,0);
  hint.textContent=rangeName(bins[i].a,bins[j].b)+' · '+(n?n+' 条':'暂无收录');
  hint.style.left=Math.max(85,Math.min(chart.clientWidth-85,(i+j+1)/2/bins.length*chart.clientWidth))+'px';
  hint.hidden=false;
  chart.querySelectorAll('button').forEach((el,k)=>el.classList.toggle('preview',k>=i&&k<=j));
 }
 function clearHint(){
  hint.hidden=true;
  for(const el of chart.querySelectorAll('.preview'))el.classList.remove('preview');
 }
 function cancelDrag(){
  const prev=drag;drag=null;
  if(prev&&chart.hasPointerCapture(prev.id))chart.releasePointerCapture(prev.id);
  clearHint()
 }
 function choose(i,j){
  if(!bins[i]||!bins[j]){clearHint();return}
  const from=bins[Math.min(i,j)].a,to=bins[Math.max(i,j)].b;
  clearHint();
  if(start===from&&end===to&&mode===-1){preset(0);return}
  apply(from,to)
 }
 chart.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary||drag)return;
  const bin=barAt(e);if(bin<0)return;
  drag={id:e.pointerId,bin,x:e.clientX,tolerance:e.pointerType==='touch'?6:0};
  chart.setPointerCapture(drag.id);selectHint(bin)
 };
 chart.onpointermove=e=>{if(drag?e.pointerId!==drag.id:e.pointerType==='touch')return;const j=barAt(e);selectHint(drag?.bin??j,j)};
 chart.onpointerleave=()=>{if(drag==null)clearHint()};
 chart.onpointerup=e=>{if(drag?.id!==e.pointerId)return;const i=drag.bin,j=barAt(e);drag=null;choose(i,j)};
 chart.onpointercancel=chart.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancelDrag()};
 chart.onclick=e=>{if(e.detail===0){const x=e.target.closest('button[data-bin]');if(x)choose(+x.dataset.bin,+x.dataset.bin)}};
 chart.onkeydown=e=>{
  if(!bins[e.target.dataset.bin]||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();
  const i=bound(e.key==='Home'?0:e.key==='End'?bins.length-1:Number(e.target.dataset.bin)+(e.key==='ArrowLeft'?-1:1));
  chart.querySelectorAll('button').forEach((el,j)=>{el.tabIndex=i===j?0:-1});
  chart.querySelector('[data-bin="'+i+'"]')?.focus({preventScroll:true});
 };
 chart.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))selectHint(+e.target.dataset.bin)});
 chart.addEventListener('focusout',()=>{if(!drag)clearHint()});
 function draw(){
  counts=new Map();lastDay='';
  for(const i of groups[ch])if(!unreadOnly||!isRead(i)){
   const d=time(i);counts.set(d,(counts.get(d)||0)+1);
   if(d>lastDay)lastDay=d
  }
  $('calLatest').disabled=!lastDay;
  $('calLatest').title=lastDay?'定位到 '+lastDay:'当前筛选下没有简报';
  const label=rangeName(start,end);
  $('period').textContent=label;
  $('chooseDates').setAttribute('aria-label','选择日期范围，当前 '+label);
  $('chooseDates').setAttribute('aria-pressed',mode===-1);
  dock.querySelectorAll('[data-span]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.span===mode));
  const width=chart.clientWidth||850;
  const wide=diff(start,end)+1;
  // Pad both sides of a short selection without losing its end or crossing the archive edges.
  const total=mode===-1?Math.min(diff(first,latest)+1,Math.max(7,wide)):wide;
  const offset=Math.min(diff(first,latest)+1-total,Math.max(0,diff(first,start)-Math.floor((total-wide)/2)));
  const base=plus(first,offset);
  const by=Math.max(1,Math.ceil(total/Math.max(7,Math.floor(width/3.5))));
  const hash=[mode,base,by,total,start,end,Math.floor(width/72),...counts.entries()].join(';');
  if(hash===lastKey)return;
  lastKey=hash;
  const focusedDay=bins[chart.querySelector('button:focus')?.dataset.bin]?.a;
  cancelDrag();
  bins=[];
  for(let i=0;i<total;i+=by){
   const a=plus(base,i),b=plus(base,Math.min(total-1,i+by-1));
   let n=0;for(let k=i;k<Math.min(total,i+by);k++)n+=counts.get(plus(base,k))||0;
   bins.push({a,b,n})
  }
  const peak=Math.max(...bins.map(x=>x.n),1),size=bins.length;
  const tabDay=focusedDay&&focusedDay>=base&&focusedDay<=bins.at(-1).b?focusedDay:end;
  const tabIndex=bins.findIndex(x=>x.a<=tabDay&&tabDay<=x.b);
  const marks=Math.min(size,Math.max(2,Math.min(9,Math.floor(width/72))));
  const ticks=new Set(Array.from({length:marks},(_,i)=>Math.round((size-1)*i/Math.max(1,marks-1))));
  chart.classList.toggle('sparse',size<13);chart.classList.toggle('dense',size>36);
  chart.innerHTML=bins.map(({a,b,n},i)=>{
   const focused=a<=end&&b>=start,on=mode===-1&&focused;
   const height=n?Math.max(5,Math.round(24*Math.sqrt(n/peak))):2;
   return `<button aria-label="${rangeName(a,b)}，${n} 条" data-bin="${i}" tabindex="${i===tabIndex?0:-1}" aria-pressed="${on}" class="${n?'filled':'no-data'} ${on?'active':''} ${focused?'':'other'}"><i style="height:${height}px"></i>${ticks.has(i)?`<small>${mini(i===size-1?b:a)}</small>`:''}</button>`
  }).join('');
  if(focusedDay)chart.querySelector('[data-bin="'+tabIndex+'"]')?.focus({preventScroll:true})
 }
 function shiftMonth(m,n){return new Date(Date.UTC(+m.slice(0,4),+m.slice(5)-1+n,1)).toISOString().slice(0,7)}
 function drawMonth(){
  $('calTitle').textContent=month.replace('-',' 年 ')+' 月';
  $('earlier').disabled=month<=first.slice(0,7);$('later').disabled=month>=latest.slice(0,7);
  const base=month+'-01',days=diff(base,shiftMonth(month,1)+'-01');
  grid.innerHTML='<div></div>'.repeat((new Date(base).getUTCDay()+6)%7)+Array.from({length:days},(_,i)=>{
   const d=plus(base,i),n=counts.get(d)||0;
   return `<button data-day="${d}" aria-label="${d}，${n} 条" ${d<first||d>latest?'disabled':''} class="${n?'has':''} ${a<d&&d<b?'between':''}" aria-pressed="${d===a||d===b}">${i+1}<i></i></button>`
  }).join('');
  $('dateFrom').value=a;$('dateTo').value=b;
  let n=0;for(const [d,k]of counts)if(d>=a&&d<=b)n+=k;
  $('pickedN').textContent=(waiting?'再选一天可设区间':'选一天或连续选两天')+' · '+n+' 条';
  $('calApply').textContent=waiting||a===b?'查看当天':'应用区间';
 }
 grid.onclick=e=>{const d=e.target.closest('button')?.dataset.day;if(!d)return;
  if(!waiting){a=b=d;waiting=true}else{[a,b]=[a,d].sort();waiting=false}
  drawMonth();grid.querySelector('[data-day="'+d+'"]')?.focus({preventScroll:true})
 };
 for(const [id,delta]of [['earlier',-1],['later',1]])$(id).onclick=()=>{month=shiftMonth(month,delta);drawMonth()};
 for(const id of ['dateFrom','dateTo']){
  const inp=$(id);inp.min=first;inp.max=latest;
  inp.onclick=()=>{month=inp.value.slice(0,7);drawMonth();grid.querySelector('[data-day="'+inp.value+'"]')?.focus()};
  inp.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();inp.click()}};
  inp.onchange=()=>{
   if(!inp.value||!inp.validity.valid){inp.value=id==='dateFrom'?a:b;return}
   if(id==='dateFrom'){a=inp.value;if(a>b)b=a}else{b=inp.value;if(b<a)a=b}
   waiting=false;month=inp.value.slice(0,7);drawMonth()
  }
 }
 $('chooseDates').onclick=()=>{a=start;b=end;month=b.slice(0,7);waiting=false;drawMonth();calendar.showModal()};
 $('calApply').onclick=()=>apply(a,b);
 $('calCancel').onclick=()=>calendar.close();
 $('calLatest').onclick=()=>{if(lastDay)apply(lastDay,lastDay)};
 calendar.onclick=e=>{if(e.target===calendar){const r=calendar.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)calendar.close()}};
 dock.querySelectorAll('[data-span]').forEach(btn=>{
  const span=Number(btn.dataset.span);
  btn.title=span?'截至 '+latest+' 的近 '+span+' 天':'全部已收录日期';
  btn.onclick=()=>preset(span)
 });
 const ro=new ResizeObserver(()=>{if(chart.clientWidth>0)draw()});ro.observe(chart);
 function resetDates(){
  cancelDrag();
  latest=issues[0].published.slice(0,10);first=issues.at(-1).published.slice(0,10);
  mode=0;start=first;end=a=b=latest;month=latest.slice(0,7);waiting=false;lastKey='';
  for(const id of ['dateFrom','dateTo']){$(id).min=first;$(id).max=latest}
  for(const btn of dock.querySelectorAll('[data-span]'))if(+btn.dataset.span)btn.title='截至 '+latest+' 的近 '+btn.dataset.span+' 天';
 }
 return {resetDates,draw,preset,contains:inRange,bounds:()=>[start,end],label:()=>mode===0?'全部日期':mode>0?'近 '+mode+' 天':rangeName(start,end),active:()=>mode!==0,code:()=>mode===0?'ALL':mode>0?mode+'D':rangeName(start,end)}
}
