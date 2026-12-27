(() => {
'use strict';
const controls=new WeakMap(), owners=new WeakMap();
let openPanel=null,serial=0;
const glyph={
 arrow:'m6 9 6 6 6-6',close:'m6 6 12 12M6 18 18 6',check:'m4 12 5 5 11-11',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
 bench:'M4 20h16M6 16V9m6 7V4m6 12v-5',sort:'m4 8 4-4 4 4M8 4v16m4-4 4 4 4-4m-4 4V4',
 heat:'m3 17 6-6 4 4 8-9M15 6h6v6'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyph[k]+'"/></svg>';
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const plain=s=>String(s??'').replace(/&(amp|lt|gt|quot|#39|#x27|apos);/g,(_,k)=>({amp:'&',lt:'<',gt:'>',quot:'"','#39':"'",'#x27':"'",apos:"'"})[k]);
const normal=s=>plain(s).normalize('NFKC').toLocaleLowerCase().replace(/[‐‑–—]/g,'-').replace(/\s+/g,' ').trim();
const date=v=>String(v||'').slice(0,10).replaceAll('-','.');
const label=s=>s.getAttribute('aria-label')||s.title||s.name||'选择选项';
const text=o=>o.label.trim();
const blocked=o=>o.disabled||!!o.closest('optgroup[disabled]');
const setAttr=(el,k,v)=>{if(el.getAttribute(k)!==v)el.setAttribute(k,v)};
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const modes=[['heat','热度'],['latest','更新'],['all','总量'],['name','名称']];

function attach(select){
 if(!select.isConnected)return;
 const old=controls.get(select);
 if(old){
  if(select.nextElementSibling!==old.button)select.after(old.button);
  old.sync();return old;
 }
 const button=document.createElement('button');
 button.type='button';button.className='sg-select';
 button.setAttribute('aria-haspopup','dialog');
 button.setAttribute('aria-expanded','false');
 button.innerHTML='<span></span>'+icon('arrow');
 const caption=button.firstElementChild;
 function sync(){
  const selected=Array.from(select.selectedOptions,text);
  const next=selected.length>1?selected[0]+' 等 '+selected.length+' 项':selected[0]||label(select);
  if(caption.textContent!==next)caption.textContent=next;
  setAttr(button,'title',next);
  setAttr(button,'aria-label',label(select)+'，'+next);
  const disabled=select.matches(':disabled')||!select.options.length;
  if(button.disabled!==disabled)button.disabled=disabled;
 }
 const binding={button,sync};
 controls.set(select,binding);owners.set(button,select);
 select.hidden=true;select.classList.add('sg-native');
 select.after(button);sync();
 button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openSelectPicker(select)});
 button.addEventListener('keydown',e=>{
  if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();openSelectPicker(select)}
 });
 return binding;
}
function enhanceSelects(root=document.body){
 if(root?.matches?.('select'))attach(root);
 if(root?.childElementCount)root.querySelectorAll('select').forEach(attach);
}
function watch(){
 const sync=e=>{
  const select=e.target;if(!controls.has(select))return;
  controls.get(select).sync();
  if(openPanel?.select===select)openPanel.refresh();
 };
 document.addEventListener('change',sync,true);
 document.addEventListener('input',sync,true);
 document.addEventListener('reset',e=>queueMicrotask(()=>enhanceSelects(e.target)),true);
 enhanceSelects();
 new MutationObserver(records=>{
  if(openPanel&&!openPanel.select.isConnected)openPanel.close(false);
  const stale=new Set();
  for(const record of records){
   const target=record.target.nodeType===1?record.target:record.target.parentElement;
   if(!target||target.closest('.sg-picker'))continue;
   const select=target.closest('select');
   if(select){stale.add(select);continue}
   if(record.type==='attributes'&&target.matches('fieldset'))enhanceSelects(target);
   for(const n of record.removedNodes){
    if(!n.isConnected){
     if(controls.has(n))controls.get(n).button.remove();
     if(owners.get(n)?.isConnected)stale.add(owners.get(n));
    }
   }
   for(const n of record.addedNodes){
    if(n.nodeType===1&&n.isConnected&&!n.matches('.sg-select,.sg-picker'))enhanceSelects(n);
   }
  }
  for(const select of stale){
   if(!select.isConnected)continue;
   attach(select);
   if(openPanel?.select===select)openPanel.refresh();
  }
 }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,
  attributeFilter:['value','disabled','selected','label','aria-label','multiple','data-topic-id']});
}
function openSelectPicker(select){
 if(!select?.matches?.('select')||!select.isConnected)return;
 const bound=attach(select),trigger=bound.button;
 if(trigger.disabled)return;
 openPanel?.close(false);
 const dir=window.topicDirectory;
 const topic=[...select.options].some(o=>o.hasAttribute('data-topic-id'));
 const searchable=topic||select.options.length>8||[...select.options].some(o=>text(o).length>25);
 const menu=document.createElement('dialog'),uid='sg-list-'+(++serial);
 const abort=new AbortController(),signal=abort.signal;
 const title=label(select),initialFocus=document.activeElement;
 const kinds=topic?['全部',...new Set(dir?.names||['厂商','模型系列','应用工具','开源项目','研究评测','政策机构'])]:[];
 const data=new Map((window.topicData||[]).map(t=>[String(t.id),t]));
 let entries=[],visible=[],cursor=-1,mode='heat',facet=0,keyBuffer='',lastTyped=0;
 const bench=topic&&typeof window.openBench==='function';
 menu.className='sg-picker'+(topic?' sg-topics':'')+(searchable?' sg-find':'');
 menu.id=uid+'-popup';
 menu.setAttribute('aria-label',title);
 menu.innerHTML='<header><strong></strong>'+(bench?'<button type="button" class="sp-bench">'+icon('bench')+'模型评测</button>':'')+
  '<button type="button" class="sp-close" aria-label="关闭">'+icon('close')+'</button></header>'+
  (searchable?'<div class="sp-find">'+icon('search')+'<input role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="'+uid+'" aria-label="搜索选项" type="text" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="'+(topic?'查找专题、模型或事件':'搜索选项')+'"><button type="button" class="sp-clear" aria-label="清空搜索" hidden>'+icon('close')+'</button></div>':'')+
  (topic?'<div class="sp-types" role="group" aria-label="专题分类">'+kinds.map((k,i)=>'<button type="button" data-facet="'+i+'">'+escape(k)+'</button>').join('')+'</div>'+
   '<div class="sp-sorts"><span class="sp-count" role="status"></span><div role="group" aria-label="排序方式">'+modes.map(([k,n])=>'<button type="button" data-order="'+k+'">'+(k==='heat'?icon('heat'):'')+n+'</button>').join('')+'</div></div>':'')+
  '<div class="sp-list" role="listbox" id="'+uid+'" tabindex="0"'+(select.multiple?' aria-multiselectable="true"':'')+'></div>'+
  (topic?'<footer>热度按'+(dir?.until?'截至 '+escape(date(dir.until))+' 的':'')+'近 30 天站内收录条数计算</footer>':'')+
  (select.multiple?'<button class="sp-done" type="button">完成</button>':'');
 const $=q=>menu.querySelector(q),list=$('.sp-list'),search=$('.sp-find input');
 $('header strong').textContent=title;
 list.setAttribute('aria-label',title);
 function readOptions(){
  entries=[...select.options].filter(o=>!o.hidden&&!o.closest('optgroup[hidden]')).map(o=>{
   const id=o.dataset.topicId,t=data.get(id);
   const name=t?plain(t.brand):text(o);
   const kind=t?dir?.kind?.(t)||'':'',total=t?.steps?.length??0;
   const heat=t?(dir?.heat?.(t)??0):0;
   const latest=t?.latest||t?.steps?.at(-1)?.date||'';
   const haystack=normal([name,kind,text(o),t?.tag,t?.model,t?.title,t?.sub,...(t?.steps||[]).map(e=>e.title)].join(' '));
   return {o,id,t,name,kind,heat,total,latest,haystack};
  });
 }
 function position(){
  if(!menu.open)return;
  const vp=window.visualViewport,w=vp?.width||window.innerWidth,h=vp?.height||window.innerHeight;
  const x=vp?.offsetLeft||0,y=vp?.offsetTop||0,mobile=w<=600;
  const anchor=trigger.getClientRects().length?trigger:initialFocus;
  const rect=anchor?.getBoundingClientRect()||{left:x+w/2,top:y+h/2,bottom:y+h/2,width:0,height:0},pad=mobile?8:12;
  menu.classList.toggle('sp-tight',h<392);
  const longest=entries.reduce((n,r)=>Math.max(n,r.name.length),0);
  const width=Math.min(w-2*pad,mobile?w-2*pad:topic?490:Math.max(rect.width,clamp(76+longest*13,204,455)));
  menu.style.width=width+'px';
  const cap=Math.min(h-pad*2,topic?610:searchable?495:420);
  menu.style.maxHeight=cap+'px';
  const boxHeight=menu.getBoundingClientRect().height;
  const left=mobile?x+pad:clamp(rect.left,x+pad,x+w-pad-width);
  const below=y+h-rect.bottom-pad-6,above=rect.top-y-pad-6;
  let top;
  if(mobile)top=y+h-pad-boxHeight;
  else if(below>=boxHeight)top=rect.bottom+6;
  else if(above>=boxHeight)top=rect.top-boxHeight-6;
  else top=clamp(rect.top-Math.round((boxHeight-rect.height)/2),y+pad,y+h-pad-boxHeight);
  menu.style.left=Math.round(left)+'px';menu.style.top=Math.round(top)+'px';
 }
 function close(restore=true){
  if(openPanel?.close!==close)return;
  openPanel=null;abort.abort();
  trigger.setAttribute('aria-expanded','false');trigger.removeAttribute('aria-controls');
  if(menu.open)menu.close();
  menu.remove();
  if(!restore)return;
  const next=trigger.isConnected&&trigger.getClientRects().length?trigger:initialFocus;
  if(next?.isConnected)next.focus({preventScroll:true});
 }
 function choose(index){
  const row=visible[index];
  if(!row||blocked(row.o)||row.o.closest('select')!==select)return;
  const changed=select.multiple||!row.o.selected;
  if(!select.multiple)close();
  if(!changed)return;
  if(select.multiple)row.o.selected=!row.o.selected;else select.selectedIndex=row.o.index;
  bound.sync();
  select.dispatchEvent(new Event('change',{bubbles:true}));
  if(!trigger.isConnected)requestAnimationFrame(()=>{
   if(document.activeElement!==document.body||document.querySelector(':modal'))return;
   const target=[...document.querySelectorAll('select')].find(s=>label(s)===title&&controls.get(s)?.button.getClientRects().length);
   if(target)controls.get(target).button.focus({preventScroll:true});
  });
 }
 function highlight(i,scroll=true){
  if(cursor>=0)list.children[cursor]?.classList.remove('sp-current');
  cursor=i;
  const el=i>=0?list.children[i]:null;
  for(const host of [list,search])if(host){
   if(el)host.setAttribute('aria-activedescendant',el.id);
   else host.removeAttribute('aria-activedescendant');
  }
  if(!el)return;
  el.classList.add('sp-current');
  if(scroll){
   const a=el.getBoundingClientRect(),b=list.getBoundingClientRect();
   if(a.top<b.top+3)list.scrollTop+=a.top-b.top-3;
   else if(a.bottom>b.bottom-3)list.scrollTop+=a.bottom-b.bottom+3;
  }
 }
 function rowHTML(r,i){
  const {o,t,kind,latest,name,total,heat}=r;
  let value=escape(name);
  if(t){
   const metric=mode==='latest'?date(latest):mode==='heat'?heat+' 条':total+' 条';
   const meta=[kind,mode==='latest'?total+' 条记录':date(latest)].filter(Boolean).join(' · ');
   value='<span class="sp-name">'+value+'<small>'+escape(meta)+'</small></span><span class="sp-value">'+escape(metric)+'</span>';
  }else value='<span class="sp-name">'+value+'</span>';
  return '<div class="sp-item" role="option" id="'+uid+'-'+i+'" aria-selected="'+o.selected+'" aria-disabled="'+blocked(o)+'" data-item="'+i+'">'+value+'<span class="sp-check">'+icon('check')+'</span></div>';
 }
 function render(initial=false){
  const keywords=normal(search?.value).split(' ').filter(Boolean);
  if(search)$('.sp-clear').hidden=!search.value;
  visible=entries.filter(r=>(!facet||r.kind===kinds[facet])&&keywords.every(k=>r.haystack.includes(k)));
  if(topic){
   const sorted=dir?.sorted?.(mode)||[];
   const rank=new Map(sorted.map((t,j)=>[String(t.id),j]));
   visible.sort((a,b)=>(rank.get(a.id)??Infinity)-(rank.get(b.id)??Infinity)||a.o.index-b.o.index);
   $('.sp-count').textContent=visible.length+' 个专题';
   menu.querySelectorAll('[data-facet]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.facet===facet));
   menu.querySelectorAll('[data-order]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.order===mode));
  }
  list.innerHTML=visible.map(rowHTML).join('')||'<div class="sp-empty" role="status">没有匹配的选项</div>';
  list.scrollTop=0;
  const picked=initial&&!topic?visible.findIndex(r=>r.o.selected&&!blocked(r.o)):-1;
  highlight(picked>=0?picked:visible.findIndex(r=>!blocked(r.o)));
 }
 function refresh(){
  if(!select.isConnected||trigger.disabled){close(false);return}
  readOptions();render(true);position();
 }
 function move(n){
  const options=visible.map((r,i)=>blocked(r.o)?-1:i).filter(i=>i>=0);
  if(!options.length)return;
  const i=clamp(options.indexOf(cursor)+n,0,options.length-1);
  highlight(options[i]);
 }
 menu.addEventListener('click',e=>{
  const row=e.target.closest('[data-item]');
  if(row){choose(+row.dataset.item);return}
  const b=e.target.closest('button');
  if(!b){
   if(e.target===menu){
    const rect=menu.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)close();
   }
   return;
  }
  if(b.matches('.sp-close,.sp-done'))return close();
  if(b.matches('.sp-bench')){close();window.openBench?.();return}
  if(b.matches('.sp-clear')){search.value='';search.focus({preventScroll:true});render();return}
  if(b.dataset.facet!==undefined)facet=+b.dataset.facet;
  if(b.dataset.order)mode=b.dataset.order;
  render();
 });
 list.addEventListener('pointermove',e=>{
  const row=e.target.closest('[data-item]');
  if(e.pointerType==='mouse'&&row&&row.getAttribute('aria-disabled')==='false')highlight(+row.dataset.item,false);
 });
 search?.addEventListener('input',()=>render());
 menu.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  const k=e.key;
  if(k==='Escape'){e.preventDefault();e.stopPropagation();close();return}
  if(e.target!==list&&e.target!==search)return;
  if(k==='Enter'||(e.target===list&&k===' ')){e.preventDefault();choose(cursor);return}
  const page=Math.max(1,Math.floor(list.clientHeight/Math.max(1,list.firstElementChild?.clientHeight||40)));
  const n={ArrowDown:1,ArrowUp:-1,PageDown:page,PageUp:-page,Home:-Infinity,End:Infinity}[k];
  if(n!=null){
   if(e.target===search&&['Home','End'].includes(k)&&!e.ctrlKey&&!e.metaKey)return;
   e.preventDefault();move(n);return;
  }
  if(!search&&k.length===1&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
   const now=Date.now();keyBuffer=(now-lastTyped<650?keyBuffer:'')+normal(k);lastTyped=now;
   const i=visible.findIndex(r=>!blocked(r.o)&&normal(r.name).startsWith(keyBuffer));
   if(i>=0)highlight(i);
  }
 });
 menu.addEventListener('cancel',e=>{e.preventDefault();close()});
 menu.addEventListener('close',()=>close());
 openPanel={select,close,refresh};
 trigger.setAttribute('aria-expanded','true');trigger.setAttribute('aria-controls',menu.id);
 document.body.append(menu);
 readOptions();render(true);menu.showModal();position();
 const touch=window.matchMedia('(pointer:coarse)').matches;
 (search&&!touch?search:list).focus({preventScroll:true});highlight(cursor);
 window.addEventListener('resize',position,{signal});
 window.visualViewport?.addEventListener('resize',position,{signal});
 window.visualViewport?.addEventListener('scroll',position,{signal});
}
window.openSelectPicker=openSelectPicker;
window.enhanceSelects=enhanceSelects;
if(document.body)watch();else document.addEventListener('DOMContentLoaded',watch,{once:true});
})();
