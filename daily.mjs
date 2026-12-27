// Parse a copy of the completed report. No remote markup is executed.
function parseDaily(packet){
 const {original,published,labels=[]}=packet;
 if(typeof original!=='string'||original.length>60000||!Array.isArray(labels)||labels.length>60)return null;
 const text=original.replace(/\r\n?/g,'\n')
  .replace(/url([^]+)(https:[^]*)/g,'[$1]($2)')
  .replace(/[^]+/g,'').replace(/\n{3,}/g,'\n\n').trim();
 if(!text||!text.includes('全球 AI 前沿简报')||text.includes('')||text.length<80)return null;
 const title=text.split('\n')[0].replace(/^#*\s*/,'').replaceAll('**','').trim();
 const links=s=>Array.from(s.matchAll(/\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g),m=>[m[1],m[2]]);
 const plain=s=>s.replace(/\[([^\]\n]+)\]\(https:\/\/[^\s)]+\)/g,'').replaceAll('**','').replace(/(?:\s*[·|｜]\s*)+$/,'').trim();
 let marks=Array.from(text.matchAll(/^#{2,4}[ \t]*\d+[.、．][ \t]*(.+)$/gm));
 if(!marks.length)marks=Array.from(text.matchAll(/^\*\*([^*\n]{8,240})\*\*/gm));
 if(!marks.length||labels.length!==marks.length||marks.length>60)return null;
 if(!labels.every(x=>x&&typeof x.brand==='string'&&x.brand.trim()&&x.brand.length<=65))return null;
 const lead=text.slice(0,marks[0].index);
 const items=marks.map((m,i)=>{
  const chunk=text.slice(m.index,marks[i+1]?.index??text.length),lbl=labels[i];
  const heading=m[1].trim(),body=plain(chunk.slice(m[0].length));
  const parts=body.split(/\s*判断[：:　]+/);
  return {title:heading,short:heading,brand:lbl.brand,category:lbl.category||'AI 前沿',place:lbl.place||'',
     body:parts[0]||heading,judgment:parts.slice(1).join('判断　'),links:links((i===0?lead:'')+chunk)}
 });
 return {title,channel:'ai',published,original:text,intro:plain(lead.split('\n').slice(1).join('\n')),note:'北京时间 · 任务完成时间',items}
}

// Additional channels use their own envelopes. Only this parser constructs gold issues.
function parseSupplement(packet){
 const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const validTime=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d (?:[01]\d|2[0-3]):[0-5]\d$/.test(s)&&
  Number.isFinite(Date.parse(s.slice(0,10)))&&new Date(s.slice(0,10)).toISOString().slice(0,10)===s.slice(0,10);
 const allowed=(obj,keys)=>Object.keys(obj).every(k=>keys.includes(k));
 if(!object(packet)||!validTime(packet.published)||('preview' in packet&&typeof packet.preview!=='boolean'))return null;
 const {channel,published}=packet;
 if(channel==='gold'){
  // Do not accept caller-provided text, links, HTML, identifiers or article arrays. No original is stored.
  if(!allowed(packet,['channel','published','manual','redacted','kind','asOf','quote','source','preview']))return null;
  const {manual,redacted,source,kind,asOf,quote}=packet;
  if(manual!==true||redacted!==true||source!=='sge'||!['close','delayed'].includes(kind)||
     !validTime(asOf)||asOf>published||!Number.isFinite(quote)||quote<=0||
     !/^\d{1,6}(?:\.\d{1,2})?$/.test(String(quote)))return null;
  const date=asOf.slice(0,10),close=kind==='close',basis=close?'收盘价':'延时参考价';
  const url='https://www.sge.com.cn/sjzx/'+(close?'quotation_daily_new?end_date='+date+'&start_date='+date:'yshqbg');
  const title='上金所 Au99.99 '+basis+' '+quote.toFixed(2)+' 元/克';
  const body='北京时间 '+asOf+'，上海黄金交易所 Au99.99 '+basis+'为 '+quote.toFixed(2)+' 元/克。';
  return {channel,published,title:'黄金市场摘录',intro:body,quote,quoteAsOf:asOf,quoteKind:kind,
   note:'人工脱敏摘录 · 北京时间 '+asOf+(close?' · 交易所收盘价':' · 延时行情页面随市场更新'),
   items:[{title,short:title,brand:'上海黄金交易所',category:'黄金市场摘录',place:'',summary:body,body,judgment:'',
    links:[[close?'上金所每日行情':'上金所延时行情（动态）',url]]}]};
 }
 if(!['tech','evening'].includes(channel)||!allowed(packet,['channel','published','original','labels','preview']))return null;
 const {original,labels=[]}=packet;
 if(typeof original!=='string'||!original.trim()||original.length>60000||original.includes('\0')||
    !Array.isArray(labels)||labels.length>60)return null;
 const limits={brand:65,category:80,place:80,anchor:320};
 if(!labels.every(x=>object(x)&&allowed(x,Object.keys(limits))&&
    Object.entries(x).every(([k,v])=>typeof v==='string'&&v.length<=limits[k]&&!/[\r\n\0]/.test(v)&&
     (k==='place'||!!v.trim()))))return null;
 const tech=channel==='tech',category=tech?'开发技术':'晚间加报';
 const defaultTitle=tech?'前端与跨端工程更新':'AI 重大更新晚间加报';
 const input=original.replace(/\r\n?/g,'\n').trim();
 // This route archives only completed reports with a corresponding channel heading.
 const head=input.split('\n',1)[0].replace(/^[#\s]+/,'').replaceAll('**','').trim();
 if(!(tech?/(?:工程|前端|跨端|开发技术|开发者|技术简报)/:/(?:晚间加报|晚间简报|晚报|晚间更新)/).test(head)||
   /黄金|贵金属|持仓|仓位|账户|交易计划/.test(head))return null;
 const title=head.length<=100?head:defaultTitle;
 const whole=input.slice(input.indexOf('\n')+1);
 if(!input.includes('\n')||!whole.trim())return null;
 const normalize=s=>s.replace(/url([^\n]+)(https:\/\/[^\s]+)/g,'[$1]($2)')
   .replace(/cite[^]*/g,'');
 // Convert only fenced diagrams with plain text labels. Never interpret uploaded SVG/HTML.
 let diagrams=0;
 const diagram=(block,svg)=>{
  if(/(?:href\s*=|https:\/\/|)/i.test(svg))return block;
  const labels=Array.from(svg.matchAll(/<(text|title|desc)\b[^>]*>([\s\S]*?)<\/\1>/gi),m=>m[2].replace(/<[^>]*>/g,' ').trim()).filter(Boolean);
  if(!labels.length||svg.replace(/<(text|title|desc)\b[^>]*>[\s\S]*?<\/\1>/gi,'').replace(/<[^>]*>/g,'').trim())return block;
  diagrams++;return '> 示意图文字　'+labels.join(' · ');
 };
 const prep=s=>normalize(s).replace(/^```svg[ \t]*\n(<svg\b[^]*?<\/svg>)[ \t]*\n```[ \t]*$/gmi,diagram);
 const text=prep(input);
 if(/[\uE200-\uE202]/.test(text))return null;
 // Only explicit HTTPS links can become clickable. Keep all original markdown and visible link labels.
 function links(s){
  const out=[],seen=new Set();
  const start=/(?:\[([^\]\n]{1,230})\]\(|<)?(?=https:\/\/)/gi;
  let m;
  while((m=start.exec(s))){
   const name=m[1]?.replace(/\\#/g,'#').trim();
   const first=start.lastIndex;
   let end=first,depth=0;
   while(end<s.length&&!/[\s<>"'\uE201]/.test(s[end])){
    const c=s[end];
    if(c==='(')depth++;
    if(c===')'&&depth--===0)break;
    if(!name&&/[。；，、！？）】]/.test(c))break;
    end++;
   }
   start.lastIndex=end;
   const u=name?s.slice(first,end):s.slice(first,end).replace(/[.,;]+$/u,'');
   let parsed;
   try{parsed=new URL(u)}catch{continue}
   if(parsed.protocol!=='https:'||parsed.username||parsed.password||u.length>2100||/[\\\x00-\x1f]/.test(u))return null;
   const label=name&&name.length<=160?name:parsed.hostname;
   if(label.length>160)return null;
   const key=label+'\n'+u;
   if(!seen.has(key)){out.push([label,u]);seen.add(key)}
  }
  return out.length<40?out:null;
 }
 const plain=s=>s.replace(/\[([^\]\n]{1,230})\]\(https:\/\/(?:[^\s()]|\([^()\s]*\))+\)/gi,'$1')
  .replace(/^[ \t]*#{1,6}[ \t]+/gm,'').replaceAll('**','').replace(/\\#/g,'#').trim();
 const marks=[];
 if(labels.some(x=>x.anchor)){
  // Anchors are literal substrings of the submitted copy, never regular expressions.
  let previous=-1;
  for(const l of labels){
   if(!l.anchor)return null;
   const pos=input.indexOf(l.anchor);
   if(pos<=previous||pos!==input.lastIndexOf(l.anchor))return null;
   const line=input.lastIndexOf('\n',pos-1)+1;
   const start=/^[#\s*+\-\d.、．｜|)]*$/.test(input.slice(line,pos))?line:pos;
   if(start<=previous||start<head.length)return null;
   marks.push({start,title:l.anchor});previous=pos+l.anchor.length-1;
  }
 }else{
  // Skip numbered examples inside code. A heading or a leading bold headline starts one article.
  let fence='',offset=0;
  for(const line of input.split('\n')){
   const block=/^\s*(```+|~~~+)/.exec(line);
   if(block){if(!fence)fence=block[1];else if(block[1].startsWith(fence))fence=''}
   else if(!fence&&offset){
    const numbered=/^#{2,4}[ \t]*\d{1,2}[ \t]*[｜|.、．)）][ \t]*(\S.*)$/.exec(line);
    const bold=!tech&&/^[ \t]*(?:[-*+•][ \t]+)?\*\*([^*\n]{2,300})\*\*/.exec(line);
    if(numbered||bold)marks.push({start:offset,title:(numbered||bold)[1]});
   }
   offset+=line.length+1;
  }
 }
 const unsplit=!marks.length||marks.length>60;
 if(unsplit)marks.splice(0,marks.length,{start:input.indexOf('\n')+1,title});
 if(!unsplit&&labels.length&&labels.length!==marks.length)return null;
 const lead=prep(input.slice(0,marks[0].start)),intro=plain(lead.split('\n').slice(1).join('\n'));
 const items=[];
 for(let i=0;i<marks.length;i++){
  const section=prep(input.slice(marks[i].start,marks[i+1]?.start??input.length)).trim();
  const label=unsplit&&labels.length>1?{}:labels[i]||{};
  const refs=links((i===0?lead:'')+section);
  const heading=plain(normalize(marks[i].title)).replace(/^(?:[-*+•]\s+)?(?:\d{1,2}[｜|、.．)）]\s*)?/,'').replace(/。$/,'').trim();
  if(!heading||!section||!refs)return null;
  const itemTitle=heading.length<=320?heading:title;
  const noHeading=unsplit||label.anchor?section:section.startsWith('#')?
   section.replace(/^#{2,4}[ \t]*\d{1,2}[ \t]*[｜|.、．)）][^\n]*\n/,''):
   section.replace(/^[ \t]*[-+*•]?[ \t]*\*\*[^*\n]{2,300}\*\*[ \t]*/,'');
  const body=plain(noHeading)||itemTitle;
  // Retain the entire report in original even if a single section exceeds the reader's card limit.
  const summary=body.replace(/\s+/g,' ').slice(0,160);
  const brand=label.brand?.trim()||category;
  items.push({brand,category:label.category?.trim()||category,place:label.place?.trim()||'',
   title:itemTitle,short:itemTitle,body:body.slice(0,24000),summary,judgment:'',links:refs});
 }
 const note=['北京时间 · 任务完成时间',unsplit?'简报未分条，保留整期原文':'',diagrams?'示意图转为文字':''].filter(Boolean).join(' · ');
 return {channel,published,title,intro:intro.slice(0,6000),original:text,note,items};
}
