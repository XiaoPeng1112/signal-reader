function isSaved(i){return shelf.saved.includes(i)}
function isRead(i){return shelf.read.includes(i)}
function flipFlag(i,list){
 const had=list.includes(i);
 if(had)list.splice(list.indexOf(i),1);else list.push(i);
 saveMark(i,list===shelf.read?"read":"saved",!had);window.dispatchEvent(new Event("shelfchange"));
}
function toggleSaved(i){flipFlag(i,shelf.saved)}
function toggleRead(i){flipFlag(i,shelf.read)}
function readStory(i){window.readerGo("story",Number(i))}
function browse(type){window.readerGo(type)}
function setupReader(){
 const wrap=document.createElement('div');document.body.append(wrap);
 const root=wrap.attachShadow({mode:'open'});
 window.closeReader=()=>el('dialog').close();root.innerHTML='<style>@@RSTYLE@@</style><dialog aria-labelledby="head"><div class="bar"><button data-action="back" id="ret" title="返回列表">'+icon("chevron-left")+'</button><b id="head"></b><button data-action="text" title="切换字号" aria-label="切换字号">'+icon("type")+'</button><button data-action="close" aria-label="关闭">'+icon("x")+'</button></div><div class="scroll"></div></dialog>';
 window.enhanceDates?.(root);
 const el=s=>root.querySelector(s),dialog=el('dialog'),sc=el('.scroll')
 const form={channel:'',date:''}; const titles={search:"搜索所有简报",archive:"简报归档",unread:"未读内容",sources:"本期来源",saved:"我的收藏",digest:"本期速览",all:"全球 AI 前沿简报",story:"阅读正文"};
 const date=i=>editions[i].published.replaceAll("-",".");
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const refs=i=>`<div class="refs">${editions[i].links.map(([label,url])=>`<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${icon('link')}${label}</a>`).join('')}</div>`;
 const controls=i=>`<div class="row actions"><button data-action="save" data-i="${i}" aria-pressed="${isSaved(i)}">${icon(isSaved(i)?'bookmark-check':'bookmark')}${isSaved(i)?'已收藏':'收藏'}</button><button data-action="read" data-i="${i}" aria-pressed="${isRead(i)}">${icon('check-check')}${isRead(i)?'标为未读':'标为已读'}</button></div>`;
 const marks=new Map([['Sakana AI',0],['Kimi',1],['vLLM',2],['蚂蚁 Ling',5],['可灵',6],['DeepSeek',7],['阿里云',8],['Gemini',10]]);
 const item=(i,desc=false)=>`<button class="item" data-action="story" data-i="${i}"><span class="mark">${brandMark(marks.get(editions[i].brand)??(editions[i].channel==='gold'?9:-1))}</span><span class="grow"><span class="label">${editions[i].category}　·　${date(i)}${isRead(i)?'　已读':''}${isSaved(i)?'　已收藏':''}</span><b>${editions[i].title}</b>${desc?`<span class="desc">${editions[i].summary}</span>`:''}</span>${icon('chevron-right')}</button>`
 const story=(i,group=false)=>{
   const s=editions[i];
   return `<article id="story${i}"><div class="row kicker">${s.category}　/　${date(i)}</div><h2>${s.title}</h2>${contextLink(i,true)}${originalButton(i)}<p>${s.body}</p>${(s.more||[]).map(v=>`<p>${v}</p>`).join('')}${!s.judgment?'':`<aside><b>简报判断</b>${s.judgment}</aside>`}${refs(i)}${controls(i)}${group&&issues[s.issue].ids.length>1?'<button class="top" data-action="top">回到本期目录 ↑</button>':''}</article>`
 }
 let issuePos=0;let screen='',id=-1,stack=[],query='';
 function searchResults(){
  const term=normalTerm(query);
  const originals=term?raw.issues.map((x,pos)=>normalTerm(x.original).includes(term)?`<button class="item" data-action="original" data-i="${pos}"><span class="grow"><span class="label">${x.published} · ${x.channel==='gold'?'市场摘录':issueLabel()}</span><b>${issues[pos].title}</b></span></button>`:'').join(''):'';
  const match=sorted.map(i=>[editions[i],i]).filter(([s,i])=>normalTerm([issues[s.issue].title,s.title,s.body,s.judgment,s.brand,s.category,s.summary,date(i),s.published,s.more?.join(" ")].join(" ")).includes(term));
  el('.result').innerHTML=(topicMatches(query)+match.slice(0,term?500:15).map(([,i])=>item(i)).join('')+originals)||'<p class="empty">没有找到匹配的内容。</p>';
 }
 function render(at=0){
  el('#head').textContent=screen==='original'?issueLabel():raw.publicFeed&&screen==='story'?'公开摘要':titles[screen]||titles.archive
  el('#ret').hidden=!stack.length
  let html='';const issue=issues[issuePos],ids=issue.ids;
  const toc=ids.length>1?`<details class="chapters"><summary>本期目录　·　${ids.length} 条</summary>${ids.map((i,k)=>`<button data-action="jump" data-i="${i}"><small>${String(k+1).padStart(2,'0')}</small>${editions[i].title}</button>`).join('')}</details>`:'';
  switch(screen){
   case 'original':html=renderOriginal(issuePos);if(issue.channel==='gold')el('#head').textContent='黄金简报 · 市场摘录';if(html)break;html=toc+ids.map(i=>story(i,true)).join('');break;
   case 'story':{const z=editions[id].next;html=story(id)+(Number.isInteger(z)?`<h3>下一条</h3>${item(z)}`:'');break}
   case 'search':html=`<input type="search" value="${esc(query)}" placeholder="输入品牌、标题或关键词" aria-label="搜索简报"><div class="result"></div>`;break;
   case 'digest':html='<h2>'+issue.title+'</h2><small>'+issue.published+' · 北京时间</small>'+ids.map(i=>item(i,true)).join('');break;
   case 'all':html='<h2>'+issue.title+'</h2><small>'+issue.published+' · 北京时间</small><p>'+issue.intro+'</p><small>'+issue.note+'</small>'+originalButton(ids[0])+toc+ids.map(i=>story(i,true)).join('');el('#head').textContent='整期阅读';break;
   case 'sources':html=ids.map(i=>`<h3>${editions[i].title}</h3>${refs(i)}`).join('');break;
   case 'saved':case 'unread':{
    const list=screen==='saved'?shelf.saved.slice().reverse():sorted.filter(i=>!isRead(i));
    html=list.map(i=>item(i,true)).join('')||`<p class="empty">${screen==='saved'?'点按文章旁的书签，可在这里回看。':'全部读完了。'}</p>`;break
   }
   default:html=readerArchive(form);break;
  }
  sc.innerHTML=html;
  if(screen==='archive')el('input[type=date]').onchange=e=>{form.date=e.target.value;render()};
  if(screen==='search'){searchResults();const input=el('input');input.oninput=()=>{query=input.value;searchResults()};input.focus({preventScroll:true})}
  sc.scrollTop=at
 }
 function go(mode,n,add=false){
  if(!add)issuePos=['digest','all','sources','original'].includes(mode)?activeIssue():0;if(!issues[issuePos]&&!Number.isInteger(n)){mode='archive';issuePos=0} if(mode==='archive'&&!add){form.channel='';form.date=''}
  const oldIssue=issuePos;if(['all','original'].includes(mode)&&Number.isInteger(n))issuePos=n;
  if(add&&(screen!=='story'||mode!=='story'))stack.push([screen,id,sc.scrollTop,oldIssue,el('details')?.open]);
  if(!add){stack=[];query=''}
  screen=mode;id=n;
  if(!dialog.open){sc.style.fontSize=[17,19,21][shelf.type]+'px';dialog.showModal();document.documentElement.style.overflow='hidden'}
  render();
 }
 window.readerGo=go
 dialog.addEventListener("click",e=>{
   if(e.target===dialog&&!(e.clientX>dialog.getBoundingClientRect().left&&e.clientX<dialog.getBoundingClientRect().right&&e.clientY>dialog.getBoundingClientRect().top&&e.clientY<dialog.getBoundingClientRect().bottom)){dialog.close();return}
   const b=e.target.closest('button[data-action]');if(!b)return;
   const k=b.dataset.action,n=Number(b.dataset.i);
   if(['topic','market','replay'].includes(k)){
    const state={query,y:sc.scrollTop,screen,id,issuePos,stack:[...stack],form:{...form},expanded:el('details')?.open};
    returnSearch=()=>{go(state.screen,state.id);query=state.query;stack=state.stack;issuePos=state.issuePos;Object.assign(form,state.form);render(state.y);if(state.expanded&&el('details')){el('details').open=true;sc.scrollTop=state.y}};
    dialog.close();if(k==='market'){showPage('market',b.dataset.date,-1,3);return}showPage(k==='topic'?'topics':k,n,b.dataset.step===undefined?-1:Number(b.dataset.step));return
   }
   if(k==='close'){dialog.close();return}
   if(k==='channel'){form.channel=b.dataset.key;render();return}
   if(k==='clear'){form.date='';render();return}
   if(k==='start'){sc.scrollTop=0;return}
   if(k==='section'){el('details').open=false;el('#ch'+n)?.scrollIntoView({block:'start'});return}
   if(k==='jump'){el('details').open=false;el('#story'+n).scrollIntoView({block:'start'});return}
   if(k==='top'){el('details').open=true;el('details').scrollIntoView({block:'start'});return}
   if(k==='text'){shelf.type=(shelf.type+1)%3;saveShelf();sc.style.fontSize=[17,19,21][shelf.type]+'px';return}
   if(k==='back'){const [mode,i,y,prev,expanded]=stack.pop();issuePos=prev;screen=mode;id=i;render(y);if(expanded&&el("details")){el("details").open=true;sc.scrollTop=y}return}
   if(k==='save'||k==='read'){
    if(k==='save')toggleSaved(n);else toggleRead(n);
    b.closest('.actions').outerHTML=controls(n);return;
   }
   go(k,n,true);
 });
 dialog.onclose=()=>{if(dialog.open)return;document.documentElement.style.overflow='';screen=''};
 sc.style.fontSize=[17,19,21][shelf.type]+'px';
 window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='k'&&(e.metaKey||e.ctrlKey)){e.preventDefault();browse('search')}});
}
window.addEventListener('DOMContentLoaded',setupReader);
