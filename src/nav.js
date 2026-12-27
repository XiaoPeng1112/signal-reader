
const raw=JSON.parse(document.getElementById('initial').textContent);
const safeText=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
let issues,editions;
function indexEditions(){
issues=raw.issues.map(x=>({published:x.published,channel:x.channel,title:safeText(x.title),note:safeText(x.note),intro:safeText(x.intro),ids:[]}));
editions=[];
for(const [idx,x] of raw.issues.entries()){
 const issue=issues[idx];
 x.items.forEach((s,j)=>{
  const r={key:x.channel+'-'+x.published+'#'+(raw.publicFeed?JSON.stringify([s.brand,s.title]):j),channel:x.channel,published:x.published,links:s.links.map(([l,u])=>[safeText(l),u]),more:s.more?.map(safeText),issue:idx};
  for(const key of ['title','short','summary','category','body','judgment','brand','place'])r[key]=safeText(s[key]);
  r.category||='AI 前沿';r.short||=r.title;r.summary||=r.body.slice(0,110);
  issue.ids.push(editions.length);if(j+1<x.items.length)r.next=editions.length+1;editions.push(r);
 })
}
}
indexEditions();
const shelf={saved:[],read:[],type:0};
// Guest flags stay local. Never replay guest or another account's pending writes after signing in.
const storageScope='signal-'+location.pathname+'-'+(raw.demo?'demo':raw.remote?raw.viewerScope:'guest');
let shelfKey,firstView,previousKeys,flagMap,queue,screenKeys=[],localOnly=!raw.remote;
const localShelves=new Map();
const eventIdentity=(t,z)=>z.storyId!=null?editions[z.storyId].key:[t.brand,z.date,z.title].join('|');
function loadShelf(){
shelfKey=(raw.publicFeed?'signal-'+location.pathname+'-public':storageScope)+'-desk-v2';
let preferences={};
try{preferences=JSON.parse(localStorage.getItem(shelfKey))||{}}catch{}
if(localShelves.has(shelfKey))preferences=localShelves.get(shelfKey);
shelf.type=[0,1,2].includes(preferences.type)?preferences.type:0;
shelf.order=Array.isArray(preferences.order)?preferences.order:null;
firstView=preferences.maxIssue||'';
previousKeys=Array.isArray(preferences.eventKeys)?new Set(preferences.eventKeys):null;
flagMap=new Map(editions.map((r,i)=>[r.key,i]));
queue=new Map((raw.remote&&Array.isArray(preferences.pending)?preferences.pending:[]).map(f=>[f.flag+'|'+f.key,f]));
hydrateFlags(raw.remote?raw.flags:Array.isArray(preferences.flags)?preferences.flags:[]);
}
function hydrateFlags(flags){
 const flagsById=new Map(flags.map(f=>[f.flag+'|'+f.story_id,f]));
 for(const [token,v] of queue){
  if(v.on)flagsById.set(token,{flag:v.flag,story_id:v.key});else flagsById.delete(token)
 }
 const all=[...flagsById.values()];
 for(const k of ['read','saved'])shelf[k]=all.filter(f=>f.flag===k&&flagMap.has(f.story_id)).map(f=>flagMap.get(f.story_id));
 shelf.follow=all.filter(f=>f.flag==='follow').map(f=>f.story_id);
}
loadShelf();
function saveShelf(){
 const flags=['read','saved'].flatMap(flag=>shelf[flag].map(i=>({flag,story_id:editions[i].key}))).concat(shelf.follow.map(story_id=>({flag:'follow',story_id})));
 const state={type:shelf.type,order:shelf.order,flags,pending:[...queue.values()],eventKeys:screenKeys,maxIssue:issues[0].published};
 try{localStorage.setItem(shelfKey,JSON.stringify(state));localShelves.delete(shelfKey)}catch{localShelves.set(shelfKey,state)}
}
let timer,posting=Promise.resolve();
function announce(txt){
 const el=document.getElementById('msg');el.hidden=false;el.textContent=txt;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,3400)
}
function flushMarks(){
 if(!raw.remote)return;
 posting=posting.then(async()=>{
  for(const [token,body] of queue){
   const res=await fetch('/api/flags',{method:'POST',headers:{'Content-Type':'application/json','X-Signal-Viewer':raw.viewerScope},body:JSON.stringify(body),keepalive:true});
   if(!res.ok||!(await res.json()).ok)throw Error();
   if(queue.get(token)===body)queue.delete(token);
   saveShelf()
  }
  localOnly=false;
 }).catch(()=>{localOnly=true;announce('未能同步。已保留本机更改，联网后重试')});
}
function saveMark(i,flag,on){
 const key=flag==='follow'?i:editions[i].key;
 if(raw.remote)queue.set(flag+'|'+key,{key,flag,on});
 saveShelf();
 if(!raw.remote){announce('已保存在此浏览器');return}
 flushMarks();
}
window.addEventListener('online',flushMarks);
window.addEventListener('pageshow',flushMarks);
function pulseHeader(){
 document.querySelectorAll('.issueAction').forEach(b=>b.hidden=!$('workspace').hidden||!editions[storyId]);
 const since=firstView&&issues.filter(s=>s.published>firstView).length;
 const msg=since?'新增 '+since+' 期':issues.length+' 期 · '+editions.length+' 条';
 if(window.publicFeedUI)window.publicFeedUI.render();else{
 $('fresh').textContent=(raw.demo?'公开演示 · ':'简报至 ')+issues[0].published.replaceAll('-','.');
 $('miniFresh').textContent=(raw.demo?'演示 ':'简报至 ')+issues[0].published.slice(5).replace('-','/');
 if(updateReady)showUpdate();
 }
 $('catch').title='查看未读报道'; $('catch').classList.toggle('recent',Boolean(since));$('catch').innerHTML='<strong>'+msg+'</strong> <span class="unread">'+editions.filter((s,i)=>!isRead(i)).length+' 条未读</span>';
}
const staticSupplement=window.supplement.slice();
let eventDay;
function indexTopics(){
const unique=new Map(staticSupplement.map(x=>[x.url,x]));
for(const x of raw.releases||[])unique.set(x.url,x);
window.supplement=[...unique.values()];
buildTopics(editions);
screenKeys=topicData.flatMap(t=>t.steps.map(z=>eventIdentity(t,z)));
eventDay=topicData[0].steps.findIndex(e=>e.date==='2025-01-27'&&e.kind==='市场');
}
indexTopics();
function contextLink(i,inReader=false){
 const r=editions[i],which=r.channel==='gold'?'market':topicFor(r)?.id??null;
 if(which===null)return '';
 const go=which==='market'?'market':'topic';
 const step=topicStepFor(r);
 const attr=go==='market'?(inReader?`data-action="market" data-date="${r.published.slice(0,10)}"`:`onclick="showPage('market','${r.published.slice(0,10)}',-1,3)"`):inReader?`data-step="${step}" data-action="topic" data-i="${which}"`:`onclick="showPage('topics',${which},${step})"`;
 return `<button class="bridge" ${attr}>${icon('history')} ${go==='market'?'查看市场历史':topicData[which].brand+' · 专题追踪'}</button>`
}
function topicMatches(value){
 const query=normalTerm(value);if(!query)return '';
 const matches=[];
 for(const t of topicData){
  const byName=normalTerm(t.brand).includes(query);
  const hits=t.steps.filter(z=>z.storyId==null&&(normalTerm(z.search).includes(query)||byName));
  for(const e of hits)matches.push({t,e,rank:normalTerm(e.title).includes(query)?0:2});
  if(!hits.length){
   const e=t.steps.findLast(n=>normalTerm(n.title).includes(query))||t.steps.findLast(n=>normalTerm(n.search).includes(query));
   if(e||byName||normalTerm(t.model).includes(query))matches.push({t,e:e||t.steps.at(-1),rank:1});
  }
 }
 const html=matches.sort((a,b)=>a.rank-b.rank||b.e.date.localeCompare(a.e.date)).map(({t,e})=>`<button class="item" data-action="topic" data-i="${t.id}" data-step="${e.idx}"><span class="mark">${icon('layers')}</span><span class="grow"><span class="label">${e.date} · ${t.brand} · ${e.storyId==null?'独立资料':'专题'}</span><b>${e.title}</b></span>${icon('chevron-right')}</button>`).join('');
 return html+(/黄金|纳指|纳斯达克|标普|sp500|nasdaq|deepseek|美联储|市场回放|金价|r1/i.test(query)?'<button class="item" data-action="replay"><span class="grow"><span class="label">历史行情 · 2025.01</span><b>DeepSeek R1 事件与三项资产复盘</b></span></button>':'');
}
let browsePosition,returnSearch,previousPage,lastSection;
function returnDesk(){
 if(previousPage&&!returnSearch){const fn=previousPage;previousPage=null;fn();return}
 previousPage=null;lastSection='';
 $('workspace').hidden=true;$('grid').hidden=false;paint(false);world.resize();
 if(browsePosition){window.scrollTo(0,browsePosition.y);$('feed').scrollTop=browsePosition.list}
 const cb=returnSearch;returnSearch=null;cb?.()
}
function showPage(type,id=0,step=-1,tab=0){
 moreChannels(false);const scene=$('workspace'),isTopic=type==='topics',external=type==='sources';
 if(scene.hidden)browsePosition={y:scrollY,list:$('feed').scrollTop};
 if(!scene.hidden&&lastSection==='sources'&&!external&&!returnSearch){
   const y=scrollY;
   previousPage=()=>{showPage('sources',sourceState.mode);scrollTo(0,y)};
 }
 if(!scene.hidden&&lastSection==='topics'&&type==='market'&&typeof id==='string'&&!returnSearch){
   const anchor=$('module').activeNode,y=scrollY,from=previousPage;
   previousPage=()=>{previousPage=from;showPage('topics',anchor?.id??2,anchor?.step??-1);scrollTo(0,y)};
 }
 lastSection=type;
 $('goback').textContent=returnSearch?'返回阅读':previousPage?'返回上一页':ch?'返回频道':'返回总览';
 const big=document.querySelector('.panel.big');if(big)enlarge(big);
 $('grid').hidden=true;scene.hidden=false;pulseHeader();
 [...$('nav').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.channel===(isTopic?'6':external?'7':type==='bench'?'8':'2')));
 $('headline').textContent=isTopic?'AI 专题':external?'动态追踪':type==='bench'?'模型评测与对照':'金融市场';
 $('module').onselecttopic=null;
 if(type==='bench'){
  $('further').hidden=true;
  mountPair($('module'),editions[storyId]?topicFor(editions[storyId])?.id??2:2,-1,'bench');
  window.scrollTo(0,0);return
 }
 if(external){$('further').hidden=true;externalView($('module'),typeof id==='string'?id:'public');window.scrollTo(0,0);return}
 if(isTopic){
  topicReview($('module'),{id,step},()=>showPage('replay'));
  if(tab)$('module').querySelector('[data-topic-action="tab:'+tab+'"]')?.click();
 }else if(type==='replay'){marketReplay($('module'),()=>showPage('topics',0,eventDay));$('module').insertAdjacentHTML('afterbegin','<button class="backhistory" onclick="showPage(\'market\')">← 市场历史与宏观事件</button>')}
 else{marketHistory($('module'),typeof id==='string'?id:undefined,tab===3);$('further').hidden=true;window.scrollTo(0,0);return}
 function relatedIssues(selected) {
 const links=isTopic?sorted.filter(i=>topicFor(editions[i])?.id===selected):sorted.filter(i=>editions[i].channel==='gold');
 $('further').hidden=!links.length;
 $('further').innerHTML='<h3>相关简报</h3>'+links.map(i=>`<button onclick="readStory(${i})"><time>${editions[i].published.slice(0,10)}</time>${editions[i].short}${icon("book-open")}</button>`).join('');
 }
 relatedIssues(id);
 $('module').onselecttopic=relatedIssues;
 window.scrollTo(0,0)
}
window.addEventListener('pageshow',saveShelf)
let updateReady=false;
function showUpdate(){
 $('fresh').innerHTML='<button onclick="location.reload()">有新内容，点此加载</button>';
 $('miniFresh').innerHTML='<button onclick="location.reload()">加载更新 ↻</button>'
}
async function checkLatest(){
 if(document.hidden||!raw.remote||updateReady)return;flushMarks();
 try{await posting;const r=await fetch('/api/briefs',{cache:'no-store'});if(!r.ok)return;const state=await r.json();
 if((state.sge?.at(-1)?.date||"")>(raw.sge?.at(-1)?.date||"")||(state.releases?.length||0)!==(raw.releases?.length||0)||state.issues.length!==issues.length||state.issues[0]?.published>issues[0].published){updateReady=true;showUpdate();return}
 if(state.viewerScope!==raw.viewerScope){location.reload();return}
 if(state.remote){hydrateFlags(state.flags);window.dispatchEvent(new Event('shelfchange'));saveShelf()}
 }catch{}
}
document.addEventListener('visibilitychange',checkLatest);
async function checkNewIssues(){
 if(!raw.remote||document.hidden||updateReady)return;
 try{
  const res=await fetch('/api/status',{cache:'no-store'});
  if(!res.ok)return;
  const snapshot=await res.json();
  if((snapshot.sgeLatest||"")>(raw.sge?.at(-1)?.date||"")||snapshot.records?.length>issues.length||snapshot.records?.some(r=>r.published>issues[0].published)||snapshot.releases>(raw.releases?.length||0)){
   updateReady=true;showUpdate()
  }
 }catch{}
}
if(raw.remote)setInterval(checkNewIssues,300000);

if(!raw.demo&&!raw.pages){
 const userAction=document.getElementById('userAccess');
 userAction.textContent=raw.remote?'退出':'登录';
 userAction.href=(raw.remote?'/signout-with-chatgpt':'/signin-with-chatgpt')+'?return_to=%2F';
 userAction.hidden=false;
}
if(!issues.some(r=>r.channel==='gold')) document.getElementById('goldExcerpt').remove();
