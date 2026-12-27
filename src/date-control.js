(() => {
 'use strict';
 const watched=new WeakSet(),controls=new WeakMap();
 const selectors=['.ng-from','.msStart','.mvdate','.msDate'];
 const matches=selectors.map(s=>'input[type=date]'+s).join(',');
 const glyph={
  date:'M7 3v4m10-4v4M3 10h18M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M8 14h1m3 0h1m3 0h.1M8 17h1m3 0h1',
  prev:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',close:'M6 6l12 12M18 6 6 18',arrow:'M4 12h16m-6-6 6 6-6 6',check:'m4 12 5 5L20 6'
 };
 const icon=k=>'<svg class="ico" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+glyph[k]+'"/></svg>';
 const day=86400000,number=s=>s?Date.parse(s)/day:NaN,iso=n=>new Date(n*day).toISOString().slice(0,10);
 const earliest=number('0001-01-01'),latest=number('9999-12-31');
 const yearOf=n=>new Date(n*day).getUTCFullYear(),monthOf=n=>new Date(n*day).getUTCMonth();
 const first=(y,m)=>{const d=new Date(0);d.setUTCFullYear(y,m,1);return d.getTime()/day};
 const monday=n=>(new Date(n*day).getUTCDay()+6)%7;
 const two=n=>String(n).padStart(2,'0');
 const shift=(n,m)=>Math.min(first(yearOf(n),monthOf(n)+m)+new Date(n*day).getUTCDate()-1,first(yearOf(n),monthOf(n)+m+1)-1);
 const caption=s=>s.replaceAll('-','.');
 let active;
 function bind(input){
  if(!input.isConnected||controls.has(input))return;
  const pair=input.matches('.ng-from')?'.ng-to':input.matches('.msStart')?'.msStop':'';
  const end=pair&&input.parentElement.querySelector('input[type=date]'+pair);
  if(pair&&!end)return;
  const fields=end?[input,end]:[input],archive=input.getRootNode() instanceof ShadowRoot;
  if(end&&input.nextElementSibling?.matches('span')&&input.nextElementSibling.nextElementSibling===end)input.nextElementSibling.hidden=true;
  const btn=document.createElement('button');
  btn.type='button';btn.className='sg-date';
  const title=end?(pair==='.ng-to'?'专题日期范围':'日线查询区间'):input.getAttribute('aria-label')||'选择日期';
  btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');
  btn.innerHTML=icon('date')+'<span></span>'+icon('down');
  const text=btn.querySelector('span');
  if(archive){
   // The reader shadow tree supplies its own .calendar button and .ico styles.
   btn.style.cssText='flex:1;min-width:0;gap:6px;justify-content:space-between;font-variant-numeric:tabular-nums';
   text.style.cssText='overflow:hidden;text-overflow:ellipsis';
   btn.firstElementChild.style.color='var(--r-accent)';
   btn.lastElementChild.style.width='14px';
  }
  const sync=()=>{
   const a=input.value,b=end?.value;
   const next=end?(a||b?(a?caption(a):'最早')+' — '+(b?caption(a&&a.slice(0,4)===b.slice(0,4)?b.slice(5):b):'最新'):'全部日期'):a?caption(a):archive?'选择日期':'最新日期';
   if(text.textContent!==next)text.textContent=next;
   btn.title=title+'，'+next;btn.setAttribute('aria-label',btn.title);
   btn.disabled=fields.some(f=>f.disabled);
  };
  for(const f of fields){
   f.hidden=true;f.tabIndex=-1;
   controls.set(f,{btn,sync});
   f.addEventListener('change',sync);f.addEventListener('input',sync);
   // The event timeline updates .mvdate.value without dispatching a change.
   if(f.matches('.mvdate')&&!Object.hasOwn(f,'value')){
    const property=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
    Object.defineProperty(f,'value',{...property,set(value){property.set.call(this,value);sync()}});
   }
  }
  btn.addEventListener('click',e=>{e.preventDefault();open(btn,fields,title)});
  (end||input).after(btn);sync();
 }
 function enhanceDates(root=document.body){
  if(!root||watched.has(root))return;
  watched.add(root);
  const selector=root instanceof ShadowRoot?'input[type=date]':matches;
  function scan(node){
   if(node.nodeType===1){
    if(node.matches(selector))bind(node);
    else if(node.matches('input.ng-to,input.msStop')){
     const start=node.parentElement?.querySelector(node.matches('.ng-to')?'.ng-from':'.msStart');
     if(start)bind(start);
    }
   }
   if(node.childElementCount)node.querySelectorAll(selector).forEach(bind);
  }
  scan(root);
  new MutationObserver(records=>{
   if(active&&!active.btn.isConnected)active.dismiss();
   for(const r of records){
    if(r.type==='attributes')controls.get(r.target)?.sync();
    else for(const node of r.addedNodes)if(node.nodeType===1&&node.isConnected&&!node.closest('.sg-date-pop,.sg-date'))scan(node);
   }
  }).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['value','min','max','disabled']});
 }
 function open(btn,fields,title){
  active?.dismiss();
  const [input,end]=fields,range=!!end,series=input.matches('.msStart'),archive=input.getRootNode() instanceof ShadowRoot;
  const lo=input.min?number(input.min):earliest,hi=(end||input).max?number((end||input).max):latest;
  const clamp=n=>Math.min(hi,Math.max(lo,n));
  const today=Math.floor((Date.now()+28800000)/day),ref=clamp(today);
  let a=number(input.value),b=number(end?.value),editing='start',view='day',fresh=true;
  let cursor=clamp(Number.isFinite(a)?a:ref);
  const host=input.closest('.msBoard')||input.getRootNode();
  const restore=selectors.find(s=>input.matches(s))||'input[type=date]';
  const panel=document.createElement('dialog');
  panel.className='sg-date-pop';panel.setAttribute('aria-label',title);
  const button=(action,label,body,disabled=false)=>'<button type="button" data-do="'+action+'" aria-label="'+label+'" title="'+label+'"'+(disabled?' disabled':'')+'>'+(body||label)+'</button>';
  const opts=range?[[7,'近 7 天'],[30,'近 30 天'],[90,'近 90 天'],[365,'近一年']]:[];
  panel.innerHTML='<div class="sd-head"><strong>'+icon('date')+'<span></span></strong>'+button('cancel','关闭日历',icon('close'))+'</div>'+
   (range?'<div class="sd-pair"></div><div class="sd-quick">'+opts.map(([days,label])=>button('preset'+days,label)).join('')+'</div>':'')+
   '<div class="sd-nav"></div><div class="sd-grid"></div><div class="sd-base">'+
   (!series?button('clear',archive||range?'全部日期':'恢复最新'):'')+
   (range?'<span class="sd-summary" role="status"></span>':button('today',ref===today?'今天':'最近日期'))+
   button('apply','应用日期',icon('check')+'确定')+'</div>';
  const q=s=>panel.querySelector(s);
  q('.sd-head span').textContent=title;
  const abort=new AbortController();
  function dismiss(){
   if(active?.dismiss!==dismiss)return;
   active=null;abort.abort();btn.setAttribute('aria-expanded','false');
   panel.close();panel.remove();
   if(btn.isConnected)btn.focus({preventScroll:true});
  }
  function commit(clear=false){
   const values=clear?fields.map(()=>''):range?[iso(a),iso(Number.isFinite(b)?b:a)]:[iso(a)];
   const changed=fields.filter((f,i)=>f.value!==values[i]);
   dismiss();
   // Both values must be final before the first change. The series rebuilds on it.
   fields.forEach((f,i)=>{f.value=values[i]});
   controls.get(input).sync();
   for(const f of changed)if(f.isConnected)f.dispatchEvent(new Event('change',{bubbles:true}));
   if(!btn.isConnected)queueMicrotask(()=>controls.get(host.querySelector(restore))?.btn.focus({preventScroll:true}));
  }
  function position(){
   if(!panel.open)return;
   const r=btn.getBoundingClientRect(),w=panel.offsetWidth,h=panel.offsetHeight,W=document.documentElement.clientWidth,H=window.innerHeight;
   let x=r.left,y=r.bottom+8;
   if(x+w>W-10)x=r.right-w;
   if(y+h>H-10)y=r.top-8-h>=10?r.top-8-h:(H-h)/2;
   if(W<=520){x=(W-w)/2;y=H-h-10}
   panel.style.left=Math.max(10,Math.min(W-10-w,x))+'px';
   panel.style.top=Math.max(10,Math.min(H-10-h,y))+'px';
  }
  function focusCell(){
   const target=q('[data-cell][tabindex="0"]');
   target?.focus({preventScroll:true});
   if(target&&panel.scrollHeight>panel.clientHeight)target.scrollIntoView({block:'nearest'});
  }
  function draw(focus=true){
   const year=yearOf(cursor),month=monthOf(cursor),base=1+Math.floor((year-1)/12)*12;
   const daily=view==='day',annual=view==='year';
   if(range){
    const side=(key,label,n)=>button(key,label,'<small>'+label+'</small><b>'+(Number.isFinite(n)?caption(iso(n)):'选择日期')+'</b>');
    q('.sd-pair').innerHTML=side('start','开始日期',a)+icon('arrow')+side('end','结束日期',b);
    q('[data-do="'+editing+'"]').setAttribute('aria-pressed','true');
    q('[data-do="end"]').disabled=!Number.isFinite(a);
    q('.sd-summary').textContent=Number.isFinite(b)?'共 '+(b-a+1)+' 天':Number.isFinite(a)?'选择结束日':'选择开始日';
    for(const [days] of opts)q('[data-do="preset'+days+'"]').setAttribute('aria-pressed',String(b===ref&&a===ref-days+1));
   }
   q('[data-do="apply"]').disabled=!Number.isFinite(a);
   const nav=annual?'年段':daily?'月':'年';
   const left=annual?first(base,0):first(year,daily?month:0),right=annual?first(base+12,0):first(year,daily?month+1:12);
   const heading=annual?'<b>'+base+' – '+Math.min(9999,base+11)+'</b>':button('year','选择年份',year+' 年'+icon('down'))+(daily?button('month','选择月份',two(month+1)+' 月'+icon('down')):'');
   q('.sd-nav').innerHTML=button('prev','上一'+nav,icon('prev'),left<=lo)+'<div aria-live="polite">'+heading+'</div>'+button('next','下一'+nav,icon('next'),right>hi);
   const grid=q('.sd-grid');
   grid.className='sd-grid'+(daily?'':' sd-jump');
   let html=daily?Array.from('一二三四五六日',n=>'<small>'+n+'</small>').join(''):'';
   for(let i=0;i<(daily?42:12);i++){
    const n=daily?left-monday(left)+i:annual?first(base+i,0):first(year,i);
    const stop=daily?n:annual?first(base+i+1,0)-1:first(year,i+1)-1;
    if(stop<earliest||n>latest){html+='<span></span>';continue}
    const selected=n<=a&&stop>=a||range&&n<=b&&stop>=b;
    const within=range&&n>a&&stop<b,enabled=stop>=lo&&n<=hi;
    const label=daily?iso(n):annual?(base+i)+' 年':year+' 年 '+(i+1)+' 月';
    const text=daily?new Date(n*day).getUTCDate():annual?base+i:i+1+' 月';
    let style=daily&&(n<left||n>=right)?'sd-out ':'';
    if(within)style+='sd-between ';
    if(daily&&n===today)style+='sd-today ';
    html+='<button type="button" class="'+style+'" data-cell="'+n+'" tabindex="'+(cursor>=n&&cursor<=stop?0:-1)+'" aria-label="'+label+'" aria-pressed="'+selected+'"'+(daily&&n===today?' aria-current="date"':'')+(enabled?'':' disabled')+'>'+text+'</button>';
   }
   grid.innerHTML=html;
   position();if(focus)focusCell();
  }
  function choose(n){
   if(view!=='day'){
    cursor=clamp(shift(cursor,view==='year'?(yearOf(n)-yearOf(cursor))*12:monthOf(n)-monthOf(cursor)));
    view=view==='year'?'month':'day';
   }else{
    cursor=n;
    if(!range){a=n;commit();return}
    if(editing==='end'&&Number.isFinite(a)){[a,b]=[Math.min(a,n),Math.max(a,n)];editing='start';fresh=true}
    else{
     if(fresh||n>b)b=NaN;
     a=n;editing='end';fresh=false;
    }
   }
   draw();
  }
  function page(sign){
   cursor=clamp(shift(cursor,sign*(view==='year'?144:view==='month'?12:1)));
   draw();
  }
  panel.addEventListener('click',e=>{
   if(e.target===panel){
    const r=panel.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
    return;
   }
   const target=e.target.closest('button');if(!target||target.disabled)return;
   if(target.hasAttribute('data-cell'))return choose(+target.dataset.cell);
   const action=target.dataset.do;
   if(action==='cancel')return dismiss();
   if(action==='apply')return commit();
   if(action==='clear')return commit(true);
   if(action==='today'){a=ref;return commit()}
   if(action==='prev'||action==='next')return page(action==='next'?1:-1);
   if(action==='year'||action==='month')view=action;
   if(action==='start'||action==='end'){
    editing=action;fresh=false;view='day';
    cursor=clamp(action==='end'&&Number.isFinite(b)?b:Number.isFinite(a)?a:ref);
   }
   if(action.startsWith('preset')){
    a=clamp(ref-Number(action.slice(6))+1);b=ref;editing='start';fresh=true;view='day';cursor=b;
   }
   draw();
  });
  panel.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dismiss();return}
   if(!e.target.hasAttribute('data-cell'))return;
   const columns=view==='day'?7:3;
   const move={ArrowLeft:-1,ArrowRight:1,ArrowDown:columns,ArrowUp:-columns}[e.key];
   if(e.key==='PageUp'||e.key==='PageDown'){
    e.preventDefault();page((e.key==='PageUp'?-1:1)*(e.shiftKey&&view==='day'?12:1));return;
   }
   if(move!==undefined)cursor=clamp(view==='day'?cursor+move:shift(cursor,move*(view==='year'?12:1)));
   else if(e.key==='Home'||e.key==='End'){
    if(view==='day')cursor=clamp(cursor-monday(cursor)+(e.key==='Home'?0:6));
    else {const cells=panel.querySelectorAll('[data-cell]:enabled');cursor=clamp(+cells[e.key==='Home'?0:cells.length-1].dataset.cell)}
   }else return;
   e.preventDefault();draw();
  });
  panel.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  panel.addEventListener('close',dismiss);
  active={btn,dismiss};btn.setAttribute('aria-expanded','true');
  document.body.append(panel);draw(false);panel.showModal();position();focusCell();
  window.addEventListener('resize',position,{signal:abort.signal});
  window.visualViewport?.addEventListener('resize',position,{signal:abort.signal});
 }
 window.enhanceDates=enhanceDates;
 if(document.body)enhanceDates();else document.addEventListener('DOMContentLoaded',()=>enhanceDates(),{once:true});
})();
