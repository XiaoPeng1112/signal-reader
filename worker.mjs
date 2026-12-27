
// Public reports and per-reader state. Only a trusted Sites gateway can assert viewer identity.
// Disable authentication when testing this worker outside a trusted gateway.
async function viewerScope(id) {
 if (!id) return '';
 const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('signal/viewer/'+id));
 return Array.from(new Uint8Array(bytes), b=>b.toString(16).padStart(2,'0')).join('');
}
function editor(request,env){
 const key=env.SIGNAL_WRITE_KEY;
 return typeof key==='string' && key.length>=32 &&
  request.headers.get('x-signal-key')===key &&
  request.headers.get('x-signal-action')==='append' &&
  !request.headers.has('origin') && !request.headers.has('sec-fetch-site') &&
  !request.headers.has('oai-authenticated-user-id');
}
const guide=@@GUIDE@@;
const html=@@HTML@@;
const seed=@@SEED@@;
const brand=@@BRAND@@;
const manifest={name:'SIGNAL · 个人情报中心',short_name:'SIGNAL',lang:'zh-CN',start_url:'/',scope:'/',display:'standalone',background_color:'#081318',theme_color:'#081318',icons:[{src:'/signal-512.png?v=wuxiang1',sizes:'512x512',type:'image/png',purpose:'any'}]};
const sgeSeed=@@SGE@@;
const heads={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://api.github.com; img-src 'self' data: https://fred.stlouisfed.org; base-uri 'none'; form-action 'none'; object-src 'none'"};
const json=(data,status=200)=>Response.json(data,{status,headers:heads});
function validate(issue){
 const str=(v,max=800)=>typeof v==='string'&&v.length<=max;
 if(!issue||!['ai','evening','tech','gold'].includes(issue.channel)||!str(issue.published,16)||!/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(issue.published)||!Number.isFinite(Date.parse(issue.published.replace(' ','T')+':00+08:00')))return false;
 if(!str(issue.title,100)||!issue.title.trim()||!str(issue.intro??'',6000)||!str(issue.note??'',800)||!Array.isArray(issue.items)||!issue.items.length||issue.items.length>60)return false;
 return issue.items.every(r=>r&&str(r.title,320)&&r.title.trim()&&str(r.body,24000)&&r.body.trim()&&['category','brand','short','summary','judgment','place'].every(k=>str(r[k]??'',6000))&&(!r.more||(Array.isArray(r.more)&&r.more.length<15&&r.more.every(v=>str(v,4000))))&&Array.isArray(r.links)&&r.links.length<40&&r.links.every(pair=>Array.isArray(pair)&&pair.length===2&&str(pair[0],160)&&str(pair[1],2100)&&/^https:\/\/[^\s<>"']+$/i.test(pair[1])));
}
async function install(db,issues,migrate=false){
 if(!issues.length||issues.length>10||!issues.every(validate))return json({error:'invalid_issue'},422);
 const conflict=migrate?"ON CONFLICT(issue_id) DO UPDATE SET payload=excluded.payload WHERE COALESCE(json_extract(issues.payload,'$.revision'),0)<json_extract(excluded.payload,'$.revision')":"ON CONFLICT DO NOTHING";
 const cmds=issues.map(x=>db.prepare("INSERT INTO issues(issue_id,published,channel,payload,received) VALUES(?,?,?,?,?) "+conflict).bind(x.channel+'-'+x.published,x.published,x.channel,JSON.stringify(x),new Date().toISOString()));
 const stats=await db.batch(cmds);
 return json({inserted:stats.reduce((s,x)=>s+Number(x.meta.changes||0),0),stored:issues.map(x=>x.channel+'-'+x.published)});
}
async function appendSupplement(db,packet){
 const issue=parseSupplement(packet);
 if(!issue||!['tech','evening','gold'].includes(issue.channel)||!validate(issue)||
    issue.revision!==undefined||(issue.channel==='gold'?issue.original!==undefined:
      typeof issue.original!=='string'||!issue.original.trim()))return json({error:'supplement_format_or_labels'},422);
 const payload=JSON.stringify(issue);
 if(payload.length>93000)return json({error:'invalid_issue'},422);
 if(packet.preview===true)return json({preview:true,issue});
 const {channel,published}=issue,id=channel+'-'+published;
 // Gold can have several editions per day. The other two channels publish once a day.
 const key=channel==='gold'?published:published.slice(0,10);
 if(seed.some(x=>x.channel===channel&&x.published.startsWith(key)))return json({inserted:0,duplicate:true});
 // Check and insert in one statement so simultaneous retries cannot create a second edition.
 const result=await db.prepare(
   'INSERT INTO issues(issue_id,published,channel,payload,received) SELECT ?,?,?,?,? '+
   'WHERE NOT EXISTS (SELECT 1 FROM issues WHERE channel=? AND substr(published,1,?)=?) '+
   'ON CONFLICT DO NOTHING'
 ).bind(id,published,channel,payload,new Date().toISOString(),channel,key.length,key).run();
 return result.meta.changes?json({inserted:1,stored:[id]}):json({inserted:0,duplicate:true});
}
const repositories=[
 ['Codex','openai/codex'], ['Dify','langgenius/dify'], ['Ollama','ollama/ollama'],
 ['vLLM','vllm-project/vllm'], ['LangGraph','langchain-ai/langgraph']
];
const initialReleases=new Set(@@RELEASES@@);
async function loadReleases(db,packet){
 const set=packet?.releases;
 if(!Array.isArray(set)||set.length>repositories.length)return json({error:'invalid_source'},422);
 const checked=new Set(),rows=[];
 for(const item of set){
   const match=repositories.find(([,repo])=>repo===item?.repo);
   if(!match||checked.has(match[1]))return json({error:'invalid_source'},422);
   const [brand,repo]=match;
   const v=item.release,base='https://github.com/'+repo+'/releases/tag/';
   if(!v||v.draft!==false||v.prerelease!==false||typeof v.tag_name!=='string'||!v.tag_name||v.tag_name.length>100||typeof v.html_url!=='string'||!v.html_url.startsWith(base)||!/^https:\/\/[^\s<>"']+$/.test(v.html_url)||v.html_url.length>380)return json({error:'invalid_tag'},422);
   const date=String(v.published_at).slice(0,10);
   if(!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(v.published_at))||Date.parse(v.published_at)>Date.now()+60000)return json({error:'invalid_date'},422);
   checked.add(repo);
   if(initialReleases.has(v.html_url))continue;
   const tag=v.tag_name,name=String(v.name||'').slice(0,120);
   const notes=String(v.body||'').slice(0,3000).replace(/<!--[\s\S]*?-->/g,' ').replace(/\[([^\]]*)\]\([^)]+\)/g,'$1').replace(/https?:\/\/\S+|[#*`]/g,' ').replace(/\s+/g,' ').trim();
   const title=brand+' · '+(name.includes(tag)?name:tag);
   const body='项目正式发布 '+tag+'。'+(notes?'发布说明摘录　'+notes.slice(0,340)+(notes.length>340?'…':''):'请在项目发布页查阅变更与兼容要求。');
   rows.push({brand,date,title,body,source:'GitHub Releases',url:v.html_url});
 }
 const when=new Date().toISOString();
 const changes=rows.length?await db.batch(rows.map(x=>db.prepare('INSERT OR IGNORE INTO public_sources(url,published,payload,received) VALUES(?,?,?,?)').bind(x.url,x.date,JSON.stringify(x),when))):[];
 return json({checked:checked.size,failed:repositories.filter(v=>!checked.has(v[1])).map(v=>v[0]),inserted:changes.reduce((acc,s)=>acc+Number(s.meta.changes),0)});
}

const sgeSource='上海黄金交易所每日交易行情 · Au99.99 收盘价（元/克）';
const sgePath='https://www.sge.com.cn/sjzx/quotation_daily_new?';
function mergeSGE(rows){
 const quotes=new Map();
 for(const {date,close,url} of [...sgeSeed,...rows]){
  if(!quotes.has(date))quotes.set(date,{date,close,source:sgeSource,url});
 }
 return [...quotes.values()].sort((a,b)=>a.date.localeCompare(b.date));
}
const initialSGE=mergeSGE([]);
async function appendSGE(db,d){
 if(!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).some(k=>!['date','close','url','preview','source'].includes(k))||
    (d.preview!==undefined&&typeof d.preview!=='boolean')||(d.source!==undefined&&d.source!==sgeSource))return json({error:'invalid_sge'},422);
 const {date,close,url}=d;
 const today=new Date(Date.now()+8*3600000).toISOString().slice(0,10);
 if(typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date)||date<'0001-01-01'||date>today||
    !Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)return json({error:'invalid_date'},422);
 if(!Number.isFinite(close)||close<=0||!/^\d{1,6}(?:\.\d{1,2})?$/.test(String(close)))return json({error:'invalid_close'},422);
 // Both accepted source URLs refer to exactly one quoted day. No third-party redirects or extra parameters.
 if(url!==sgePath+'end_date='+date+'&start_date='+date&&url!==sgePath+'start_date='+date+'&end_date='+date)return json({error:'invalid_sge_url'},422);
 const sge={date,close,source:sgeSource,url};
 if(d.preview===true)return json({preview:true,sge});
 if(initialSGE.some(q=>q.date===date))return json({inserted:0,duplicate:true});
 const result=await db.prepare('INSERT INTO sge(date,close,url,received) VALUES(?,?,?,?) ON CONFLICT(date) DO NOTHING')
   .bind(date,close,url,new Date().toISOString()).run();
 return result.meta.changes?json({inserted:1,sge}):json({inserted:0,duplicate:true});
}

async function index(db,visitor){
 const sge=mergeSGE((await db.prepare('SELECT date,close,url FROM sge').all()).results);
 const releases=(await db.prepare('SELECT payload FROM public_sources ORDER BY published DESC').all()).results.map(x=>JSON.parse(x.payload));

 const data=await db.prepare('SELECT issue_id,payload FROM issues ORDER BY published DESC').all();
 const flags=visitor?(await db.prepare('SELECT story_id,flag FROM flags WHERE viewer=?').bind(visitor).all()).results:[];
 const library=new Map(seed.map(i=>[i.channel+'-'+i.published,i]));
 data.results.forEach(x=>{const payload=JSON.parse(x.payload);if(!library.has(x.issue_id)||(payload.revision||0)>=(library.get(x.issue_id).revision||0))library.set(x.issue_id,payload)});
 return {sge,releases,issues:[...library.values()].sort((a,b)=>b.published.localeCompare(a.published)),flags,remote:!!visitor,viewerScope:await viewerScope(visitor),stored:data.results.length};
}
export default {
 async fetch(request,env){
  const u=new URL(request.url),p=u.pathname,v=request.headers.get('oai-authenticated-user-id');
  try{
   if(request.method==='GET'||request.method==='HEAD'){
    if(p==='/LICENSE.txt')return new Response(@@TERMS@@,{headers:{...heads,'Content-Type':'text/plain; charset=utf-8'}});
    if(Object.hasOwn(brand,p)||p==='/manifest.webmanifest'){
      const [mime,encoded]=brand[p]||['application/manifest+json',null];
      const content=encoded?Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)):JSON.stringify(manifest);
      return new Response(request.method==='HEAD'?null:content,{headers:{...heads,'Content-Type':mime,'Cache-Control':'private, no-cache, must-revalidate'}});
    }
    if(p==='/api/public-feed')return await readPublic(env.DB);
    if(p==='/api/sync-guide')return editor(request,env)?json({guide}):json({error:'service_required'},403);
    if(p==='/api/status'){
      const rows=await env.DB.prepare('SELECT channel,published,received, json_extract(payload,\'$.revision\') AS revision, json_array_length(payload, "$.items") AS n FROM issues ORDER BY published DESC'.replace('"$.items"',"'$.items'")).all();
      const releases=(await env.DB.prepare('SELECT count(*) AS n FROM public_sources').first()).n;
      const stored=(await env.DB.prepare('SELECT max(date) AS latest FROM sge').first()).latest;
      const sgeLatest=[stored,initialSGE.at(-1)?.date].filter(Boolean).sort().at(-1)??null;
      return json({release:'signal-8',records:rows.results,releases,sgeLatest,visitor:!!v});
    }
    if(p==='/api/briefs')return json(await index(env.DB,v));
    if(p!=='/'&&p!=='/index.html')return new Response('',{status:404,headers:heads});
    let state;
    try{

     state=await index(env.DB,v)
    }catch{state={issues:seed,sge:initialSGE,flags:[],remote:false,stored:0}}
    const doc=html.replace('@@INITIAL@@',()=>JSON.stringify(state).replaceAll('<','\\u003c'));
    return new Response(request.method==='HEAD'?null:doc,{headers:{...heads,'Content-Type':'text/html; charset=utf-8'}});
   }
   if(request.method!=='POST')return json({error:'method'},405);
   if(p!=='/api/flags'&&!editor(request,env))return json({error:'service_required'},403);
   if(request.headers.get('content-type')?.split(';')[0]!=='application/json')return json({error:'json'},415);
   if(Number(request.headers.get('content-length'))>550000)return json({error:'size'},413);
   const raw=await request.text();
   if(raw.length>520000)return json({error:'size'},413);
   let d;try{d=JSON.parse(raw)}catch{return json({error:'invalid_json'},400)}
   if(p==='/api/digests')return await appendDigests(env.DB,d);
   if(p==='/api/check-issue'){
    if(d?.kind==='guide')return json({guide,release:'signal-8'});
    const entry=await lookupIssue(env.DB,d?.channel,d?.published);
    return entry?json({issue:entry}):json({error:'not_found'},404);
   }
   const origin=request.headers.get('origin');
   if(p==='/api/releases'){
    return await loadReleases(env.DB,d)
   }
   if(p==='/api/flags'){
    if(!v||origin!==u.origin||request.headers.get('x-signal-viewer')!==await viewerScope(v))return json({error:'identity'},403);
    if(!d||!['saved','read','follow'].includes(d.flag)||typeof d.key!=='string'||d.key.length>96||typeof d.on!=='boolean')return json({error:'flag'},422);
    await env.DB.prepare(d.on?"INSERT OR IGNORE INTO flags(viewer,story_id,flag) VALUES(?,?,?)":"DELETE FROM flags WHERE viewer=? AND story_id=? AND flag=?").bind(v,d.key,d.flag).run();
    return json({ok:true});
   }
   if(p==='/api/briefs'||p==='/api/daily'||p==='/api/initialise'||p==='/api/sge'||p==='/api/supplement'){
    if(p==='/api/sge')return await appendSGE(env.DB,d);
    if(p==='/api/supplement')return await appendSupplement(env.DB,d);
    if(p==='/api/initialise'){
     const start=d?.offset??0;
     if(!Number.isInteger(start)||start<0||start>=seed.length)return json({error:'offset'},422);
     return install(env.DB,seed.slice(start,start+10),true);
    }
    if(d?.channel!=='ai')return json({error:'only_ai_daily'},422);
    if(p==='/api/daily'){
     const preview=d.preview===true;
     d=parseDaily(d);
     if(!d||!validate(d)||JSON.stringify(d).length>93000)return json({error:'daily_format_or_labels'},422);
     if(preview)return json({preview:true,issue:d});
    }
    const key=typeof d.published==='string'?d.published.slice(0,10):'';
    if(d.revision!==undefined||typeof d.original!=='string'||!d.original.trim()||!validate(d)||!key||JSON.stringify(d).length>93000)return json({error:'invalid_issue'},422);
    if(seed.some(x=>x.channel==='ai'&&x.published.startsWith(key))||await env.DB.prepare("SELECT 1 AS found FROM issues WHERE channel='ai' AND substr(published,1,10)=?").bind(key).first())return json({inserted:0,duplicate:true});
    return install(env.DB,[d]);
   }
   return json({error:'route'},404)
  }catch{return json({error:'storage_error'},503)}
 }
};
