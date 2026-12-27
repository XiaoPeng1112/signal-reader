
const $=id=>document.getElementById(id);
const navi=[['globe','全球总览'],['cpu','AI 前沿'],['coins','金融市场'],['git-branch','开发技术'],['moon','AI 晚报'],['archive','简报归档'],['layers','AI 专题'],['radar','动态追踪'],['chart-no-axes-combined','模型评测']];
let sorted,groups;
function indexDesk(){
sorted=issues.flatMap(s=>s.ids);
groups=[sorted,sorted.filter(i=>editions[i].channel==='ai'),sorted.filter(i=>editions[i].channel==='gold'),sorted.filter(i=>editions[i].channel==='tech'),sorted.filter(i=>editions[i].channel==='evening')];
for(const p of sites)p.items.length=0;
for(let i=0;i<editions.length;i++){
 const s=editions[i],pt=sites.find(x=>x.label===s.place)||sites.find(x=>x.brands.includes(s.brand));
 if(pt)pt.items.push(i)
}
for(const p of sites)p.items.sort((a,b)=>stamp(b).localeCompare(stamp(a)));
updateStreamLabels()
}
function updateStreamLabels(){
 for(const b of $('streams').children){
  const i=+b.dataset.feed;
  b.title=i===2&&!groups[2].length?'查看黄金行情':b.textContent+' · '+groups[i].length+' 条'
 }
}
function activeIssue(){return $('workspace').hidden?(editions[storyId]?.issue??-1):-1}
let viz=-1,graphChoice=null;
function activeTopic(tab=0){setViz(tab)}
function setViz(tab,refresh=false){
 if(refresh&&viz===-1)return;
 const host=$('inspect'),geo=$('geo');
 viz=tab;
 geo.querySelectorAll('.tabs button').forEach((b,j)=>{b.classList.toggle('on',j===tab+1);b.setAttribute('aria-pressed',j===tab+1)});
 geo.querySelector('.map').hidden=geo.querySelector('.timeline').hidden=tab!==-1;
 host.hidden=tab===-1;
 if(tab===-1){graphChoice=null;host.replaceChildren();delete host.dataset.key;world.resize();return}
 if(graphChoice?.story!==storyId)graphChoice=null;
 const r=editions[storyId],t=graphChoice?topicData[graphChoice.id]:topicFor(r),key=tab+'/'+storyId;
 if(refresh&&host.dataset.key===key)return;
 host.dataset.key=key;host.scrollTop=0;
 if(!t){host.innerHTML=r?.channel==='gold'?'<div class="blank">当前是黄金简报。<button onclick="showPage(\'market\')">查看市场时间线</button></div>':'<div class="blank">当前没有可关联的报道。<button onclick="channel(6)">浏览 AI 专题</button></div>';return}
 const step=graphChoice?t.steps.length-1:topicStepFor(r);
 host.innerHTML=`<div class="inspectHead"><b>${t.brand}　·　${t.steps.length} 条记录</b><button onclick="showPage('topics',${t.id},${step},${tab})">完整专题</button></div><div class="inspectBody"></div>`;
 const body=host.lastElementChild;
 if(tab===1)mountNetwork(body,t.id,step);
 else if(tab===2)mountPair(body,t.id,step);
 else body.innerHTML=t.steps.slice().reverse().map(e=>`<button class="timeEntry ${e.idx===step?'now':''}" onclick="showPage('topics',${t.id},${e.idx})"><time>${e.date} · ${labelStage(e)}</time><b>${e.title}</b><span>${e.body}</span></button>`).join('');
}
const sites=[
 ['ams',4.9,52.37,'阿姆斯特丹'],['sin',103.82,1.35,'新加坡'],['ny',-74,40.7,'纽约',['Hugging Face','CBS News']],
 ['sv',-122.1,37.42,'硅谷',['Meta','NVIDIA','Google','Gemini','vLLM','GitHub','Character.AI','Playwright']],
 ['sf',-122.44,37.76,'旧金山',['OpenAI','Anthropic','Codex','Perplexity','Andon Labs']],
 ['dc',-77.04,38.91,'华盛顿',['美国国会']],['lon',-.1,51.5,'伦敦',['Google DeepMind','Stability AI']],
 ['bj',116.4,39.9,'北京',['Kimi','字节跳动','可灵','智谱','面壁智能']],
 ['jp',139.7,35.7,'东京',['Sakana AI','LLM-jp','日本数字厅']],['hz',120.15,30.28,'杭州',['DeepSeek','阿里云','蚂蚁 Ling']],
 ['sh',121.47,31.23,'上海',['上海黄金交易所','MiniMax','商汤']],['sz',114.05,22.5,'深圳',['腾讯混元','腾讯 TRTC']],
 ['par',2.35,48.86,'巴黎',['Mistral AI']],['tor',-79.39,43.65,'多伦多',['Cohere']],['del',77.21,28.61,'新德里',['印度电子和信息技术部']]
].map(([id,lon,lat,label,brands=[]])=>({id,lon,lat,label,brands,items:[],color:'var(--channel-ai)'}));
const stamp=i=>editions[i].published;
const md=i=>stamp(i).slice(5,10).replace('-','/');

indexDesk();
const timeOf=i=>stamp(i).slice(11);
let ch=0,place=null,storyId=sorted[0],unreadOnly=false;
const compact=()=>matchMedia('(max-width:830px)').matches;
let lastTop=0;
const timeScope=issueRange();
document.querySelectorAll('[data-glyph]').forEach(el=>el.innerHTML=icon(el.dataset.glyph));
function moreChannels(open){
 $('channelsMenu').setAttribute('aria-expanded',open);
 $('channelsMenu').setAttribute('aria-label',open?'收起频道':'展开频道');
 $('channelsMenu').innerHTML=icon(open?'x':'menu');
 $('nav').classList.toggle('expanded',open)
}
$('channelsMenu').onclick=()=>moreChannels(!$('nav').classList.contains('expanded'));
$('nav').innerHTML=[0,6,8,7,2,5].map(i=>[...navi[i],i]).map(([ic,n,i])=>`<button data-channel="${i}" onclick="channel(${i})">${icon(ic)}<span>${n}</span></button>`).join('');
$('streams').innerHTML=[[0,'全部'],[1,'AI 早报'],[4,'AI 晚报'],[3,'开发'],[2,'黄金']].map(([i,n])=>`<button data-feed="${i}" title="${n} · ${groups[i].length} 条" onclick="switchFeed(${i})">${n}</button>`).join('');
updateStreamLabels();
$('inspect').addEventListener('network-topic',e=>{
 const t=topicData[e.detail.id],bar=$('inspect').querySelector('.inspectHead');
 if(!t||!bar)return;
 graphChoice={story:storyId,id:t.id};
 bar.querySelector('b').textContent=t.brand+'　·　'+t.steps.length+' 条记录';
 bar.querySelector('button').onclick=()=>showPage('topics',t.id,-1,1);
});
$('asrch').setAttribute('aria-label','搜索简报与专题');
$('asrch').innerHTML=icon('search')+'<span>搜索简报与专题</span><kbd>⌘ K</kbd>';
document.querySelectorAll('[data-symbol]').forEach(b=>{b.innerHTML=icon(b.dataset.symbol);b.setAttribute('aria-label',b.title)});
const slots=[...document.querySelectorAll('.slot')],panels=slots.map(s=>s.firstElementChild);
let source;
function orderPanels(keys){if(keys.length!==4||new Set(keys).size!==4||!keys.every(k=>panels.find(e=>e.id===k)))return;
 keys.forEach((key,i)=>slots[i].append($(key)));world.resize()}
function resetLayout(){orderPanels(panels.map(e=>e.id));shelf.order=null;saveShelf()}
function enlarge(box){
 const was=box.classList.contains('big');
 panels.forEach(p=>{p.classList.remove('big');p.querySelector('.max').innerHTML=icon('maximize');p.querySelector('.max').title='放大面板'})
 if(!was){box.classList.add('big');box.querySelector('.max').innerHTML=icon('shrink');box.querySelector('.max').title='还原面板'}
 document.body.style.overflow=was?'':'hidden';world.resize()
}
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector(':modal')&&!e.composedPath().some(el=>el instanceof HTMLDialogElement&&el.open)){const p=document.querySelector('.big');if(p)enlarge(p)}});
panels.forEach(p=>{
 const bar=p.querySelector('.tbar');
 bar.insertAdjacentHTML('afterbegin',`<div class="drag" draggable="true" title="拖动标题栏交换面板">${icon('grip-vertical')}<span>${bar.dataset.t}</span></div>`);
 bar.insertAdjacentHTML('beforeend',`<button class="max" title="放大面板" aria-label="放大或还原面板">${icon('maximize')}</button>`);
 bar.querySelector('.max').onclick=()=>enlarge(p);
 const handle=bar.firstElementChild;
 handle.ondblclick=()=>enlarge(p);
 handle.ondragstart=e=>{if(compact()||p.classList.contains('big')){e.preventDefault();return}source=p;e.dataTransfer.setData('text/plain',p.id);e.dataTransfer.effectAllowed='move'};
 handle.ondragend=()=>{source=null;slots.forEach(s=>s.classList.remove('over'))}
});
slots.forEach(s=>{
 s.ondragover=e=>{if(source){e.preventDefault();s.classList.add('over')}};
 s.ondragleave=e=>{if(!s.contains(e.relatedTarget))s.classList.remove('over')};
 s.ondrop=e=>{e.preventDefault();s.classList.remove('over');if(!source||s.contains(source))return;
 const from=source.parentElement;from.append(s.firstElementChild);s.append(source);source=null;slots.forEach(x=>x.classList.remove('over'));
 shelf.order=slots.map(x=>x.firstElementChild.id);saveShelf();world.resize()}
});
const world=createSignalMap($('plane'),id=>{
 const p=sites.find(x=>x.id===id);
 if(place===p){place=null;paint(true);return}
 place=p;storyId=p.items.find(i=>eligible().includes(i))??-1;
 if(storyId<0)return;
 paint(true);if(!compact())world.focus(p.lon,p.lat)
 if($('geo').classList.contains('big'))enlarge($('geo'));
 if(compact())$('stream').scrollIntoView({behavior:'smooth',block:'start'});
});
if(Array.isArray(shelf.order)&&!compact())orderPanels(shelf.order);
function homeView(){mapSelection=false;place=null;world.home();paint(false)}
function related(i){
 if(place)return place;
 return sites.find(s=>s.items.includes(i))
}
function channel(c){
 moreChannels(false);
 if(c!==5){returnSearch=previousPage=null;lastSection=''}
 if(c===5){browse('archive');return}
 if(c===8){showPage('bench');return}
 if(c===7){showPage('sources');return}
 if(c===6){showPage('topics',topicDirectory.sorted('heat')[0]?.id??2,-1);return}
 if(c===2){showPage('market');return}
 document.querySelector('#workspace').hidden=true;$('grid').hidden=false;window.scrollTo(0,0);
 setViz(-1);ch=c;place=null;unreadOnly=false;storyId=groups[c][0];timeScope.preset(0);
 if(compact()){window.scrollTo(0,0);}
}

function switchFeed(c){
 if(c===2&&!groups[2].length){showPage("market");return}
 graphChoice=null;
 ch=c;place=null;mapSelection=false;mobileLimit=20;
 storyId=eligible()[0]??-1;paint(true)
}
function clearAll(){unreadOnly=false;timeScope.preset(0)}
function filterUnread(){unreadOnly=!unreadOnly;place=null;storyId=eligible()[0]??-1;paint(true)}
function eligible(){return groups[ch].filter(i=>timeScope.contains(i)&&(!unreadOnly||!isRead(i)))}
function select(i){
 if(i===storyId&&!compact()){readStory(i);return}
 mapSelection=true;
 if(compact()||$('stream').classList.contains('big')){storyId=i;paint(false);readStory(i);return}
 lastTop=$('feed').scrollTop;
 storyId=i;const p=related(i);
 if(p){world.focus(p.lon,p.lat)}else{world.home()}
 paint(false);$('feed').scrollTop=lastTop
}

function details(){
 const i=storyId,s=editions[i];$('asave').style.display=$('afull').style.display=s?'flex':'none';
 if(!s){$('eye').innerHTML='<p>当前筛选范围内没有简报记录。</p>';return}
 $('asave').innerHTML=icon(isSaved(i)?'bookmark-check':'bookmark');$('asave').style.color=isSaved(i)?'var(--green)':'';
 $('asave').setAttribute('aria-label',isSaved(i)?'取消收藏':'收藏当前报道');$('asave').setAttribute('aria-pressed',isSaved(i)); $('asave').title=isSaved(i)?'取消收藏':'收藏当前报道';
 $('asave').onclick=()=>toggleSaved(i);$('afull').onclick=()=>readStory(i);
 if($('eye').dataset.story!==s.key){$('eye').scrollTop=0;$('eye').dataset.story=s.key}
 $('eye').innerHTML=`<div class="meta"><strong style="--c:var(--green)">${s.brand}</strong>${s.category}<time>${md(i)}　${timeOf(i)}</time></div>
 <b>${s.title}</b><div class="bridges">${contextLink(i)}<button class="bridge" onclick="readerGo('original',${s.issue})">${icon('book-open')} ${s.channel==='gold'?'本期市场原文摘录':'整期'+issueLabel()}</button></div><p>${s.body.replaceAll('\n','<br>')}</p>
 ${s.judgment?`<div class="insight"><span class="mint">简报判断　</span>${s.judgment}</div>`:''}
 <div class="links">${s.links.map(([n,u])=>`<a href="${safeText(u)}" rel="noopener noreferrer" target="_blank">${icon('link')}${n}</a>`).join('')}</div>
 <div class="tools"><button onclick="readStory(${i})">${icon('book-open')}展开阅读</button><button onclick="toggleRead(${i})">${icon('check-check')}${isRead(i)?'标为未读':'标为已读'}</button></div>`
}
let mobileLimit=14,mapSelection=false;
function paint(reset=false){
 if(reset){mobileLimit=14;mapSelection=false}
 const base=eligible(),list=place?base.filter(i=>place.items.includes(i)):base;
 if(!list.includes(storyId)){storyId=list[0]??-1}
 pulseHeader();setViz(viz,true);
 const p=related(storyId);
 [...$('nav').children].forEach((b,i)=>b.setAttribute('aria-pressed',Number(b.dataset.channel)===0));
 for(const b of $('streams').children)b.setAttribute('aria-pressed',ch===Number(b.dataset.feed));
 const visibleIds=new Set(base);
 const points=sites.flatMap(({items,...p})=>{
  // Site items are newest first. A city can have different channels in different ranges.
  const matching=items.filter(i=>visibleIds.has(i));
  return matching.length?[{...p,channel:editions[matching[0]].channel,count:matching.length}]:[]
 });
 world.update(points,place?.id||(mapSelection?p?.id:null));
 $('mapmode').textContent=(place?place.label:'GLOBAL')+' / '+timeScope.code();
 timeScope.draw();
 const active=place||timeScope.active()||unreadOnly;
 $('sort').innerHTML=`<span aria-live="polite">${place?place.label:timeScope.active()?timeScope.label():(ch===2?'黄金简报':ch===0?'全部简报':navi[ch][1])}<em>${list.length} 条</em></span>${active?'<button onclick="clearAll()">'+icon('x')+'清除筛选</button>':list.length?'<button onclick="browse(\'sources\')">'+icon('link')+'本期来源</button>':''}`;
 $('unreadBtn').innerHTML=icon(unreadOnly?'check':'list-filter')+'只看未读';
 $('unreadBtn').setAttribute('aria-pressed',unreadOnly);
 const sy=$('feed').scrollTop;
 $('feed').innerHTML=list.slice(0,compact()?mobileLimit:list.length).map(i=>{
   const s=editions[i],color=s.channel==='evening'?'var(--channel-evening)':s.channel==='gold'?'var(--channel-gold)':s.channel==='tech'?'var(--channel-tech)':'var(--channel-ai)'
   return `<button aria-pressed="${i===storyId}" class="entry ${i===storyId?'cur':''} ${isRead(i)?'read':''}" onclick="select(${i})"><span class="meta"><strong style="--c:${color}">${s.category}</strong>${s.brand}<time>${md(i)}　${timeOf(i)}</time></span><b>${s.title}</b><small>${s.links.length?icon('link')+' '+s.links.length+' 个来源':raw.publicFeed?'公开摘要':'简报正文'}${isSaved(i)?'　'+icon('bookmark-check')+' 已收藏':''}${isRead(i)?'　已读':''}<span class="readEntry">${icon('book-open')}阅读</span></small></button>`
 }).join('')||`<div class="blank">${icon('archive')}${unreadOnly?'当前范围没有未读内容':'所选日期内暂无该频道的简报'}<button onclick="${groups[ch].length?'clearAll()':'switchFeed(0)'}">${groups[ch].length?'清除筛选':'查看全部频道'}</button></div>`;
 if(compact()&&mobileLimit<list.length)$('feed').insertAdjacentHTML('beforeend','<button class="next" onclick="mobileLimit+=20;paint(false)">继续加载 · 还剩 '+(list.length-mobileLimit)+' 条</button>');
 if(ch===3)$('feed').insertAdjacentHTML('afterbegin','<div class="dev-links"><a href="https://github.com/trending" target="_blank" rel="noopener noreferrer">GitHub 趋势 · 打开实时榜单</a></div>')
 $('feed').scrollTop=reset?0:sy;
 if(reset||$('eye').dataset.i!==String(storyId))$('eye').scrollTop=0;
 $('eye').dataset.i=storyId;details()

}
function market(){
 const records=raw.issues.map((r,i)=>({i,r})).filter(({r})=>r.channel==='gold'&&/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(r.published)).sort((a,b)=>a.r.published.localeCompare(b.r.published));
 const last=records.at(-1),event=window.macroData.events.at(-1);
 const closes=window.sgeGold?.read(raw.sge)||[];
 const summary=closes.length?window.sgeGold.cover(closes,last?.i??-1):last?
  `<div class="goldhd"><span>最近黄金简报</span><span>${last.r.published}</span></div>
   <button class="review-jump" onclick="readerGo('original',${last.i})">${safeText(last.r.title)} · 阅读摘录</button>`:'';
 $('money').innerHTML=`${summary}<button class="review-jump" onclick="showPage('market')">${icon('chart-line')} 标普 500 · 纳指 100 · 美国黄金期货　查日线</button>
 <button class="review-jump" onclick="showPage('replay')">事件回放　2025/01/27 · DeepSeek R1</button>
 <div class="quotes"><button onclick="showPage('replay')"><small>标普 500</small><b>6,012.28</b><em>−1.46%</em></button><button onclick="showPage('replay')"><small>纳指 100</small><b>21,127.28</b><em>−2.97%</em></button><button onclick="showPage('replay')"><small>美国黄金期货</small><b>$2,738.40</b><em>−1.46%</em></button></div>
 <p class="notes">当日股指收盘点位及黄金期货美元／金衡盎司报价，涨跌幅均相对上一交易日。</p>
 <button class="more" onclick="enlarge($('market'))">${icon('chart-line')}　黄金试算与历史日历</button>
 <div class="calc"><b>历史情景试算</b><p class="notes">仅在当前页面计算，输入值不保存。未计交易费用。</p>
 ${['持有克数','买入均价（元/克）','赎回报价（元/克）'].map((s,i)=>`<label>${s}<input aria-label="${s}" id="num${i}" type="number" inputmode="decimal" min="0" step="any" placeholder="手动输入" oninput="calc()"></label>`).join('')}
 <output id="pnl"></output></div>
 ${event?`<b>美国宏观日历</b><button class="review-jump" onclick="showPage('market','${event.date}')">${event.date}　${safeText(event.title)}</button>`:''}`
}
function calc(){
 const [units,cost,bid]=[0,1,2].map(i=>$('num'+i).valueAsNumber);
 $('pnl').textContent=[units,cost,bid].every(x=>Number.isFinite(x)&&x>0)?'估算盈亏 '+((bid-cost)*units).toFixed(2)+' 元　'+((bid/cost-1)*100).toFixed(2)+'%':'请填写三个正数。'
}
function clock(){$('stamp').textContent='北京时间　'+new Date().toLocaleTimeString('zh-CN',{hour12:false,timeZone:'Asia/Shanghai'})}
matchMedia('(max-width:830px)').addEventListener('change',()=>{if($('workspace').hidden)paint(false)});
clock();setInterval(clock,1000);market();paint(true);
window.addEventListener('shelfchange',()=>{if($('workspace').hidden)paint(false);else pulseHeader()})
