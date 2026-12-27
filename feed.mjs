// The browser feed has its own storage and an explicit schema. Never serialize the archive here.
const publicOrigin='https://xiaopeng1112.github.io';
const channelLabel={ai:'AI 早报',tech:'开发技术',evening:'AI 晚报'};
const invalidPublicText=/[\u0000-\u001f<>\u007f\u202a-\u202e\u2066-\u2069]|https?:|www\.|@|\/Users\/|\/home\/|(?:^|\D)1[3-9]\d{9}(?!\d)|(?:\d[ -]?){15,}|gh[pours]_|sk-[a-z\d]{15,}|bearer\s|密钥|密码|手机号|身份证|住址|你的|你之前|您[的在]|个人经历|个人持仓|买入均价|我的|此前排查/i;
function shortText(v,n,min=1){
 return typeof v==='string'&&v===v.trim()&&v.length>=min&&v.length<=n&&!invalidPublicText.test(v);
}
function publishableURL(value){
 try{
  const u=new URL(value);
  if(u.protocol!=='https:'||u.username||u.password||u.port||value.length>800||!u.hostname.includes('.')||
     /(?:^|\.)(?:localhost|local|internal|chatgpt\.com|chatgpt\.site|githubusercontent\.com|googleusercontent\.com|googleapis\.com|drive\.google\.com|docs\.google\.com|notion\.so|dropbox\.com|bit\.ly|t\.co)$|^[\d.]+$/i.test(u.hostname)||
     /[<>"'\\\s]/.test(value)||/@|[\\\u0000-\u001f]|(?:token|secret|auth|session|password)[=/]/i.test(decodeURIComponent(u.pathname)))return null;
  for(const [k,v] of u.searchParams){
   if(k.startsWith('utm_')){continue}
   if(!(u.hostname==='www.nda.gov.cn'&&k==='code'&&/^[0-9a-f-]{20,64}$/i.test(v))&&
      !(u.hostname==='www.navercorp.com'&&k==='seq'&&/^\d{1,9}$/.test(v))&&
      !(/^(?:id|p|v|page|articleId|docid)$/i.test(k)&&/^[\w-]{1,30}$/.test(v)))return null;
  }
  for(const key of [...u.searchParams.keys()])if(key.startsWith('utm_'))u.searchParams.delete(key);
  if(!/^#[a-z0-9-]{1,52}$/i.test(u.hash))u.hash='';
  return u.href;
 }catch{return null}
}
const validStamp=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(s);
async function lookupIssue(db,channel,published){
 if(!Object.hasOwn(channelLabel,channel)||!validStamp(published))return null;
 const row=await db.prepare('SELECT payload FROM issues WHERE issue_id=?').bind(channel+'-'+published).first();
 return row?JSON.parse(row.payload):seed.find(i=>i.published===published&&i.channel===channel);
}
async function appendDigests(db,d){
 if(!Array.isArray(d?.issues)||!d.issues.length||d.issues.length>25||typeof d.preview!=='boolean')return json({error:'invalid_batch'},422);
 const clean=[],ids=new Set(),when=new Date().toISOString();
 for(const entry of d.issues){
  const {channel,published,items}=entry||{},id=channel+'-'+published;
  const src=await lookupIssue(db,channel,published);
  if(!src||ids.has(id)||!Array.isArray(items)||!items.length||items.length>60)return json({error:'missing_issue',id},422);
  ids.add(id);
  const selected=[];let previous=-1;
  for(const ref of items){
   const {index,link,title,summary}=ref||{},story=src.items[index];
   const url=publishableURL(story?.links?.[link]?.[1]);
   if(!Number.isInteger(index)||!Number.isInteger(link)||index<=previous||!story||!url||
      !shortText(title,100,5)||!shortText(summary,180,15)||!shortText(story.brand,64)||
      story.title===title||typeof story.body!=='string'||story.body.includes(summary)||src.original?.includes(summary))
    return json({error:'check_summary_or_public_link',id,index},422);
   previous=index;
   selected.push({brand:story.brand,title,summary,
     category:shortText(story.category,30)?story.category:channelLabel[channel],
     place:shortText(story.place,18)?story.place:'',
     links:[[new URL(url).hostname.replace(/^www\./,''),url]]});
  }
  clean.push({channel,published,title:channelLabel[channel]+' · '+published.slice(0,10),items:selected});
 }
 if(d.preview)return json({preview:true,issues:clean});
 const changes=await db.batch(clean.map(i=>db.prepare('INSERT OR IGNORE INTO public_digests(issue_id,published,payload,received) VALUES(?,?,?,?)').bind(i.channel+'-'+i.published,i.published,JSON.stringify(i),when)));
 const inserted=changes.reduce((n,r)=>n+Number(r.meta.changes),0);
 return json({inserted,duplicate:inserted===0});
}
async function readPublic(db){
 const bundle=await db.prepare('SELECT payload,received FROM public_digests ORDER BY published DESC LIMIT 500').all();
 const latest=await db.prepare('SELECT payload,received FROM public_sources ORDER BY published DESC LIMIT 100').all();
 const quotes=await db.prepare('SELECT date,close,url,received FROM sge ORDER BY date').all();
 const issues=bundle.results.map(x=>JSON.parse(x.payload));
 const releases=latest.results.flatMap(r=>{
  const {url,brand,date}=JSON.parse(r.payload);
  const repo=repositories.find(([b])=>b===brand)?.[1],prefix='https://github.com/'+repo+'/releases/tag/';
  if(!repo||!url?.startsWith(prefix)||!publishableURL(url)||!/^[-a-zA-Z0-9_.+]{1,95}$/.test(url.slice(prefix.length)))return [];
  const title=brand+' · '+url.slice(prefix.length);
  return [{title,brand,date,body:title+' 正式版已发布，变更详情见项目发行说明。',source:'GitHub Releases',url}];
 });
 const sge=mergeSGE(quotes.results.map(({date,close,url})=>({date,close,url})));
 const updatedAt=[...bundle.results,...latest.results,...quotes.results].map(x=>x.received).filter(Boolean).sort().at(-1)||null;
 return Response.json({schema:1,updatedAt,issues,releases,sge},{headers:{
  ...heads,'Access-Control-Allow-Origin':publicOrigin,'Cache-Control':'no-store','Vary':'Origin'}});
}
