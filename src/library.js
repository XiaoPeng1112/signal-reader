const channelNames={ai:'AI 早报',tech:'开发技术',evening:'AI 晚报',gold:'黄金市场'};
function issueLabel(){return raw.publicFeed?'公开摘要':raw.demo?'演示原文':'任务原文'}
function renderOriginal(pos){
 const x=raw.issues[pos], text=x.original;
 // Remote text is never parsed as Markdown. Only the separate, validated HTTPS links become anchors.
 if(raw.publicFeed){
  const rows=x.items.map((s,i)=>{
   const links=s.links.map(([name,url])=>`<a href="${safeText(url)}" target="_blank" rel="noreferrer noopener">${safeText(name)} ↗</a>`).join('　');
   return `<h3>${i+1}. ${safeText(s.title)}</h3><small>${safeText([s.brand,s.category,s.place].filter(Boolean).join(' · '))}</small><p>${safeText(s.summary).replaceAll('\n','<br>')}</p>${links?'<p>'+links+'</p>':''}`;
  }).join('');
  return `<small>${x.published} · 北京时间　${channelNames[x.channel]} · 公开摘要</small><button class="bridge" data-action="all" data-i="${pos}">${icon('list')} 按条阅读与收藏</button><div class="original"><h2>${safeText(x.title)}</h2>${rows}</div><button class="top" data-action="start">回到开头 ↑</button>`;
 }
 if(!text)return '';
 // Only known markdown constructs are rendered. No HTML from task messages is executed.
 function inline(raw){
  let bits=String(raw).split(/(\[[^\]\n]{1,230}\]\(https:\/\/[^\s<>"')]+\)|`[^`\n]+`|\*\*[^*\n]+\*\*)/g);
  return bits.map(v=>{
   const m=v.match(/^\[([^\]]+)\]\((https:\/\/[^\s<>"')]+)\)$/);
   if(m)return `<a href="${safeText(m[2])}" target="_blank" rel="noreferrer noopener">${safeText(m[1])} ↗</a>`;
   if(v.startsWith('**')&&v.endsWith('**')&&v.length>4)return '<b>'+safeText(v.slice(2,-2))+'</b>';
   if(v.startsWith('`')&&v.endsWith('`'))return '<code>'+safeText(v.slice(1,-1))+'</code>';
   return safeText(v)
  }).join('')
 }
 const useBold=(text.match(/^#{2,4}\s+/gm)||[]).length<2;
 let content='',code=false,table=false,chapter=0,toc=[];
 for(const orig of text.split('\n')){
  let l=orig.trim();
  if(l.startsWith('```')){content+=code?'</code></pre>':'<pre><code>';code=!code;continue}
  if(code){content+=safeText(orig)+'\n';continue}
  if(l.startsWith('|')){
   if(/^\|[\s|:-]+\|?$/.test(l))continue;
   const col=table?'td':'th';
   if(!table){table=true;content+='<div class="table"><table>'}
   content+='<tr>'+l.replace(/^\||\|$/g,'').split('|').map(s=>'<' +col+'>'+inline(s.trim())+'</'+col+'>').join('')+'</tr>';
   continue;
  }
  if(table){content+='</table></div>';table=false}
  if(!l)continue;
  const h=l.match(/^(#{1,4})\s+(.*)/);
  if(h){
   if(h[1].length===1&&!content){content+='<h2>'+inline(h[2])+'</h2>';continue}
   const title=inline(h[2]);chapter++;
   if(h[2].length>6&&(!/^\d/.test(h[2])||/^[\d]{1,2}[\.、｜]/.test(h[2])))toc.push(`<button data-action="section" data-i="${chapter}">${title}</button>`);
   content+=`<h3 id="ch${chapter}">${title}</h3>`;
  }else if(l==='---')content+='<hr>';
  else if(l.startsWith('> '))content+='<aside>'+inline(l.slice(2))+'</aside>';
  else {
   const lead=useBold&&l.match(/^(?:[-*]\s*)?\*\*([^*]{6,100}?)\*\*/);
   const anchored=lead&&!lead[1].includes('](');if(anchored){chapter++;toc.push(`<button data-action="section" data-i="${chapter}">${safeText(lead[1])}</button>`)}
   content+='<p'+(anchored?' id="ch'+chapter+'"':'')+'>'+inline(l.replace(/^[-*] /,'• '))+'</p>'
  }
 }
 if(code)content+='</code></pre>';if(table)content+='</table></div>';
 const nav=toc.length>1?`<details class="chapters"><summary>目录 · ${toc.length} 个章节</summary>${toc.join('')}</details>`:'';
 return `<small>${safeText(x.published)} · 北京时间　${channelNames[x.channel]}</small><small>${safeText(x.note)}</small><button class="bridge" data-action="all" data-i="${pos}">${icon('list')} 按条阅读与收藏</button>${nav}<div class="original">${content}</div><button class="top" data-action="start">回到开头 ↑</button>`
}
function originalButton(i){
 const pos=editions[i].issue;
 if(!raw.issues[pos].original)return '';
 return `<button class="bridge" data-action="original" data-i="${pos}">${icon('book-open')} ${editions[i].channel==='gold'?'本期市场原文摘录':'查看整期'+issueLabel()}</button>`
}
function readerArchive(form){
 const filters=[['','全部'],['ai','AI 早报'],['evening','AI 晚报'],['tech','开发'],['gold','黄金']];
 const results=issues.map((x,pos)=>({...x,pos})).filter(x=>(!form.channel||x.channel===form.channel)&&(!form.date||x.published.startsWith(form.date)));
 return `<h2>按期回看</h2><small>${issues.at(-1).published.slice(0,10)} 至 ${issues[0].published.slice(0,10)} · 已收录的推送。时间为北京核查、计划或完成时间</small>
 <details class="archiveNote"><summary>收录范围与日期说明</summary><p>${raw.publicFeed?'这里只收录已公开的简报摘要和来源链接。':'演示简报根据公开资料编写，正文附发布方链接。'}简报日期和事件发布日期分别标注。日期空白表示尚无对应简报。</p></details><div class="channels">${filters.map(([k,n])=>`<button data-action="channel" data-key="${k}" aria-pressed="${form.channel===k}">${n} ${issues.filter(s=>!k||s.channel===k).length}</button>`).join('')}</div>
 <div class="row calendar"><input type="date" value="${safeText(form.date)}" min="${issues.at(-1).published.slice(0,10)}" max="${issues[0].published.slice(0,10)}" aria-label="筛选简报日期"><button data-action="clear">全部日期</button></div>
 <small>共 ${results.length} 期　${results.reduce((n,x)=>n+x.ids.length,0)} 条站内报道</small>
 ${results.map(x=>`<button class="item" data-action="${raw.issues[x.pos].original?'original':'all'}" data-i="${x.pos}"><span class="mark">${icon(({ai:'sunrise',tech:'git-branch',evening:'moon',gold:'coins'})[x.channel])}</span><span class="grow"><span class="label">${x.published}　·　${x.ids.length} 条　·　${x.channel==='gold'?'市场摘录':issueLabel()}</span><b>${x.title}</b><span class="desc">${x.note}</span></span>${icon('chevron-right')}</button>`).join('')||'<p class="empty">这一天没有已收录的简报。可以切换频道或清除日期。</p>'}`
}
