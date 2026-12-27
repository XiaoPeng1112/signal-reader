// Each record keeps its own attribution. A mention is not evidence of a partnership.
const releaseRepos=['openai/codex','langgenius/dify','ollama/ollama','vllm-project/vllm','langchain-ai/langgraph'];
async function releaseSnapshot(){
 const all=await Promise.allSettled(releaseRepos.map(async repo=>{
   const res=await fetch('https://api.github.com/repos/'+repo+'/releases/latest',{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(10000)});
   if(!res.ok)throw Error('source');
   const {tag_name,name,body,html_url,published_at,draft,prerelease}=await res.json();
   return {repo,release:{tag_name,name,body:String(body||'').slice(0,3000),html_url,published_at,draft,prerelease}};
 }));
 return {releases:all.filter(r=>r.status==='fulfilled').map(r=>r.value)}
}
const sourceState={mode:'',q:'',facet:'',n:35,days:7};
const normalTerm=s=>String(s).toLowerCase().replace(/[‐‑–—]/g,'-').replace(/[\s-]+/g,'');
const lenses=[
 ['模型发布',/模型|权重|新版|发布|蒸馏|预览/],
 ['编程与智能体',/编程|agent|智能体|代码|codex|开发工具|ide\b/i],
 ['多模态',/多模态|图像|视频|视觉|音频|音乐|语音/],
 ['世界模型与具身智能',/世界模型|机器人|具身|物理场景|物理行为/],
 ['开放与定价',/价格|计费|收费|定价|美元|降价|免费|开放 API|每百万/],
 ['评测与验证',/评测|实测|测试结果|基准|核验|证伪|撤回|复现/],
 ['芯片与算力',/算力|显卡|芯片|英伟达|gpu|nvidia|推理成本/i],
 ['合作与监管',/收购|投资|融资|监管|合规|合作|法案|国会|资助|政策|许可/],
 ['开源与工程',/开源|github|工程|修复|前端|组件|跨端|版本库/i]
];
function followKey(t){return 'topic:'+t.brand}
function following(t){return shelf.follow.includes(followKey(t))}
function followTopic(t){
 const id=followKey(t),on=!following(t);
 if(on)shelf.follow.push(id);else shelf.follow=shelf.follow.filter(x=>x!==id);
 saveMark(id,'follow',on);
}
function labelStage(z){
 if(z.kind==='市场')return '市场观察';
 const name=z.title;
 return (/撤回|否认|更正|驳回|证伪/.test(name)?'纠正与撤回':/传闻|尚未证实|据传/.test(name)?'待证实':/预告|将于|计划|拟|准备/.test(name)?'预告与计划':/评测|实测|复现|核验/.test(name)?'验证记录':/预览|内测|灰度|试用/.test(name)?'有限开放':/计费|价格|定价|降价/.test(name)?'定价':/上线|可用|开放|接入/.test(name)?'开放与接入':/更新|改进|扩展|新增/.test(name)?'迭代':z.kind==='简报'?'当期报道':z.kind)
}
const cases=[
 ['Anthropic',/Claude Code/i,'Claude Code 的开放进度','预览与正式开放','把产品更新与模型发布分开阅读。','通过公告核对适用的版本、平台和订阅条件。'],
 ['OpenAI',/Codex/i,'Codex 产品时间线','开发工具与代码智能体','从首次发布追踪后续更新。','评测前先核对模型版本、任务设置和工具权限。'],
 ['DeepSeek',/\bR1\b/i,'DeepSeek R1 与市场复盘','模型发布、接入与行情','分开查看发布、1 月 27 日市场波动、托管渠道和后续版本。','同期波动无法独立证实模型发布对三项资产分别造成的影响。利率预期和其他风险事件也需考虑。']
];
function linkedCases(events){
 const rows=cases.map(([brand,re,title,stage,fact,watch])=>{
  const hits=events.filter(({t,z})=>t.brand===brand&&re.test(z.title)).reverse();
  if(hits.length<2)return '';
  return `<section><span>${brand}　·　${stage}</span><h3>${title}</h3><p>${fact}</p><div>${hits.map(({t,z})=>`<button data-key="${t.id}" data-step="${z.idx}"><time>${z.date} · ${z.storyId==null?'独立资料':issueLabel()}</time>${z.title}</button>`).join('')}</div><small>待核实　${watch}</small></section>`
 });
 return '<div class="case-ledger">'+rows.join('')+'</div>'
}
function entryTrail(t,e){
 const keys=[/EIM[\s‑–-]?1/i,/芯片出口/,/GPT[\s‑–-]?6\.3/i,/GPT[\s‑–-]?6\.2/i,/V4\.1/i,/\bR1\b/i,/K3\.2/i,/Sakana Code/i,/Claude Code/i,/Opus 5\.6/i,/Seedance/i,/Gemini Live/i,/Codex/i,/Qwen4/i,/Muse\b/i];
 const family=keys.find(r=>r.test(e.title));
 const pool=t.steps.filter(z=>z!==e&&(!family||family.test(z.title+' '+z.body)));
 const prior=pool.filter(z=>z.idx<e.idx).at(-1),after=pool.find(z=>z.idx>e.idx);
 const row=(s,v)=>v?`<button data-topic-action="near:${v.idx}"><time>${s} · ${v.date}</time>${v.title}</button>`:'';
 const check=cases.find(([brand,re])=>brand===t.brand&&re.test(e.title))?.[5]||(/美元|定价|计费|价格/.test(e.title+e.body)?'价格变化能否降低单次任务成本？还需核对计费单位、上下文档位和重试次数。':/监管|政策|国会|法案|融资|资助/.test(e.title)?'跟踪正式文件、生效条件和实际执行结果。公告中的上限不等于已拨付金额。':/编程|智能体|工具|代码/.test(e.title)?'跟踪权限范围、真实任务成功率和完成同一任务所需的时间。':'');
 return `<div class="trail"><div>${family?'同一事项的相关记录':'同一专题的相邻记录'}</div>${row('此前',prior)}${row('后来',after)}${after?'':'<small>还没有收录后续进展</small>'}${check?'<p><b>待验证</b>　'+check+'</p>':''}<button data-topic-action="window:${e.idx}">${e.date}　查看同期市场与宏观事件 ↗</button></div>`
}
function externalView(el,mode='public'){
 const state=sourceState;
 if(mode!==state.mode)Object.assign(state,{mode,facet:'',q:'',n:35});
 const events=topicData.flatMap(t=>t.steps.map(z=>({t,z}))).sort((a,b)=>b.z.published.localeCompare(a.z.published));
 const independent=events.filter(x=>x.z.storyId==null);
 const latest=[issues[0].published.slice(0,10),events[0].z.date].sort().pop();
 const [start,until]=state.days<0?timeScope.bounds():[state.days?new Date(Date.parse(latest)-(state.days-1)*86400000).toISOString().slice(0,10):events.at(-1).z.date,latest];
 const recent=events.filter(({z})=>z.date>=start&&z.date<=until);
 const byVisit=previousKeys?events.filter(({z,t})=>!previousKeys.has(eventIdentity(t,z))):firstView?events.filter(({z})=>z.published>firstView):[];
 const shortlist=recent.filter(({t})=>following(t));
 const watch=events.filter(({z})=>/预告与计划|有限开放|待证实/.test(labelStage(z)));
 const dates=raw.calendar||[];
 const calendar=dates.flatMap(([key,date,note])=>{const e=events.find(x=>x.z.storyId!=null&&editions[x.z.storyId].key===key);return e?[{...e,due:date,note}]:[]});
 const tracked=events.filter(({t,z})=>cases.some(([brand,re])=>t.brand===brand&&re.test(z.title)));
 const tabs=[['public','独立资料',independent],['recap','补看动态',recent],['chain','事件进展',tracked],['visit','访问后新增',byVisit],['calendar','事件日历',calendar],['watch','后续核查',watch],['follow','我的关注',events.filter(({t})=>following(t))]];
 const current=tabs.find(x=>x[0]===mode)||tabs[0],set=current[2];
 const summary=mode==='chain'?'从早期消息到后续公告，每一步均可打开对应的来源记录。以下状态仅反映所列资料的进度。':mode==='calendar'?'按简报记录预定日期。是否实施请核对后续公告。':mode==='public'?'厂商公告、研究资料、GitHub 发布记录和市场报道，按资料日期排列。与简报分开收录。':mode==='recap'?start+' 至 '+until+'，按报道及资料日期回看。'+shortlist.length+' 条来自你关注的专题。':mode==='visit'?previousKeys?'与本机上次打开页面时的记录相比，包含新增报道和补录的历史资料。':firstView?'按本机上次打开时的最新一期 '+firstView+' 筛选，比该时间晚的记录列在这里。':'这是本机首次访问，先从近 7 天补看。':mode==='watch'?'从标题中筛出计划、预览和内测。点进时间线核对后来是否开放。下列日期是报道日期。':'在专题页点「关注」，即可汇总相关进展。';
 const metric=(title,val)=>`<div><small>${title}</small><strong>${val}</strong></div>`;
 el.innerHTML=`<section class="sources"><div class="src-nav">${tabs.map(([k,label,a])=>`<button aria-pressed="${mode===k}" data-mode="${k}">${label} <small>${a.length}</small></button>`).join('')}</div>
  ${mode==='recap'?`<div class="recapDays" role="group" aria-label="补看日期范围">${[[7,'7 天'],[30,'30 天'],[90,'90 天'],[0,'全部'],[-1,'地图所选日期']].map(([days,text])=>`<button data-days="${days}" aria-pressed="${days===state.days}">${text}</button>`).join('')}</div>`:''}
  <p>${summary}</p>
  ${mode==='public'?'<div class="src-sync"><button data-fetch>检查开源更新</button><span role="status">从 GitHub 读取 Codex、Dify、Ollama、vLLM、LangGraph 最新正式版。</span></div>':''}
  <div class="src-count"></div>
  <div class="src-tools"><input type="search" aria-label="检索资料" placeholder="查找厂商、版本或事件" value="${safeText(state.q)}"><select aria-label="选择关注方向"><option value="">全部方向</option>${lenses.map(([k])=>`<option ${state.facet===k?'selected':''}>${k}</option>`).join('')}</select><button data-archive>简报归档 ↗</button></div>
  <div class="src-list"></div>
  <div class="src-info">资料按收录范围展示。简报时间与原始发布日可能不同，关联记录不代表因果。</div></section>`;
 const root=el.querySelector('.sources');
 function draw(){
  function counts(rows){
   const fromTask=rows.filter(({z})=>z.storyId!=null);
   root.querySelector('.src-count').innerHTML=metric('匹配记录',rows.length)+metric('涉及专题',new Set(rows.map(({t})=>t.id)).size)+(mode==='public'?metric('来源渠道',new Set(rows.map(({z})=>z.source).filter(Boolean)).size)+metric('已关注专题',new Set(rows.filter(({t})=>following(t)).map(({t})=>t.id)).size):metric('简报报道',fromTask.length)+metric('未读报道',fromTask.filter(({z})=>!isRead(z.storyId)).length));
  }
  if(mode==='chain'){
   counts(set);
   root.querySelector('.src-tools').hidden=true;
   root.querySelector('.src-list').innerHTML=linkedCases(events);return
  }
  const re=lenses.find(([k])=>k===state.facet)?.[1];
  const list=set.filter(({z,t})=>(!re||re.test(z.title+' '+z.body+' '+z.source))&&normalTerm(t.brand+z.search).includes(normalTerm(state.q)));
  counts(list);
  root.querySelector('.src-list').innerHTML=(list.slice(0,state.n).map(({z,t,due,note})=>`<article><time>${due||z.date}<small>${z.storyId!=null?channelNames[z.channel]:z.source}</small></time><button data-key="${t.id}" data-step="${z.idx}"><span>${following(t)?'★ ':''}${t.brand}　·　${due?'预定 · 见 '+z.date+' 简报':labelStage(z)}</span><b>${note||z.title}</b><small>${z.body}</small></button>${z.storyId!=null?`<button class="read" data-story="${z.storyId}">${isRead(z.storyId)?'已读':'正文'} ↗</button>`:z.url?`<a href="${safeText(z.url)}" rel="noreferrer noopener" target="_blank">来源 ↗</a>`:''}</article>`).join('')||`<p>${state.q||state.facet?'未找到匹配的记录。':mode==='follow'?'还没有关注的专题。':'当前没有符合条件的记录。'} <button data-browse>浏览专题 →</button></p>`)+(list.length>state.n?`<button class="next" data-more>继续加载 · 还剩 ${list.length-state.n} 条</button>`:'');
 }
 root.querySelector('input').oninput=e=>{state.q=e.target.value;state.n=35;draw()};
 root.querySelector('select').onchange=e=>{state.facet=e.target.value;state.n=35;draw()};
 root.onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if('days'in d){state.days=+d.days;state.n=35;externalView(el,'recap');el.querySelector('[data-days="'+state.days+'"]').focus({preventScroll:true});return}
  if('fetch'in d){
   const out=root.querySelector('.src-sync span');
   b.disabled=true;out.textContent='正在核对各项目正式发布记录…';
   try{
    const {releases}=await releaseSnapshot();
    out.textContent='本次查到 '+releases.length+' / '+releaseRepos.length+' 个正式版 · 仅预览';
    const links=document.createElement('div');
    for (const repo of releaseRepos) {
     const result=releases.find(x=>x.repo===repo)?.release;
     const link=document.createElement('a');
     link.href='https://github.com/'+repo+'/releases';
     link.target='_blank';link.rel='noopener noreferrer';
     link.textContent=repo+' · '+(result?.tag_name||'查看发布页');
     links.append(link,document.createTextNode('　'));
    }
    out.append(links);
   }catch{out.textContent='检查未完成，请稍后重试。已有资料保留。'}finally{b.disabled=false}
  }
  else if('reload'in d)location.reload();
  else if(d.key!=null)showPage('topics',+d.key,+d.step);
  else if(d.mode){externalView(el,d.mode);el.querySelector('.src-nav [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})}
  else if(d.story!=null)readStory(+d.story);
  else if('more'in d){state.n+=35;draw()}
  else if('browse'in d)showPage('topics',2);
  else if('archive'in d)browse('archive')
 };
 draw()
}
