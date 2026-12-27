(()=>{
'use strict';
const styles=`
#pairScope{container:pairView/inline-size;--pa:var(--accent);--pi:var(--ink);--pd:var(--dim);--pb:var(--border);--pt:var(--tint);--pp:var(--panel);--ps:var(--surface);--po:var(--on-accent);--pm:ui-monospace,SFMono-Regular,Consolas,monospace;min-width:0;width:100%;max-width:100%;color:var(--pi);font:400 16px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
#pairScope *{box-sizing:border-box;min-width:0}
#pairScope [hidden]{display:none!important}
#pairScope :is(a,button,select,input,summary):focus-visible{outline:2px solid var(--pa);outline-offset:-2px}
#pairScope .pr-ico{width:16px;height:16px;flex:none;stroke:currentColor;stroke-width:1.8;fill:none;stroke-linecap:round;stroke-linejoin:round}
#pairScope .pr-tabs,#pairScope .pr-windows{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;gap:3px;padding:3px;border:1px solid var(--pb);border-radius:10px;background:var(--ps)}
#pairScope .pr-tabs{margin-bottom:10px}
#pairScope :is(.pr-tabs,.pr-windows) button,#pairScope .pr-btn,#pairScope .pr-cites a{display:inline-flex;align-items:center;justify-content:center;gap:6px;font:500 14px/1.35 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--pd);padding:6px 10px;min-height:34px;border-radius:7px;border:1px solid transparent;background:transparent;cursor:pointer;text-decoration:none;transition:background .15s,border-color .15s,color .15s}
#pairScope :is(.pr-tabs,.pr-windows) button{white-space:nowrap}
#pairScope :is(.pr-tabs,.pr-windows) button[aria-pressed=true]{font-weight:620;color:var(--po);background:var(--pa)}
#pairScope .pr-btn,#pairScope .pr-cites a{color:var(--pi);background:var(--ps);border-color:var(--pb)}
#pairScope .pr-cites{display:flex;gap:5px;align-items:center;flex-wrap:wrap}
#pairScope .pr-cites a,#pairScope .pr-cites .pr-btn{min-height:32px;padding:5px 8px;font-size:13px;color:var(--pa);text-align:left}
#pairScope .pr-cites .pr-btn{background:var(--pt)}
#pairScope .pr-cites a .pr-ico{width:13px;height:13px}
#pairScope :is(.pr-tabs,.pr-windows) button[aria-pressed=false]:hover,#pairScope :is(.pr-btn,.pr-cites a):not(:disabled):hover{background:var(--pt);color:var(--pa);border-color:var(--pa)}
#pairScope .pr-btn:disabled{opacity:.4;cursor:default}
#pairScope .pr-row{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:7px 12px}
#pairScope .pr-pills{display:flex;align-items:center;gap:6px}
#pairScope .pr-compact{width:36px;flex:none;padding:0;min-height:36px}
#pairScope .pr-help,#pairScope .pr-missing{font-size:13px;line-height:1.6;color:var(--pd);margin:0}
#pairScope .pr-block,#pairScope .pr-panel{border:1px solid var(--pb);border-radius:11px;background:var(--pp)}
#pairScope .pr-block{padding:clamp(10px,2cqi,16px)}
#pairScope .pr-panel{margin-top:9px}
#pairScope .pr-cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
#pairScope .pr-cell{padding:10px 13px;line-height:1.6;color:var(--pi);font-size:16px}
#pairScope .pr-cell+.pr-cell{border-left:1px solid var(--pb)}
#pairScope .pr-top{display:flex;flex-direction:column;gap:7px;background:linear-gradient(160deg,var(--pt),transparent 68%)}
#pairScope .pr-top:first-child{border-radius:10px 0 0 0}
#pairScope .pr-top:last-child{border-radius:0 10px 0 0}
#pairScope .pr-side{display:flex;align-items:center;gap:7px;font:500 13px/1.5 var(--pm);color:var(--pd)}
#pairScope .pr-side b{display:grid;place-items:center;width:23px;height:23px;flex:none;background:var(--pa);color:var(--po);border-radius:6px;font-size:14px}
#pairScope .pr-top+.pr-top .pr-side b{background:var(--ps);color:var(--pi);border:1px solid var(--pb)}
#pairScope .pr-top h4{font-size:16px;line-height:1.5;font-weight:600;color:var(--pi);margin:1px 0 0}
#pairScope .pr-pick{display:grid;grid-template-columns:minmax(0,1fr);align-items:center}
#pairScope .pr-pick select.pr-select,#pairScope .pr-find{font:400 15px/1.4 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;color:var(--pi);background:var(--ps);border:1px solid var(--pb);border-radius:7px;max-width:100%;width:100%;height:37px;padding:5px 8px;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
#pairScope .pr-pick select.pr-select{cursor:pointer}
#pairScope .pr-pick .sg-select{width:100%;max-width:100%}
#pairScope .pr-strip{font-size:13px;font-weight:550;color:var(--pd);padding:5px 13px;border-block:1px solid var(--pb);background:var(--ps)}
#pairScope .pr-more summary,#pairScope .pr-details summary{font-size:14px;cursor:pointer;color:var(--pa);padding:7px 0}
#pairScope .pr-details{border-top:1px solid var(--pb)}
#pairScope .pr-details summary{padding:9px 13px}
#pairScope .pr-details .pr-cell{font-size:14px;color:var(--pd);padding-top:0}
#pairScope .pr-more summary{font-size:13px;padding:3px 0}
#pairScope .pr-more:not([open]) .pr-less,#pairScope .pr-more[open] .pr-expand{display:none}
#pairScope .pr-nav{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:7px;align-items:center}
#pairScope .pr-unit{font-size:16px;font-weight:610;line-height:1.5;color:var(--pi)}
#pairScope .pr-date{font:13px var(--pm);color:var(--pd)}
#pairScope .pr-bench .pr-row{margin-top:11px}
#pairScope .pr-chart{display:grid;margin:9px 0;border-block:1px solid var(--pb)}
#pairScope .pr-scores{display:grid;grid-template-columns:27px minmax(120px,1.3fr) minmax(40px,1fr) minmax(49px,auto);gap:10px;align-items:center;font-size:14px;line-height:1.4;padding:9px 2px}
#pairScope .pr-scores+.pr-scores{border-top:1px solid color-mix(in srgb,var(--pb) 66%,transparent)}
#pairScope .pr-scores small{display:grid;place-items:center;width:25px;height:24px;font:500 13px var(--pm);color:var(--pd)}
#pairScope .pr-lead small{color:var(--pa);border-radius:6px;background:var(--pt);font-weight:650}
#pairScope .pr-meter{height:7px;background:var(--pb);border-radius:6px;overflow:hidden}
#pairScope .pr-meter i{display:block;height:100%;border-radius:inherit;background:var(--pa);opacity:.68}
#pairScope .pr-lead .pr-meter i{opacity:1}
#pairScope .pr-scores strong{font:600 15px/1.4 var(--pm);text-align:right;color:var(--pi)}
#pairScope .pr-lead strong{color:var(--pa)}
#pairScope .pr-footer{display:flex;align-items:center;justify-content:space-between;gap:6px 12px;flex-wrap:wrap;margin-top:10px}
#pairScope .pr-windows{grid-template-columns:repeat(4,minmax(0,1fr));flex:1}
#pairScope .pr-windows button{font-size:13px;min-height:30px;padding:4px 7px}
#pairScope .pr-find{max-width:185px;width:31%;font-size:14px}
#pairScope .pr-range{display:block;width:100%;height:24px;accent-color:var(--pa);margin:0;cursor:pointer}
#pairScope .pr-time{display:block;margin:10px 0 0;font-size:13px;line-height:1.55;color:var(--pi)}
#pairScope .pr-axis{display:flex;justify-content:space-between;font:12px var(--pm);color:var(--pd)}
#pairScope .pr-roll{max-height:clamp(196px,38dvh,340px);overflow:auto;scrollbar-width:thin;scrollbar-color:var(--pb) transparent;padding-right:5px}
#pairScope .pr-roll .pr-missing{padding:12px 0}
@container pairView (max-width:550px){
 #pairScope .pr-tabs button{gap:4px;padding:5px 3px;min-height:37px}
 #pairScope .pr-cell{padding:9px}
 #pairScope .pr-scores{grid-template-columns:26px minmax(0,1.7fr) minmax(36px,1fr) auto;gap:7px}
 #pairScope .pr-btn,#pairScope .pr-cites a{min-height:38px}
 #pairScope .pr-cites a{padding:6px}
 #pairScope .pr-pick select.pr-select,#pairScope .pr-find{font-size:16px}
 #pairScope .pr-side{font-size:12px;gap:5px}
 #pairScope .pr-bottom{display:none}
}
@container pairView (max-width:415px){
 #pairScope .pr-tabs button{font-size:13px}
 #pairScope .pr-tabs .pr-ico{display:none}
 #pairScope .pr-windows{flex-basis:100%}
 #pairScope .pr-find{width:100%;max-width:none}
 #pairScope .pr-cell{padding:8px}
 #pairScope .pr-top h4{font-size:15px}
 #pairScope .pr-cell .pr-ico{display:none}
 #pairScope .pr-side b{width:20px;height:20px}
 #pairScope .pr-scores{grid-template-columns:24px minmax(0,1fr) auto;row-gap:3px;padding:7px 2px}
 #pairScope .pr-meter{grid-row:2;grid-column:2/4;height:4px}
 #pairScope .pr-pills{width:100%}
 #pairScope .pr-pills button{flex:1;padding:5px}
 #pairScope .pr-meta{display:none}
}
`;
const aa='https://artificialanalysis.ai/articles/';
const reports=[
 ['2026-12-24','DeepRSI v1.1','48 小时研究任务 · Elo','13 项机器学习研究任务，采用评测方剔除违规得分后的计分口径。下列模型均使用最高推理档。','deeprsi-v1-1',[['Claude Opus 5.6',1987],['GPT‑6.3 Astra',1794],['Claude Opus 5.5',1694],['Claude Fable 5.2',1690]]],
 ['2026-12-21','Kimi K3.2 Flash 同期测评','综合智能指数 v5.1 · 分','同一篇报告中公开的四款模型。前三款在该报告所列精度下同分。','kimi-k3-2-flash',[['Kimi K3.2 Flash',43],['Kimi K3.1 Pro',43],['MiniMax M4 · Max',43],['DeepSeek V4.1 Flash 1214 · Max',38]]],
 ['2026-12-17','Mistral 5 同期测评','综合智能指数 · 分','比较该报告列出的开放权重模型。各版本使用报告标示的推理设置。','mistral-5-flash-and-nano',[['Mistral 5 Flash · Max',40],['Amazon Ergo',38],['Mistral 5 Nano · Max',36],['Mistral Large 4 · High',26]]],
 ['2026-12-11','GPT‑6.3 Astra 同期测评','综合智能指数 v5 · 分','同一天的评测结果。GPT‑6.3 Astra 使用最高推理档。单题成本另计，未计入本栏分数。','gpt-6-3-astra-new-number-two-intelligence',[['Claude Fable 5.2',65],['GPT‑6.3 Astra · Max',64],['Gemini 4 Neon',62]]]
];
window.signalReports=reports;
const icons={
 bench:'<path d="M4 20v-8h4v8M10 20V4h4v16M16 20V8h4v12M2 20h20"/>',
 compare:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14M6 10h3m6 4h3"/>',
 heat:'<path d="M2 13h4l4-9 4 16 4-10 2 3h2"/>',
 swap:'<path d="M4 8h16l-4-4M20 16H4l4 4"/>',previous:'<path d="M9 5l-5 5 5 5M4 10h10a6 6 0 016 6v2"/>',
 back:'<path d="M15 6l-6 6 6 6"/>',next:'<path d="M9 6l6 6-6 6"/>',
 external:'<path d="M13 4h7v7M20 4L10 14M10 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-4"/>',
 book:'<path d="M3 5a10 10 0 019 1 10 10 0 019-1v14a10 10 0 00-9 1 10 10 0 00-9-1zM12 6v14"/>'
};
const icon=k=>`<svg class="pr-ico" aria-hidden="true" viewBox="0 0 24 24">${icons[k]}</svg>`;
const attr=t=>String(t).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function link(label,url){
 try{const dest=new URL(url);return /^https?:$/.test(dest.protocol)?`<a target="_blank" rel="noopener noreferrer" href="${attr(dest.href)}"><span>${label||'原始来源'}</span>${icon('external')}</a>`:''}catch{return ''}
}
function quotes(e){
 const text=String(e.body||'').trim(),fragments=text.match(/[^。！？\n]+[。！？]?/g)||[];
 const fees=[],tests=[],body=[];
 let prevTest=false;
 for(const f of fragments){
  const test=/(?:独立(?:实测|测试|验证|评测|评估)|发布方评测|评测方报告|Artificial Analysis|Vals AI|Arena 报告|TinkerBench|Terminal.?.?Bench|DeepRSI|测试方给|六轮平均结果)/i.test(f)&&/(?:\d|偏好|显著|居首|退步|领先)/.test(f)||prevTest&&/^(?:同一|若计入|此前|其知识测试|两款新模型在|但在|在同一|这个分数|三款)/.test(f);
  const price=/(?:每百万|每千|每秒|每分钟|每次请求|每会话小时|每输出秒|标价|刊例价|API 价|单价|托管价|降价|定价|计费|价格|收费|付费月档|费率|整笔请求|输入、输出|纯音频|图片与文字搜索|\d+\s*元[／/]|缓存输入|缓存命中)/i.test(f)&&/(?:美元|元[／/]|元。|元，|%|免费|同价)/.test(f)&&!/(?:营收|投资额|合同合计|资助|启动资金|估值)/.test(f);
  if(test)tests.push(f);else if(price)fees.push(f);else body.push(f);
  prevTest=test;
 }
 return {body:body.join('')||e.title,price:fees.join(''),bench:tests.join('')};
}
const btn=(key,label)=>`<button type="button" class="pr-btn" data-pr="${key}">${label}</button>`;
const compact=(key,label)=>`<button type="button" class="pr-btn pr-compact" aria-label="${label}" title="${label}" data-pr="${key}">${icon(key)}</button>`;
const option=(i,text,selected=false,topic=false)=>`<option value="${i}"${topic?' data-topic-id="'+i+'"':''}${selected?' selected':''}>${text}</option>`;
const views=[['bench','模型评测'],['compare','事件对照'],['heat','收录热度']];
const windows=[[7,'7 天'],[30,'30 天'],[365,'一年'],[0,'累计']];
function graph(rows,query=''){
 const top=rows[0]?.[1]||1;let rank=0;
 return rows.map(([label,v],i)=>{
  if(i===0||rows[i-1][1]!==v)rank=i+1;
  if(query&&!label.toLowerCase().includes(query))return '';
  return `<div class="pr-scores${rank===1?' pr-lead':''}"><small>${rank}</small><span>${label}</span><span class="pr-meter" aria-hidden="true"><i style="width:${(100*v/top).toFixed(2)}%"></i></span><strong>${v}</strong></div>`
 }).join('')||'<div class="pr-missing">没有匹配的品牌。</div>';
}
function excerpt(s){
 if(!s||s.length<105)return s;
 // The source text already contains escaped entities. Split after punctuation or a whole entity.
 const cut=s.slice(0,95).search(/[。！？]/);
 const at=cut>=34?cut+1:s.slice(0,88).replace(/&[^;]*$/,'').length;
 return `${s.slice(0,at)}<details class="pr-more"><summary><span class="pr-expand">展开余文 ↓</span><span class="pr-less">收起 ↑</span></summary>${s.slice(at)}</details>`;
}
window.mountPair=function mountPair(container,topicId,stepIndex,initial='compare'){
 const list=(window.topicData||[]).filter(t=>t.steps?.length);
 if(!list.length){container.textContent='暂无可对照的记录。';return}
 const root=document.createElement('section');
 const scopeId=document.getElementById('pairScope')?'pairScope-'+Math.random().toString(36).slice(2):'pairScope';
 root.id=scopeId;root.setAttribute('aria-label','模型评测、事件对照与收录热度');
 container.replaceChildren(root);
 const $=sel=>root.querySelector(sel);
 const a=list.find(t=>t.id===Number(topicId))||list[0];
 const b=a.steps.length>1?a:list.find(t=>t!==a)||a;
 const ix=a.steps[stepIndex]?Number(stepIndex):a.steps.length-1;
 const sides=[{t:a,i:ix},{t:b,i:a===b?(ix>0?ix-1:Math.min(1,a.steps.length-1)):b.steps.length-1}];
 const dates=[...new Set(list.flatMap(t=>t.steps.map(e=>e.date)).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)))].sort();
 const choices=list.slice().sort((l,r)=>l.brand.localeCompare(r.brand,'zh-CN'));
 const last=Math.max(0,dates.length-1);
 const arrows=`<div class="pr-nav">${compact('back','上一份报告')}<div class="pr-pick"><select class="pr-select" data-rank="bench" aria-label="选择公开评测">${reports.map(([date,title],i)=>option(i,date.slice(5).replace('-','/')+' · '+title)).join('')}</select></div>${compact('next','下一份报告')}</div>`;
 root.innerHTML=`<style>${styles.replaceAll('#pairScope','#'+scopeId)}</style>
  <div class="pr-tabs" role="group" aria-label="切换对照视图">${views.map(([k,name])=>`<button type="button" data-pr-view="${k}" aria-controls="${scopeId}-${k}">${icon(k)}${name}</button>`).join('')}</div>
  <section hidden data-pr-panel="bench" class="pr-block" id="${scopeId}-bench">${arrows}<div class="pr-bench" aria-live="polite"></div></section>
  <section hidden data-pr-panel="compare" id="${scopeId}-compare">
   <div class="pr-row"><span class="pr-help pr-meta">同品牌或跨品牌，按当期记录对照</span><div class="pr-pills">${btn('previous',icon('previous')+'对照上一条')}${btn('swap',icon('swap')+'交换两侧')}</div></div>
   <div class="pr-matrix"></div>
  </section>
  <section hidden class="pr-block" id="${scopeId}-heat" data-pr-panel="heat">
   <div class="pr-row pr-rank">
    <span hidden><select class="pr-select" data-rank="window" aria-label="统计周期">${windows.map(([n,title])=>option(n,title,n===30)).join('')}</select></span>
    <div class="pr-windows" role="group" aria-label="统计周期">${windows.map(([n,title])=>`<button type="button" data-pr-span="${n}">${title}</button>`).join('')}</div>
    <input class="pr-find" type="search" aria-label="查找品牌名次" placeholder="查品牌排名">
   </div>
   <output class="pr-time"></output><input aria-label="选择截止日期" class="pr-range" type="range" min="0" max="${last}" value="${last}" step="1">
   <div class="pr-axis"><span>${dates[0]||''}</span><span>${dates.at(-1)||''}</span></div>
   <div class="pr-chart pr-roll" tabindex="0" aria-label="各品牌站内收录条数排名"></div>
   <p class="pr-help">按本站收录条数降序排列，发布与后续简报分别计数。仅衡量收录频次，不能据此判断模型能力或使用人数。</p>
  </section>`;
 function show(name){
  if(!views.some(([k])=>k===name))name='compare';
  root.querySelectorAll('[data-pr-view]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.prView===name));
  root.querySelectorAll('[data-pr-panel]').forEach(x=>x.hidden=x.dataset.prPanel!==name);
 }
 function fill(){
  const entries=sides.map(({t,i})=>t.steps[i]),parts=entries.map(quotes);
  const row=items=>`<div class="pr-cols">${items.map(data=>`<div class="pr-cell">${data||'<span class="pr-missing">当期未提供</span>'}</div>`).join('')}</div>`;
  const section=(label,items)=>`<div class="pr-strip">${label}</div>${row(items)}`;
  const picks=sides.map(({t,i},j)=>{
   const e=entries[j],side=j?'B':'A';
   return `<div class="pr-cell pr-top"><div class="pr-side"><b>${side}</b><time title="${attr(e.published||e.date)}">${e.date}</time><span class="pr-bottom">${e.kind}</span></div>
    <div class="pr-pick"><select class="pr-select" aria-label="${side} 品牌" data-pick="brand" data-col="${j}">${choices.map(o=>option(o.id,o.brand,o===t,true)).join('')}</select></div>
    <div class="pr-pick"><select class="pr-select" aria-label="${side} 版本或事件" data-pick="event" data-col="${j}">${t.steps.map((s,n)=>option(n,(s.published||s.date)+' · '+s.title,i===n)).reverse().join('')}</select></div>
    <h4>${e.title}</h4></div>`
  }).join('');
  const ref=entries.map(e=>`<div class="pr-cites">${Number.isInteger(e.storyId)?btn('open:'+e.storyId,icon('book')+'阅读全文'):''}${(e.links?.length?e.links:[[e.source,e.url]]).map(([label,url])=>link(label,url)).join('')||(!Number.isInteger(e.storyId)?'<span class="pr-missing">暂无外部链接</span>':'')}</div>`);
  const verify=entries.map((e,i)=>parts[i].bench?'核对评测版本、推理设置和样本，再用同一组任务复测。':parts[i].price?'按相同的输入量、输出量和缓存条件核算总价，另查计费地区与优惠期。':sides[i].t.auto?sides[i].t.watch:'核对当期公告与后续文档，确认开放范围和版本限制。');
  $('.pr-matrix').innerHTML=`<div class="pr-panel"><div class="pr-cols">${picks}</div>
   ${section(entries[0]===entries[1]?'两侧为同一条记录':'能力与变化',parts.map(p=>excerpt(p.body)))}
   ${parts.some(p=>p.price)?section('当期价格 · 原文',parts.map(p=>p.price)):''}
   ${parts.some(p=>p.bench)?section('当期评测 · 各自原文',parts.map(p=>p.bench)):''}
   ${section('来源与原文',ref)}<details class="pr-details"><summary>下一步核验建议</summary>${row(verify)}</details></div>`;
  $('[data-pr="previous"]').disabled=sides[0].i===0;
 }
 function bench(){
  const index=+$('[data-rank="bench"]').value;
  const [date,name,unit,desc,slug,rows]=reports[index];
  $('[data-pr="back"]').disabled=index===0;
  $('[data-pr="next"]').disabled=index===reports.length-1;
  const ordered=rows.slice().sort((a,b)=>b[1]-a[1]);
  $('.pr-bench').innerHTML=`<div class="pr-row"><b class="pr-unit">${unit}</b><time class="pr-date">${date}</time></div>
   <div class="pr-chart" aria-label="${attr(name)} 按得分降序">${graph(ordered)}</div><p class="pr-help">${desc}</p>
   <div class="pr-footer"><span class="pr-help">仅比较本报告所列的 ${rows.length} 款模型</span><span class="pr-cites">${link('Artificial Analysis 原文',aa+slug)}</span></div>`;
 }
 function rank(){
  const chooser=$('.pr-range'),day=dates[+chooser.value],span=+$('[data-rank="window"]').value;
  root.querySelectorAll('[data-pr-span]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.prSpan===span));
  if(!day){$('.pr-time').textContent='没有可统计的日期。';return}
  const start=span?new Date(Date.parse(day)-(span-1)*86400000).toISOString().slice(0,10):dates[0];
  const rows=list.map(t=>[t.brand,t.steps.filter(e=>e.date>=start&&e.date<=day).length]).filter(p=>p[1]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'zh-CN'));
  chooser.setAttribute('aria-valuetext',day);
  $('.pr-time').textContent=start+' 至 '+day+' · 站内收录 '+rows.reduce((n,e)=>n+e[1],0)+' 条';
  $('.pr-roll').innerHTML=graph(rows,$('.pr-find').value.trim().toLowerCase());
  $('.pr-roll').scrollTop=0
 }
 root.addEventListener('input',e=>{if(e.target.matches('.pr-range,.pr-find'))rank()});
 root.addEventListener('change',e=>{
  const s=e.target;
  if(s.dataset.rank==='bench')return bench();
  if(s.dataset.rank==='window')return rank();
  if(!s.dataset.pick)return;
  const side=sides[+s.dataset.col];
  if(s.dataset.pick==='brand'){side.t=list.find(t=>t.id===+s.value);side.i=side.t.steps.length-1}
  else side.i=+s.value;
  fill();
  requestAnimationFrame(()=>{
   const el=$(`[data-pick="${s.dataset.pick}"][data-col="${s.dataset.col}"]`);
   (el?.nextElementSibling?.matches('.sg-select')?el.nextElementSibling:el)?.focus({preventScroll:true});
  });
 });
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-pr],[data-pr-view],[data-pr-span]');if(!b||b.disabled)return;
  if(b.dataset.prView)return show(b.dataset.prView);
  if(b.dataset.prSpan!=null){$('[data-rank="window"]').value=b.dataset.prSpan;return rank()}
  const action=b.dataset.pr;
  if(action==='back'||action==='next'){
   const el=$('[data-rank="bench"]');
   el.selectedIndex+=action==='back'?-1:1;
   el.dispatchEvent(new Event('change',{bubbles:true}));return
  }
  if(action.startsWith('open:')){window.readStory?.(Number(action.slice(5)));return}
  if(action==='swap')sides.reverse();
  if(action==='previous'&&sides[0].i>0)sides[1]={t:sides[0].t,i:sides[0].i-1};
  fill()
 });
 show(initial);fill();bench();rank()
};
})();
