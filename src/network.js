(() => {
'use strict';
let seq=0;
const instances=new WeakMap();
const decoded=s=>String(s??'').replace(/&(amp|lt|gt|quot|#39|#x27|apos);/g,(_,k)=>({amp:'&',lt:'<',gt:'>',quot:'"','#39':"'",'#x27':"'",apos:"'"})[k]);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const safe=u=>{try{const parsed=new URL(decoded(u));return /^(https|http):$/.test(parsed.protocol)&&!parsed.username&&!parsed.password?parsed.href:''}catch{return ''}};
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
const normal=s=>decoded(s).trim().toLowerCase().replace(/\s+/g,' ');
const key=s=>({'英伟达':'nvidia','月之暗面':'kimi','深度求索':'deepseek'}[normal(s)]||normal(s));
const paths={
 refresh:'M3 10a9 9 0 1 1 1.7 7 M3 4v6h6',
 hot:'m3 17 6-6 4 4 8-9 M15 6h6v6',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 reset:'M8 3H3v5 M16 3h5v5 M8 21H3v-5 M16 21h5v-5 M9 12h6M12 9v6',
 next:'M9 5l7 7-7 7',prev:'M15 5l-7 7 7 7',
 out:'M14 4h6v6 M20 4L9 15 M10 5H4v15h15v-6',
 graph:'M4 8a3 3 0 1 0 0.01 0 M19 2a3 3 0 1 0 0.01 0 M19 16a3 3 0 1 0 0.01 0 M7 10l9-4 M7 12l9 6'
};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
function catalog(data){
 const groups=[],lookup=new Map();
 function group(brand,id=null){
  const name=decoded(brand).trim(); if(!name)return;
  const ref=key(brand);
  if(!lookup.has(ref)){
   const g={name,id,index:groups.length,rows:[],names:new Set([name])};
   groups.push(g);lookup.set(ref,g);
  }
  const g=lookup.get(ref);g.names.add(name);return g;
 }
 function add(g,e,index,t){
  if(!g)return;
  const published=String(e.published||e.date||e[0]||'').slice(0,16), date=published.slice(0,10);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return;
  const title=decoded(e.title||e[2]||g.name),body=decoded(e.body||e[3]),kind=decoded(e.kind||(t?e[1]:'公开资料')||'资料');
  const brief=e.storyId!=null, links=[];
  for(const [n,u] of [...(e.links||[]),[e.source||e[4],e.url||e[5]]]){
   const url=safe(u);if(url&&!links.some(l=>l.url===url))links.push({name:decoded(n)||new URL(url).hostname,url});
  }
  const aliases=(t?.aliases||[]).filter(a=>decoded(a[2])===title).map(([name,rel])=>({name:decoded(name),rel:decoded(rel),type:'fact'}));
  g.rows.push({published,date,title,body,kind,links,brief,aliases,id:t?.id??null,index,story:e.storyId,category:decoded(e.category)});
 }
 for(const t of data||[]){
  const g=group(t.brand,t.id);
  (t.steps||[]).forEach((e,i)=>add(g,e,e.idx??i,t));
 }
 for(const g of groups){
  g.rows.sort((a,b)=>b.published.localeCompare(a.published)||(b.index??-1)-(a.index??-1));
  const names=[...g.names].filter(s=>s.length>2||/[\u3400-\u9fff]/.test(s)).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  if(names.length)g.detect=new RegExp('(?:^|[^A-Za-z0-9_])(?:'+names.join('|')+')(?=$|[^A-Za-z0-9_])','i');
 }
 return groups.filter(g=>g.rows.length);
}
function related(groups,g,row){
 const text=row.title+'\n'+row.body;
 const mentions=groups.filter(t=>t!==g&&t.detect?.test(text)).map(t=>({name:t.name,rel:'同条提及',group:t,type:'mention'}));
 const refs=row.links.map(l=>({name:l.name,rel:'资料来源',type:'source',url:l.url}));
 return [...row.aliases,...mentions,...refs];
}
const styles=`
#netScope{--ng:var(--accent,var(--green));--nb:var(--blue);--no:var(--gold);--nf:var(--ink,var(--r-fg));--nd:var(--dim,var(--r-muted));--nl:var(--border,var(--line));--nm:ui-monospace,SFMono-Regular,Consolas,monospace;--ng-bg:var(--panel,var(--r-card));--ng-under:var(--surface,var(--r-bg));--ng-tint:var(--tint,color-mix(in srgb,var(--ng) 9%,var(--ng-bg)));--ng-height:clamp(425px,58dvh,730px);container:ngraph/inline-size;width:100%;min-width:0;text-align:left;font:400 14px/1.55 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--nf);letter-spacing:0;isolation:isolate}
#netScope *,#netScope *::before,#netScope *::after{box-sizing:border-box}
#netScope .ng-box{border:1px solid var(--nl);border-radius:12px;background:var(--ng-bg);overflow:hidden}
#netScope .ng-box :where(button,input,select,a):not(:where(.sg-select,.sg-date)){appearance:none;background:none;border:0;box-shadow:none;font:inherit;line-height:1.4;letter-spacing:0;text-decoration:none;min-width:0;text-align:left;cursor:pointer;padding:0;color:inherit;margin:0;border-radius:0;transition:border-color .15s,background-color .15s,color .15s}
#netScope .ng-box :is(button,input,select,a):focus-visible{outline:2px solid var(--ng);outline-offset:-2px}
#netScope .ng-box button:disabled{opacity:.38;cursor:default}
#netScope .ng-box svg:not(.ng-lines){width:17px;height:17px;vertical-align:middle;display:inline-block;flex:none}
#netScope :is(.ng-head,.ng-row,.ng-buttons,.ng-scale,.ng-legend,.ng-stamp,.ng-quick,.ng-rail){display:flex;align-items:center;gap:7px;min-width:0}
#netScope .ng-head{padding:10px 12px;border-bottom:1px solid var(--nl);gap:14px;flex-wrap:nowrap}
#netScope .ng-row{flex:none;max-width:100%}
#netScope .ng-row input[type=date]{display:none!important}
#netScope .ng-row :is(select,.sg-select,.sg-date),#netScope .ng-head .ng-clear{border:1px solid var(--nl);border-radius:8px;background:var(--ng-under);color:var(--nf);font-size:13px;min-height:37px;max-width:100%;min-width:0;line-height:1.3;font-variant-numeric:tabular-nums;padding:6px 10px;white-space:nowrap}
#netScope .ng-row select{appearance:auto;overflow:hidden;text-overflow:ellipsis}
#netScope .ng-row :is(.sg-select,.sg-date){display:inline-flex;align-items:center;gap:7px;justify-content:space-between;overflow:hidden}
#netScope .ng-row :is(.sg-select,.sg-date)>span{white-space:nowrap;text-overflow:ellipsis;overflow:hidden;min-width:0}
#netScope .ng-row :is(.ng-topic,.ng-topic+.sg-select){width:clamp(160px,16cqi,212px);color:var(--ng);font-weight:590;background:var(--ng-tint);border-color:color-mix(in srgb,var(--ng) 32%,var(--nl))}
#netScope .ng-row :is(.ng-type,.ng-type+.sg-select){width:119px}
#netScope .ng-dates .sg-date{width:max-content;min-width:123px;max-width:268px}
#netScope .ng-head .ng-clear{display:inline-flex;align-items:center;justify-content:center;gap:6px;flex:none;background:var(--ng-bg);color:var(--nd)}
#netScope .ng-head .ng-clear svg{width:15px;height:15px}
#netScope .ng-head :is(.sg-select,.sg-date,.ng-clear):is(:hover,[aria-expanded=true]):not(:disabled){border-color:var(--ng);color:var(--ng)}
#netScope .ng-quick{flex:1 1 0;gap:6px;overflow:hidden}
#netScope .ng-quick .ng-label{display:inline-flex;align-items:center;flex:none;gap:4px;font-size:12px;font-weight:500;color:var(--nd);white-space:nowrap}
#netScope .ng-label svg{height:15px!important;width:15px!important;color:var(--ng)}
#netScope .ng-rail{overflow-x:auto;overscroll-behavior-inline:contain;scrollbar-width:none;gap:4px;flex:1 1 auto;scroll-snap-type:x proximity}
#netScope .ng-rail::-webkit-scrollbar{display:none}
#netScope .ng-quick button{display:inline-flex;align-items:center;justify-content:center;flex:none;gap:4px;min-height:33px;max-width:150px;padding:5px 9px;border-radius:7px;background:var(--ng-under);font-size:13px;white-space:nowrap;color:var(--nf);scroll-snap-align:start}
#netScope .ng-quick button span{overflow:hidden;text-overflow:ellipsis}
#netScope .ng-quick button.ng-shift{background:none;color:var(--nd);padding:0;min-width:25px}
#netScope .ng-quick button:hover{background:var(--ng-tint);color:var(--ng)}
#netScope .ng-grid{display:grid;grid-template-columns:minmax(0,1fr) clamp(279px,30%,420px)}
#netScope .ng-pane{position:relative;display:flex;flex-direction:column;min-width:0;overflow:hidden;background:var(--ng-under)}
#netScope .ng-legend{padding:8px 14px;gap:5px 15px;color:var(--nd);font-size:12px;min-height:37px;flex-wrap:wrap}
#netScope .ng-legend span{display:flex;align-items:center;gap:6px;white-space:nowrap}
#netScope .ng-legend i{width:16px;border-top:2px solid var(--ng)}
#netScope .ng-legend .ng-brief{border-top:2px dashed var(--nb)}
#netScope .ng-legend .ng-mention{border-top:2px dotted var(--no)}
#netScope .ng-legend em{font:12px var(--nm);color:var(--nd);margin-left:auto}
#netScope .ng-field{position:relative;flex:1 0 var(--ng-height);min-height:0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;background-image:radial-gradient(ellipse at 17% 50%,color-mix(in srgb,var(--ng) 9%,transparent),transparent 58%),radial-gradient(color-mix(in srgb,var(--nd) 22%,transparent) .8px,transparent .9px);background-size:100% 100%,17px 17px}
#netScope .ng-field:active{cursor:grabbing}
#netScope .ng-plane,#netScope .ng-lines{position:absolute;inset:0;width:100%;height:100%;transform-origin:0 0;overflow:visible}
#netScope .ng-lines{pointer-events:none}
#netScope .ng-plane .ng-node{--nc:var(--ng);position:absolute;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;transform:translate(-50%,-50%);border:1px solid color-mix(in srgb,var(--nc) 26%,var(--nl));border-radius:9px;background:color-mix(in srgb,var(--nc) 4%,var(--ng-bg));padding:8px 10px;gap:4px;height:69px;cursor:pointer;touch-action:none}
#netScope .ng-plane .ng-brief{--nc:var(--nb)}
#netScope .ng-plane .ng-mention{--nc:var(--no)}
#netScope .ng-plane .ng-source{--nc:color-mix(in srgb,var(--ng) 46%,var(--nf))}
#netScope .ng-node span,#netScope .ng-node strong{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:500 11px/1.35 var(--nm);letter-spacing:0;color:var(--nc)}
#netScope .ng-node span::before{content:'';display:inline-block;width:5px;height:5px;border-radius:50%;background:currentColor;vertical-align:2px;margin-right:5px}
#netScope .ng-node strong{font-family:inherit;font-weight:550;font-size:13px;line-height:1.32;color:var(--nf);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;white-space:normal;overflow-wrap:anywhere}
#netScope .ng-plane .ng-origin{height:90px;align-items:center;text-align:center;background:linear-gradient(155deg,color-mix(in srgb,var(--ng) 17%,var(--ng-bg)),var(--ng-bg));border-color:color-mix(in srgb,var(--ng) 64%,var(--nl));box-shadow:0 0 0 6px color-mix(in srgb,var(--ng) 5%,transparent),0 0 0 15px color-mix(in srgb,var(--ng) 3%,transparent);border-radius:16px}
#netScope .ng-origin strong{color:var(--ng);font-size:16px}
#netScope .ng-origin span::before{display:none}
#netScope .ng-origin svg{color:var(--ng)}
#netScope .ng-plane .ng-node:is(:hover,:focus-visible,[aria-pressed=true]){z-index:3;border-color:var(--nc);box-shadow:0 0 0 3px color-mix(in srgb,var(--nc) 14%,transparent)}
#netScope .ng-plane .ng-node[aria-pressed=true] strong{color:var(--nc)}
#netScope .ng-empty{position:absolute;inset:35% 8% auto;text-align:center;color:var(--nd)}
#netScope .ng-foot{display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap;padding:8px 12px;color:var(--nd);font-size:12px}
#netScope .ng-scale{flex-wrap:nowrap;gap:1px;border:1px solid var(--nl);border-radius:8px;overflow:hidden;background:var(--ng-bg)}
#netScope .ng-scale button{display:grid;place-items:center;padding:0 6px;height:33px;min-width:33px;color:var(--nf)}
#netScope .ng-scale span{font:12px var(--nm);min-width:40px;text-align:center}
#netScope .ng-scale button[data-ng=reset]{border-left:1px solid var(--nl);color:var(--ng)}
#netScope .ng-scale button:enabled:hover,#netScope .ng-buttons :is(button,a):hover{background:var(--ng-tint);color:var(--ng)}
#netScope .ng-info{min-width:0;padding:17px 18px;border-left:1px solid var(--nl);overflow-wrap:anywhere;max-height:calc(var(--ng-height) + 88px);overflow-y:auto;scrollbar-width:thin;scrollbar-color:var(--nl) transparent}
#netScope .ng-info .ng-stamp{flex-wrap:wrap;font-size:12px;color:var(--ng);font-weight:550}
#netScope .ng-stamp time{font:12px var(--nm);color:var(--nd);margin-left:auto}
#netScope .ng-info h3{font-size:17px;font-weight:620;line-height:1.48;letter-spacing:0;margin:10px 0 9px;color:var(--nf)}
#netScope .ng-info p{margin:0 0 12px;font-size:14px;line-height:1.75;color:color-mix(in srgb,var(--nf) 78%,var(--nd));white-space:pre-line}
#netScope .ng-info .ng-mark{color:var(--no);font-size:13px;border-left:2px solid var(--no);padding-left:9px}
#netScope .ng-buttons{gap:7px;margin-top:10px;flex-wrap:wrap}
#netScope .ng-buttons :is(button,a){display:inline-flex;align-items:center;justify-content:center;gap:6px;color:var(--ng);max-width:100%;min-height:36px;background:var(--ng-tint);border:1px solid color-mix(in srgb,var(--ng) 27%,var(--nl));border-radius:8px;padding:7px 10px;font-size:13px;overflow-wrap:anywhere}
#netScope .ng-buttons button:first-child:not(.ng-tag){background:var(--ng);color:var(--on-accent,var(--ng-under));font-weight:590}
#netScope .ng-buttons button:hover{border-color:var(--ng);filter:brightness(1.1)}
#netScope .ng-info .ng-caption{margin:14px 0 7px;border-top:1px solid var(--nl);padding-top:10px;color:var(--nd);font-size:12px}
#netScope .ng-info .ng-source-link{display:flex;align-items:center;gap:8px;justify-content:space-between;color:var(--nf);padding:9px 10px;font-size:13px;line-height:1.35;margin:6px 0;border:1px solid var(--nl);border-radius:8px;background:var(--ng-under);overflow-wrap:anywhere}
#netScope .ng-source-link span{min-width:0}
#netScope .ng-source-link svg{color:var(--nd)}
#netScope .ng-source-link small{display:block;color:var(--nd);font:11px/1.5 var(--nm);margin-top:3px}
#netScope .ng-info .ng-source-link:is(:hover,.ng-current){color:var(--ng);border-color:var(--ng);background:var(--ng-tint)}
#netScope .ng-info .ng-tag{min-height:33px;padding:5px 8px;font-size:12px;border-color:var(--nl);background:var(--ng-under);color:var(--nf)}
#netScope .ng-hint{border-top:1px solid var(--nl);padding:7px 14px;color:var(--nd);font-size:12px}
@container ngraph (max-width:940px){
 #netScope .ng-head{flex-wrap:wrap;gap:8px 12px;padding:9px 11px}
 #netScope .ng-quick{order:3;flex:1 1 100%}
 #netScope .ng-dates{margin-left:auto}
 #netScope .ng-row :is(.ng-topic,.ng-topic+.sg-select){width:clamp(160px,28cqi,228px)}
}
@container ngraph (max-width:795px){
 #netScope .ng-grid{grid-template-columns:minmax(0,1fr)}
 #netScope .ng-info{border-left:none;border-top:1px solid var(--nl);max-height:none;overflow:visible;padding:15px}
 #netScope .ng-pane{--ng-height:clamp(405px,54dvh,550px)}
 #netScope .ng-hint{line-height:1.6}
}
@container ngraph (max-width:710px){
 #netScope .ng-head{gap:7px}
 #netScope .ng-head .ng-row{width:100%;flex-wrap:nowrap}
 #netScope .ng-row :is(.ng-topic,.ng-topic+.sg-select,.sg-date){width:0;max-width:none;flex:1 1 0}
 #netScope .ng-row .ng-clear{min-width:88px}
 #netScope .ng-quick .ng-label{padding-left:3px}
}
@container ngraph (max-width:520px){
 #netScope .ng-head{padding:8px;gap:6px}
 #netScope .ng-head .ng-row{gap:6px}
 #netScope .ng-row :is(select,.sg-select,.sg-date),#netScope .ng-head .ng-clear{padding-inline:8px;min-height:39px}
 #netScope .ng-row :is(.ng-type,.ng-type+.sg-select){width:108px}
 #netScope .ng-pane{--ng-height:clamp(378px,48dvh,470px)}
 #netScope .ng-legend{padding:7px 10px;gap:4px 10px}
 #netScope .ng-legend em{display:none}
 #netScope .ng-plane .ng-node{height:70px;padding:6px 7px}
 #netScope .ng-plane .ng-origin{height:64px;gap:2px}
 #netScope .ng-origin svg{display:none}
 #netScope .ng-foot{padding:7px}
 #netScope .ng-scale button{height:37px;min-width:32px;padding:0 4px}
 #netScope .ng-info h3{font-size:17px}
 #netScope .ng-node strong{font-size:12px}
 #netScope .ng-hint{padding:8px 11px}
}
@container ngraph (max-width:340px){
 #netScope .ng-head .ng-clear{min-width:39px;width:39px;padding:0}
 #netScope .ng-head .ng-clear span{display:none}
 #netScope .ng-foot{padding-inline:5px}
 #netScope .ng-scale button{min-width:29px}
 #netScope .ng-scale span{min-width:36px}
}
@media(min-height:590px) and (min-width:874px){
 .panel.big #inspect:has(#netScope){display:flex;flex-direction:column}
 .panel.big #inspect .inspectBody:has(#netScope){flex:1;min-height:0}
 .panel.big #netScope,.panel.big #netScope .ng-box{height:100%}
 .panel.big #netScope .ng-box{display:flex;flex-direction:column}
 .panel.big #netScope .ng-grid{flex:1 1 0;min-height:0;grid-template-rows:minmax(0,1fr)}
 .panel.big #netScope .ng-info{max-height:none;overflow-y:auto}
 .panel.big #netScope .ng-field{flex:1 1 0}
}
`;

function mountNetwork(container,topicId=0,stepIndex=-1){
 instances.get(container)?.();
 const groups=catalog(window.topicData);
 if(!groups.length){container.textContent='还没有带日期的专题记录。';return ()=>{}}
 const uid='netScope-'+(++seq);
 let group=groups.find(g=>g.id===topicId)??groups.find(g=>key(g.name)===key(topicId))??groups[0];
 let pick=group.rows.find(r=>r.id===topicId&&r.index===stepIndex)||group.rows[0],selected='event';
 const ctl=(action,label,shape)=>`<button type="button" data-ng="${action}" title="${label}" aria-label="${label}">${icon(shape)}</button>`;
 container.innerHTML=`<div id="${uid}" lang="zh-CN" role="region" aria-label="专题关系网络">
 <style>${styles.replaceAll('#netScope','#'+uid)}</style><div class="ng-box">
 <div class="ng-head"><div class="ng-row"><select aria-label="切换网络中心" class="ng-topic">${groups.map(g=>`<option value="${g.index}" data-topic-id="${esc(g.id)}" ${g===group?'selected':''}>${esc(g.name)} · ${g.rows.length}</option>`).join('')}</select>
 <select class="ng-type" aria-label="筛选记录类别"><option value="">全部记录</option><option value="fact">来源事件</option><option value="brief">相关简报</option></select></div>
 <div class="ng-quick"><span class="ng-label"></span><div class="ng-rail" aria-label="快捷切换专题"></div><button type="button" data-ng="shift" class="ng-shift" aria-label="更多快捷专题" title="更多快捷专题">${icon('next')}</button></div>
 <div class="ng-row ng-dates"><input type="date" aria-label="起始日期" class="ng-from"><input type="date" aria-label="截止日期" class="ng-to"><button type="button" data-ng="clear" class="ng-clear" aria-label="重置筛选" title="重置筛选">${icon('refresh')}<span>重置</span></button></div></div>
 <div class="ng-grid"><div class="ng-pane">
 <div class="ng-legend"><span><i></i>来源事件</span><span><i class="ng-brief"></i>相关简报</span><span><i class="ng-mention"></i>同条提及</span><em></em></div>
 <div class="ng-field" role="group" aria-label="拖动节点或空白区域，双指缩放。也可用下方按钮缩放。"><div class="ng-plane"></div></div>
 <div class="ng-foot"><div class="ng-scale">${ctl('minus','缩小','minus')}<span class="ng-rate"></span>${ctl('plus','放大','plus')}${ctl('reset','重置布局','reset')}</div><div class="ng-scale">${ctl('prev','较新记录','prev')}<span class="ng-count"></span>${ctl('next','较早记录','next')}</div></div>
 </div><div class="ng-info" aria-live="polite" aria-atomic="true"></div></div>
 <div class="ng-hint">拖动节点或画布，双指或 Ctrl ＋ 滚轮缩放。简报按刊发日归档，同条提及仅指共现。</div>
 </div></div>`;
 const root=container.firstElementChild,$=s=>root.querySelector(s);
 const field=$('.ng-field'),plane=$('.ng-plane'),info=$('.ng-info'),start=$('.ng-from'),end=$('.ng-to'),type=$('.ng-type'),selector=$('.ng-topic');
 const pointers=new Map(),offset=new Map(),rail=$('.ng-rail');
 const byId=new Map(groups.map(g=>[g.id,g]));
 let syncing=false;
 function railState(){
  const shift=$('[data-ng="shift"]');
  if(!rail.clientWidth)return;
  shift.hidden=rail.scrollWidth<=rail.parentElement.clientWidth-$('.ng-label').offsetWidth-5;
  const atEnd=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-1;
  shift.style.transform=atEnd?'rotate(180deg)':'';
  shift.title=atEnd?'回到首个专题':'更多快捷专题';
  shift.setAttribute('aria-label',shift.title);
 }
 function shortcuts(){
  const directory=window.topicDirectory;
  const sorted=directory?.sorted?.();
  const pool=Array.isArray(sorted)&&sorted.length?sorted.map(t=>byId.get(t.id)).filter(Boolean):groups.slice().sort((a,b)=>b.rows.length-a.rows.length);
  const quick=[...new Set(pool)].filter(t=>t!==group).slice(0,14);
  $('.ng-quick').hidden=!quick.length;
  $('.ng-label').innerHTML=icon('hot')+(sorted?.length?'热门':'常见');
  rail.innerHTML=quick.map(t=>`<button type="button" data-ng="pivot" data-ng-group="${t.index}" title="${esc(t.name)} · ${t.rows.length} 条记录"><span>${esc(t.name)}</span></button>`).join('');
  rail.scrollLeft=0;railState();
 }
 rail.addEventListener('scroll',railState,{passive:true});
 function capacity(){
  small=W<=520;
  per=small?4:clamp(Math.floor((H-8)/80),2,10);
 }
 let W=0,H=0,small=false,per=6,page=0,records=[],nodes=[],relations=[],edges=[],positions=[],dx=0,dy=0,scale=1,gesture=null,frames=0,dead=false,ro;
 function transform(){
  plane.style.transform=`translate(${dx}px,${dy}px) scale(${scale})`;
  $('.ng-rate').textContent=Math.round(scale*100)+'%';
  $('[data-ng="plus"]').disabled=scale>=2.75;
  $('[data-ng="minus"]').disabled=scale<=.55;
 }
 function zoom(s,x=W/2,y=H/2){
  const next=clamp(s,.55,2.75);
  dx=x-(x-dx)*next/scale;dy=y-(y-dy)*next/scale;scale=next;transform();
 }
 function home(){offset.clear();dx=dy=0;scale=1;transform()}
 function link(l){
  return `<a class="ng-source-link ${selected.url===l.url?'ng-current':''}" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(l.name)}<small>${esc(new URL(l.url).hostname)}</small></span>${icon('out')}</a>`
 }
 function details(){
  if(!pick){info.innerHTML='<p>可调整日期范围或记录类别，查看其他事件。</p>';return}
  const jump=(g,name,i=-1)=>g.id==null?'':`<button type="button" data-ng="topic" data-ng-group="${g.index}" data-ng-step="${i}">${esc(name)} ${icon('next')}</button>`;
  const x=pick;
  let view='';
  if(selected==='origin'){
   const first=records.at(-1),last=records[0];
   view=`<div class="ng-stamp">专题范围 · ${records.length} 条</div><h3>${esc(group.name)}</h3><p>${first.date} 至 ${last.date}</p><p>来源事件 ${records.filter(r=>!r.brief).length} 条，相关简报 ${records.filter(r=>r.brief).length} 条。</p><div class="ng-buttons">${jump(group,'专题时间线')}<button type="button" data-ng="back">返回选中事件</button></div>`;
  }else{
   const mentioned=relations.filter(r=>r.type==='mention');
   const badge=x.brief?'简报刊发':x.kind;
   const scope=x.brief&&x.category?' · '+x.category:'';
   const t=selected.group,current=selected.type==='source'?x.links.find(l=>l.url===selected.url):null;
   const others=x.links.filter(l=>l!==current);
   const tags=relations.filter(r=>r.type==='fact').map(r=>esc(r.rel)+' · '+esc(r.name));
   view=`<div class="ng-stamp" ${x.brief?'style="color:var(--nb)"':''}><span>${esc(badge+scope)}</span><time datetime="${x.date}">${esc(x.published)}</time></div>
   <h3>${esc(x.title)}</h3>
   ${current?link(current):''}
   ${selected.rel&&selected.type!=='source'?`<p class="ng-mark">${esc(selected.rel)} · ${esc(selected.name)}</p>`:''}
   ${tags.length?`<p>${tags.join('　')}</p>`:''}
   <p>${esc(x.body)}</p>
   <div class="ng-buttons">${x.story!=null?'<button type="button" data-ng="read">阅读全文</button>':''}
   ${x.id!=null?jump(group,'专题时间线',x.index):''}
   ${t?`<button type="button" data-ng="pivot" data-ng-group="${t.index}">以 ${esc(t.name)} 为中心</button>${jump(t,t.name+' 专题')}`:''}</div>
   ${mentioned.length?`<div class="ng-caption">同条提及</div><div class="ng-buttons">${mentioned.map(m=>`<button class="ng-tag" type="button" data-ng="pivot" data-ng-group="${m.group.index}">${esc(m.name)} ${icon('next')}</button>`).join('')}</div>`:''}
   ${others.length?`<div class="ng-caption">${current?'其他来源':'资料来源'} · ${others.length}</div>${others.map(l=>link(l)).join('')}`:current?'':'<p>这条记录未附可打开的来源链接。</p>'}`;
  }
  info.innerHTML=view;info.scrollTop=0;
 }
 function paint(){
  for(let i=0;i<nodes.length;i++){
   const p=nodes[i],o=offset.get(p.key)||[0,0];
   p.px=p.x+o[0];p.py=p.y+o[1];
   const item=positions[i];
   item.style.left=p.px+'px';item.style.top=p.py+'px';
  }
  edges.forEach((line,i)=>{
   const n=nodes[i+1],p=nodes[n.parent];
   let x=p.px,y=p.py,u=n.px,v=n.py;
   const a=(x+u)*.5,b=(y+v)*.5;
   line.setAttribute('d',small?`M${x} ${y} C${x} ${b} ${u} ${b} ${u} ${v}`:`M${x} ${y} C${a} ${y} ${a} ${v} ${u} ${v}`);
  });
 }
 function draw(){
  nodes=[];edges=[];positions=[];
  const list=records.slice(page*per,(page+1)*per),n=list.length;
  $('.ng-legend em').textContent=`${n} / ${records.length} 条`;
  $('.ng-count').textContent=n?`${page+1}/${Math.ceil(records.length/per)}`:'0/0';
  $('[data-ng="prev"]').disabled=page===0;
  $('[data-ng="next"]').disabled=(page+1)*per>=records.length;
  if(!pick){plane.innerHTML=`<div class="ng-empty">${start.value&&end.value&&start.value>end.value?'起始日期应早于或等于截止日期':'所选范围内没有记录'}</div>`;details();return}
  const active=list.indexOf(pick)+1;
  const more=relations.slice(0,small?2:clamp(Math.floor((H-14)/91),2,6));
  const rootY=small?(n<3?H*.15:H*.115):H*.5;
  const branchStep=Math.min(100,(H-12)/Math.max(1,more.length));
  const inset=42+Math.max(0,(more.length-1)*branchStep/2);
  const width=small?Math.floor(W*.455):Math.min(258,Math.floor(W*.356));
  nodes.push({key:'center',type:'origin',x:small?W*.5:W*.153,y:rootY,w:Math.min(small?W*.68:W*.254,176),name:group.name,rel:records.length+' 条记录',ref:'origin'});
  list.forEach((r,i)=>{
   const step=Math.min(110,(H-12)/n),off=(i-(n-1)/2)*step;
   const x=small?(n===1?.5:i%2?.745:.255):.503-.035*(off/(H*.5))**2;
   const y=small?(n<3?H*.495:H*(.37+Math.floor(i/2)*.25)):H*.5+off;
   nodes.push({key:r,parent:0,x:W*x,y,w:width,ref:r,type:r.brief?'brief':'fact',name:r.title,rel:r.date.slice(2).replaceAll('-','.')+' · '+(r.brief?'简报':r.kind)});
  });
  more.forEach((m,i)=>{
   const x=small?(more.length===1?.5:i%2?.745:.255):.843;
   const y=small?H*.88:clamp(nodes[active].y,inset,H-inset)+(i-(more.length-1)/2)*branchStep;
   nodes.push({key:m,parent:active,x:W*x,y,w:small?width:Math.min(206,W*.262),ref:m,type:m.type,name:m.name,rel:m.rel});
  });
  function path(p){
   const on=p.ref===pick||p.ref===selected,brief=p.type==='brief',mention=p.type==='mention',source=p.type==='source';
   return `<path fill="none" stroke="${brief?'var(--nb)':mention?'var(--no)':source?'var(--nd)':'var(--ng)'}" stroke-opacity="${on?1:.56}" stroke-width="${on?2.1:1.3}" stroke-linecap="round" stroke-dasharray="${brief?'6 5':mention?'1 5':'none'}" />`;
  }
  function renderNode(p,i){
   const active=p.ref===selected||selected==='event'&&p.ref===pick;
   const label=esc(p.rel+' · '+p.name);
   return `<button type="button" class="ng-node ng-${p.type}" aria-pressed="${active}" data-ng-node="${i}" aria-label="${label}" title="${label}" style="width:${p.w}px">${i?'':icon('graph')}<span>${esc(p.rel)}</span><strong>${esc(p.name)}</strong></button>`;
  }
  plane.innerHTML=`<svg class="ng-lines" aria-hidden="true">${nodes.slice(1).map(path).join('')}</svg>`+nodes.map(renderNode).join('');
  edges=plane.querySelectorAll('.ng-lines path');positions=plane.querySelectorAll('.ng-node');paint();details();
 }
 function select(r){
  if(pick!==r){
   for(const item of relations)offset.delete(item);
   pick=r;relations=r?related(groups,group,r):[];
  }
  selected='event';draw();
 }
 function filter(keep){
  const valid=group.rows.filter(x=>(!start.value||x.date>=start.value)&&(!end.value||x.date<=end.value)&&(!type.value||(type.value==='brief')===x.brief));
  records=valid;
  $('.ng-clear').disabled=!(start.value||end.value||type.value);
  const i=keep?Math.max(0,records.indexOf(pick)):0;
  page=Math.floor(i/per);home();
  const row=records[i];pick=null;select(row);
 }
 function reset(g,user=false){
  const switched=group!==g,controls=[selector,type,start,end],before=controls.map(c=>c.value);
  group=g;selector.value=String(g.index);start.value=end.value=type.value='';
  for(const input of [start,end]){input.min=g.rows.at(-1).date;input.max=g.rows[0].date}
  filter(true);shortcuts();
  syncing=true;
  try{controls.forEach((c,i)=>{if(c.value!==before[i])c.dispatchEvent(new Event('change',{bubbles:true}))})}
  finally{syncing=false}
  if(user&&switched)container.dispatchEvent(new CustomEvent('network-topic',{bubbles:true,detail:{id:g.id}}));
 }
 function size(){
  if(dead)return;
  const w=field.clientWidth,h=field.clientHeight;
  if(!w||!h||W===w&&H===h)return;
  W=w;H=h;capacity();railState();
  pointers.clear();gesture=null;
  page=Math.floor(Math.max(0,records.indexOf(pick))/per);home();draw();
 }
 function choose(i){
  const node=nodes[i];if(!node)return;
  if(node.parent===0)select(node.ref);
  else {
   selected=node.ref;draw();
   if(node.type==='source'&&root.clientWidth<=795)info.querySelector('.ng-current')?.scrollIntoView({block:'nearest'});
  }
 }
 root.addEventListener('change',e=>{
  if(syncing)return;
  if(e.target===selector)reset(groups.find(g=>g.index===+selector.value)||group,true);
  else if([type,start,end].includes(e.target))filter(false);
 },true);
 root.addEventListener('click',e=>{
  const el=e.target.closest('button');if(!el||!root.contains(el))return;
  if(el.dataset.ngNode!=null){
   if(!e.detail){choose(+el.dataset.ngNode);positions[+el.dataset.ngNode]?.focus({preventScroll:true})}
   return;
  }
  const action=el.dataset.ng,t=groups.find(g=>g.index===+el.dataset.ngGroup);
  switch(action){
   case 'plus':case 'minus':zoom(scale*(action==='plus'?1.2:1/1.2));break;
   case 'reset':home();paint();break;
   case 'clear':reset(group);break;
   case 'pivot':if(t)reset(t,true);break;
   case 'shift':{
    const end=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-1;
    rail.scrollTo({left:end?0:rail.scrollLeft+Math.max(72,rail.clientWidth*.85),behavior:'auto'});break;
   }
   case 'back':select(pick);break;
   case 'topic':if(t?.id!=null&&typeof showPage==='function')showPage('topics',t.id,+el.dataset.ngStep);break;
   case 'read':if(pick?.story!=null&&typeof readStory==='function')readStory(pick.story);break;
   case 'prev':case 'next':{
    page+=action==='next'?1:-1;home();select(records[page*per]);break;
   }
  }
 });
 function coords(e){
  const b=field.getBoundingClientRect();
  return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height];
 }
 function pair(){
  const [[x,y],[u,v]]=[...pointers.values()];
  return [(x+u)/2,(y+v)/2,Math.max(1,Math.hypot(u-x,v-y))];
 }
 field.addEventListener('pointerdown',e=>{
  if(e.button!==0||pointers.size>=2||!nodes.length)return;
  const pt=coords(e);pointers.set(e.pointerId,pt);
  const target=e.target.closest('[data-ng-node]');
  const node=target?nodes[+target.dataset.ngNode]:null;
  field.setPointerCapture(e.pointerId);
  if(pointers.size===2){
   gesture={multi:true,pair:pair(),moving:true};
  }else gesture={node,pt,moving:false,base:node?offset.get(node.key)||[0,0]:[dx,dy]};
 });
 field.addEventListener('pointermove',e=>{
  if(!gesture||!pointers.has(e.pointerId))return;
  const pt=coords(e);pointers.set(e.pointerId,pt);
  if(gesture.multi){
   const [x,y,d]=gesture.pair,[u,v,r]=pair();
   dx+=u-x;dy+=v-y;zoom(scale*r/d,u,v);gesture.pair=[u,v,r];return;
  }
  const {node,base}=gesture,x=pt[0]-gesture.pt[0],y=pt[1]-gesture.pt[1];
  if(!gesture.moving&&Math.hypot(x,y)<5)return;
  gesture.moving=true;
  if(node){
   offset.set(node.key,[base[0]+x/scale,base[1]+y/scale]);
   if(!frames)frames=requestAnimationFrame(()=>{frames=0;if(!dead)paint()});
  }else{dx=base[0]+x;dy=base[1]+y;transform()}
 });
 function release(e){
  if(!gesture||!pointers.delete(e.pointerId))return;
  if(pointers.size){gesture={pt:[...pointers.values()][0],base:[dx,dy],moving:true};return}
  const {node,moving}=gesture;gesture=null;
  if(e.type==='pointerup'&&!moving&&node)choose(nodes.indexOf(node));
 }
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(evt,release);
 field.addEventListener('wheel',e=>{
  if(!(e.ctrlKey||e.metaKey))return;
  e.preventDefault();zoom(scale*Math.exp(-e.deltaY*.004),...coords(e))
 },{passive:false});
 W=field.clientWidth||620;H=field.clientHeight||500;capacity();reset(group);
 if(typeof ResizeObserver==='function'){
  ro=new ResizeObserver(()=>{if(!root.isConnected){dispose();return}size();railState()});ro.observe(field);ro.observe(rail.parentElement);
 }
 function dispose(){
  if(dead)return;dead=true;ro?.disconnect();
  if(frames)cancelAnimationFrame(frames);
  pointers.clear();instances.delete(container);
  if(root.parentElement===container)root.remove();
 }
 instances.set(container,dispose);return dispose;
}
window.mountNetwork=mountNetwork;
})();
