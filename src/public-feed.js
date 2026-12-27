// Only the static Pages build loads this script. The request never carries a viewer ID or page content.
(()=>{
 'use strict';
 if(!raw.pages)return;
 const endpoint='https://signal-brief-desk.well-bell-7329.chatgpt.site/api/public-feed';
 const cacheKey='signal-'+location.pathname+'-public-feed-v1';
 const demonstration={...raw,publicFeed:false};
 const interval=300000,limit=5*1024*1024;
 const invalid=()=>{throw Error('Invalid public feed')};
 const isText=(s,max)=>typeof s==='string'&&s.length<=max&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(s);
 function text(s,max,optional=false){
  if(optional&&s==null)return '';
  if(!isText(s,max)||!optional&&!s.trim())invalid();
  return s.trim()
 }
 const list=(rows,max)=>Array.isArray(rows)&&rows.length<=max?rows:invalid();
 const day=d=>typeof d==='string'&&/^20\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
 const utc=s=>typeof s==='string'&&day(s.slice(0,10))&&/^20\d\d-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,9})?Z$/.test(s);
 function https(s){
  if(!isText(s,4096)||!/^https:\/\/[^/\s]/i.test(s)||/[\s\\<>"\x00-\x1f]/.test(s))return '';
  try{const u=new URL(s);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}
  return ''
 }
 // Allowlist new objects field by field, including when restoring localStorage.
 // Do not persist the original server response, task text, flags or any extra fields.
 function validate(input){
  if(input?.schema!==1||input.updatedAt!==null&&!utc(input.updatedAt))invalid();
  const seen=new Set();
  const issues=list(input.issues,500).map(({channel,published,title,items})=>{
   if(!['ai','tech','evening'].includes(channel)||typeof published!=='string'||!day(published.slice(0,10))||
      !/^.{10} (?:[01]\d|2[0-3]):[0-5]\d$/.test(published)||seen.has(channel+published))invalid();
   seen.add(channel+published);
   const entries=list(items,150).map(({brand,title,category,place,summary,links})=>{
    const refs=list(links,64).flatMap(pair=>{
     if(!Array.isArray(pair)||pair.length!==2||!isText(pair[0],500))return [];
     const url=https(pair[1]);
     return url?[[pair[0].trim()||new URL(url).hostname,url]]:[];
    });
    return {brand:text(brand,200,true),title:text(title,720),category:text(category,200,true),
      place:text(place,200,true),summary:text(summary,6000),links:refs}
   });
   if(!entries.length)invalid();
   return {channel,published,title:text(title,720),items:entries}
  }).sort((a,b)=>b.published.localeCompare(a.published));
  if(!issues.length)invalid();
  const releases=list(input.releases,2500).flatMap(({title,brand,date,body,url,source})=>{
   const ref=https(url);
   return ref&&day(date)?[{title:text(title,720),brand:text(brand,200),date,body:text(body,12000,true),url:ref,source:text(source,300)}]:[]
  });
  const sge=sgeGold.read(list(input.sge,5000).filter(x=>x&&day(x.date)&&https(x.url)&&isText(x.source,300)))
    .map(({date,close,url,source})=>({date,close,url,source}));
  return {schema:1,updatedAt:input.updatedAt,issues,releases,sge}
 }
 function publicData(snapshot){
  const {issues,releases,sge}=snapshot;
  const rows=issues.map(x=>({
   channel:x.channel,published:x.published,title:x.title,
   intro:'本期收录 '+x.items.length+' 条公开摘要，详见各条来源。',
   note:'公开摘要 · 北京时间',
   original:[x.title,...x.items.flatMap(s=>[s.title,s.summary])].join('\n'),
   items:x.items.map(s=>({...s,short:s.title,body:s.summary,judgment:''}))
  }));
  return {pages:true,publicFeed:true,demo:false,remote:false,issues:rows,releases,sge,flags:[],stored:0}
 }
 function restore(){
  try{
   const value=localStorage.getItem(cacheKey);
   if(value&&value.length<=limit){
    const {feed,received}=JSON.parse(value);
    if(utc(received))return {feed:validate(feed),received}
   }
  }catch{}
  return null
 }
 let latest=restore(), active=null, busy=false, failed=!!latest, demoChosen=false;
 const sameContent=(a,b)=>a===b||(a&&b&&JSON.stringify([a.issues,a.releases,a.sge])===JSON.stringify([b.issues,b.releases,b.sge]));
 function apply(snapshot){
  if(sameContent(active?.feed,snapshot?.feed)){active=snapshot;return}
  saveShelf();
  active=snapshot;
  Object.assign(raw,snapshot?publicData(snapshot.feed):demonstration);
  indexEditions();loadShelf();indexTopics();buildDirectory();indexDesk();timeScope.resetDates();
  Object.assign(sourceState,{mode:'',q:'',facet:'',n:35,days:7});
  $('module').replaceChildren();$('further').replaceChildren();
  $('module').onselecttopic=null;
  browsePosition=null;
  if(!compact())orderPanels(Array.isArray(shelf.order)?shelf.order:panels.map(e=>e.id));
  const scenario=[...document.querySelectorAll('.calc input')].map(el=>el.value);
  market();
  if(scenario.some(Boolean)){
   scenario.forEach((value,i)=>{$('num'+i).value=value});calc()
  }
  channel(0);saveShelf()
 }
 const panel=document.createElement('dialog');
 panel.id='publicFeedPanel';
 panel.setAttribute('aria-labelledby','publicFeedTitle');
 panel.innerHTML=`<header><h2 id="publicFeedTitle">简报更新</h2><button id="publicFeedClose" aria-label="关闭">${icon('x')}</button></header>
 <p id="publicFeedState" role="status"></p>
 <dl><dt>当前内容</dt><dd id="publicFeedSource"></dd>
 <dt>最近一期</dt><dd id="publicFeedIssue"></dd><dt>数据更新</dt><dd id="publicFeedUpdated"></dd>
 <dt>上次取回</dt><dd id="publicFeedReceived"></dd><dt>开源发布</dt><dd id="publicFeedReleases"></dd>
 <dt>上金所收盘</dt><dd id="publicFeedGold"></dd></dl>
 <p>最多展示最近 500 期公开摘要。时间均为北京时间。打开页面、回到前台及每 5 分钟检查一次。阅读状态和收藏只保存在此浏览器，演示与公开摘要分开记录。</p>
 <div><button id="publicFeedToggle"></button><button id="publicFeedRefresh">${icon('refresh-cw')} 立即刷新</button></div>`;
 document.body.append(panel);
 const refresh=$('publicFeedRefresh'), toggle=$('publicFeedToggle');
 const worktop=document.querySelector('#workspace .worktop');
 if(worktop){
  const slot=document.createElement('span');
  slot.id='workFresh';
  worktop.insertBefore(slot,worktop.lastElementChild)
 }
 const stamps=['fresh','miniFresh',...(worktop?['workFresh']:[])].map(id=>{
  const btn=document.createElement('button');
  btn.className='feedStatus';
  btn.setAttribute('aria-haspopup','dialog');
  btn.setAttribute('aria-controls',panel.id);
  btn.onclick=()=>{render();panel.showModal()};
  $(id).replaceChildren(btn);return btn
 });
 const bj=s=>s?new Date(Date.parse(s)+8*36e5).toISOString().slice(0,16).replace('T',' '):'—';
 function render(){
  const pending=latest&&active!==latest&&!demoChosen;
  const mode=!active?'demo':failed||pending?'cache':'live';
  const title={demo:'演示',live:'公开摘要',cache:'上次缓存'}[mode];
  const headline=issues[0].published;
  document.documentElement.dataset.feed=mode;
  document.title='SIGNAL · '+(mode==='demo'?'简报演示':title);
  const action=document.querySelector('.stats .issueAction');
  if(action?.lastChild?.nodeType===3)action.lastChild.textContent=raw.publicFeed?'整期阅读':issueLabel();
  stamps.forEach((btn,i)=>{
   const label=pending?(i===1?'有更新':title+' · 有更新'):title;
   const date=i===1?headline.slice(2,10).replaceAll('-','/'):headline.replaceAll('-','.');
   btn.innerHTML='<span>'+label+'</span> <time>'+date+'</time>'+(i===1?'':icon('chevron-down'));
   btn.title=title+' · 最近一期 '+headline+'（北京时间） · 查看更新或切换数据';
   btn.setAttribute('aria-label',btn.title);
  });
  $('publicFeedSource').textContent=title+' · '+issues.length+' 期 / '+editions.length+' 条';
  $('publicFeedIssue').textContent=headline;
  $('publicFeedUpdated').textContent=active?bj(active.feed.updatedAt):'内置历史示例';
  $('publicFeedReceived').textContent=active?bj(active.received):'—';
  $('publicFeedGold').textContent=raw.sge.at(-1)?.date||'暂无收盘记录';
  $('publicFeedReleases').textContent=active?raw.releases.length+' 条公开记录':'内置历史资料';
  $('publicFeedState').textContent=busy?'正在检查公开数据…':pending?'新内容已就绪，点按下方按钮查看。':
   failed?(active?'本次更新未成功，正在显示上次取回的数据。':demoChosen?'当前为演示，公开数据暂时无法刷新。':'公开数据暂不可用，正在显示本地演示。'):
   active?'当前显示公开摘要和来源链接。':'当前显示六期历史演示，可切换查看公开摘要。';
  toggle.textContent=pending?'查看更新':active?'查看演示':'查看公开摘要';
  toggle.disabled=!active&&!latest;
  refresh.disabled=busy;
  refresh.setAttribute('aria-busy',String(busy))
 }
 // Never replace a user's open article, date picker, chart or in-progress calculation.
 function idle(){
  return ![...document.querySelectorAll('.calc input')].some(el=>el.value)&&$('workspace').hidden&&!document.querySelector('dialog[open],.panel.big,.calc input:focus')&&
   document.documentElement.style.overflow!=='hidden'&&viz===-1&&!place&&
   !timeScope.active()&&!unreadOnly&&!ch&&!mapSelection&&!$('feed').scrollTop&&!$('eye').scrollTop
 }
 function maybeApply(force=false){
  if(latest&&!demoChosen&&(force||sameContent(active?.feed,latest.feed)||idle()))apply(latest)
 }
 async function check(manual=false){
  if(busy)return;
  busy=true;render();
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),10000);
  try{
   const response=await fetch(endpoint,{method:'GET',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',
    cache:'no-store',redirect:'error',signal:controller.signal});
   if(!response.ok||Number(response.headers.get('content-length'))>limit)invalid();
   const body=await response.text();
   if(body.length>limit)invalid();
   const feed=validate(JSON.parse(body));
   latest={feed,received:new Date().toISOString()};
   failed=false;
   try{localStorage.setItem(cacheKey,JSON.stringify(latest))}catch{}
  }catch{failed=true}
  finally{clearTimeout(timeout);busy=false}
  if(!failed)maybeApply(manual&&panel.open);
  render()
 }
 $('publicFeedClose').onclick=()=>panel.close();
 panel.addEventListener('click',e=>{if(e.target===panel){
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
 }});
 toggle.onclick=()=>{
  demoChosen=!!active&&active===latest;
  apply(demoChosen?null:latest);render();panel.close()
 };
 refresh.onclick=()=>check(true);
 window.publicFeedUI={render};
 panel.addEventListener('close',()=>{maybeApply();render()});
 if(latest)apply(latest);
 check();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 window.addEventListener('pageshow',event=>{if(event.persisted)check()});
 setInterval(()=>check(),interval);
})();
