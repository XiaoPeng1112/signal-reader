// Local display only. No background polling, persistent storage, or forwarding of event titles or portfolio data.
;(()=>{
const defs=[
 ['SP500','标普 500','var(--cyan)','点','https://fred.stlouisfed.org/series/SP500'],
 ['NASDAQ100','纳斯达克 100','var(--indigo)','点','https://fred.stlouisfed.org/series/NASDAQ100'],
 ['GC','美国黄金期货','var(--gold)','美元 / 金衡盎司','https://www.cmegroup.com/markets/metals/precious/gold.html']
];
const datestr=t=>new Date(t).toISOString().slice(0,10);
const valid=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&datestr(s)===s;
const day=86400000,shift=(s,n)=>datestr(Date.parse(s)+day*n);
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format();
const display=v=>Number.isFinite(v)?v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'—';
const pct=v=>(v>0?'+':'')+v.toFixed(2)+'%';
const link=(url,t)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+t+' ↗</a>';
const btn=(action,text,on)=>'<button type="button" data-ms="'+action+'"'+(typeof on==='boolean'?' aria-pressed="'+on+'"':'')+'>'+text+'</button>';
const cache=[null,null,null],source=[];
function parse(t,i){
 const rows=t.trim().replace(/^\uFEFF/,'').split(/\r?\n/);
 const fields=s=>(s.match(/("(?:[^"]|"")*"|[^,;\t]*)([,;\t]|$)/g)||[]).map(x=>x.replace(/[,;\t]$/,'').trim().replace(/^"|"$/g,''));
 const names=fields(rows.shift()||'').map(x=>x.toUpperCase());
 const date=names.findIndex(x=>['DATE','OBSERVATION_DATE','TRADE DATE','日期','交易日期'].includes(x));
 const tag=i===2?['GC','GC=F','SETTLE','SETTLEMENT','CLOSE','结算价','收盘价']:i?['NASDAQ100','NDX','^NDX']:['SP500','SPX','^GSPC'];
 const symbols=['^GSPC','SPX','SP500','^NDX','NASDAQ100','NDX','GC=F','GC'];
 if(symbols.some(x=>names.includes(x)&&!tag.includes(x)))throw Error('mismatch');
 tag.push('CLOSE','收盘价');let val=tag.map(n=>names.indexOf(n)).find(j=>j>=0);
 if(date<0||val===undefined||names.some(x=>['NASDAQCOM','^IXIC','XAUUSD','GLD','SPY','QQQ'].includes(x)))throw Error('format');
 const out=new Map(),sym=names.findIndex(n=>['SYMBOL','TICKER','代码'].includes(n));
 for(const row of rows){
  const c=fields(row),raw=c[date]||'',d=raw.replace(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,(_,m,n,y)=>y+'-'+m.padStart(2,'0')+'-'+n.padStart(2,'0'));
  const v=Number((c[val]||'').replaceAll(',',''));
  if(sym>=0&&c[sym]&&!tag.includes(c[sym].trim().toUpperCase()))throw Error('symbol');
  if(valid(d)&&v>0&&Number.isFinite(v)){if(out.has(d)&&out.get(d)!==v)throw Error('duplicate');out.set(d,v)}
 }
 if(out.size<2)throw Error('empty');
 return {points:[...out].sort(([x],[y])=>x.localeCompare(y)),map:out,col:names[val]};
}
const css=`
.msBoard{--ms-edge:var(--border);--ms-quiet:var(--dim);--ms-hot:var(--hint);display:grid;gap:14px;min-width:0;grid-template-columns:minmax(0,1fr);color:var(--ink);padding:18px;background:var(--panel);border-radius:12px;border:1px solid var(--ms-edge);font:14px/1.6 system-ui,sans-serif;font-variant-numeric:tabular-nums}
.msBoard .msFlex{display:flex;align-items:center;flex-wrap:wrap;gap:7px 14px;justify-content:space-between}
.msBoard .msBar{display:flex;align-items:center;flex-wrap:wrap;gap:5px;max-width:100%}
.msBoard .msSmall,.msBoard small{font-size:12px;color:var(--ms-quiet);line-height:1.7}
.msBoard .msTitle{font-size:18px;font-weight:650}
.msBoard :is(button,input,a){border:0;background:transparent;color:var(--ink);font-size:13px;min-height:34px;padding:5px 9px;border-radius:5px;cursor:pointer;line-height:1.5}
.msBoard button{border:1px solid var(--ms-edge)}
.msBoard button:is([aria-pressed=true],:hover){border-color:var(--tint-edge);color:var(--ms-hot);background:var(--control)}
.msBoard a{color:var(--ms-hot);padding:4px 1px;text-underline-offset:4px;text-decoration:underline}
.msBoard input[type=date]{background:var(--surface);color-scheme:var(--scheme);border:1px solid var(--stroke);width:139px;max-width:100%}
.msBoard .msCards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.msBoard .msCard{display:grid;align-content:start;gap:4px;padding:13px 14px;background:var(--tier);border-radius:8px;border-top:2px solid var(--tone);min-width:0}
.msBoard .msCard b{font-size:14px;font-weight:550;color:var(--tone)}
.msBoard .msBig{font:550 clamp(20px,2vw,29px)/1.25 ui-monospace,monospace;letter-spacing:-.04em;white-space:nowrap}
.msBoard .msTrace{position:relative;margin:12px 6px 5px 59px;height:201px;cursor:crosshair;touch-action:pan-y}
.msBoard .msTrace svg{width:100%;height:100%;overflow:visible;display:block}
.msBoard .msRule{position:absolute;left:0;right:0;border-top:1px dashed var(--border);pointer-events:none}
.msBoard .msRule span{position:absolute;right:calc(100% + 7px);top:-11px;font:12px/1.5 ui-monospace,monospace;color:var(--ms-quiet)}
.msBoard .msCursor{position:absolute;top:0;bottom:0;border-left:1px solid var(--copy);pointer-events:none}
.msBoard .msCursor i{position:absolute;left:-1px;width:10px;height:10px;transform:translate(-50%,-50%);border-radius:50%;border:2px solid var(--panel)}
.msBoard .msAxis{margin-left:56px}
.msBoard input[type=range]{display:block;width:100%;height:28px;accent-color:var(--ms-hot);padding:0;margin:0}
.msBoard .msNotes{padding-top:10px;border-top:1px solid var(--ms-edge);color:var(--ms-quiet);font-size:12px}
.msBoard .msImages{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px}
.msBoard img{width:100%;display:block;border-radius:6px}
.msBoard :focus-visible{outline:2px solid var(--ms-hot)}
.msBoard details summary{cursor:pointer}
@media(max-width:770px){.msBoard{padding:12px;gap:10px}.msBoard .msCards{grid-template-columns:minmax(0,1fr);gap:6px}.msBoard .msCard{grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 8px;padding:9px 11px;border-left:2px solid var(--tone);border-top:0}.msBoard .msBig{font-size:19px}.msBoard .msCard small{grid-column:1/-1}.msBoard .msTrace{height:159px;margin-left:56px}.msBoard .msAxis{margin-left:52px}.msBoard input[type=date]{width:133px;padding:4px}.msBoard .msBar{gap:6px}}
`;
window.mountSeries=function mountSeries(el,isoDate=''){
 const embedded=el.classList.contains("mvSeries");
 const open=new Set();const initial=String(isoDate||'').slice(0,10),end=today();
 let anchor=valid(initial)?initial:'',span=anchor?61:366,start='',stop='',selected='',warn='';
 function setBounds(n){
  span=n;
  const right=anchor||end;
  start=shift(right,anchor?-Math.floor(n/2):1-n);
  stop=anchor?shift(start,n-1):right;
  selected=anchor;
 }
 setBounds(span);
 const host=document.createElement('section');host.className='msBoard';host.setAttribute('aria-label','市场历史日线对照');el.replaceChildren(host);
 const $=s=>host.querySelector(s),active=()=>host.parentNode===el;
 const goldURL=()=>'https://finance.yahoo.com/quote/GC%3DF/history/?period1='+Date.parse(start)/1000+'&period2='+Date.parse(shift(stop,1))/1000;
 const fredURL=i=>'https://fred.stlouisfed.org/graph/fredgraph.png?id='+defs[i][0]+'&cosd='+start+'&coed='+stop;
 function render(){
  if(!active())return;
  const series=defs.map((_,i)=>(cache[i]?.points||[]).filter(([d])=>d>=start&&d<=stop));
  const idx=series.map((s,i)=>s.length>1?i:-1).filter(i=>i>=0);
  const common=idx.length?series[idx[0]].map(r=>r[0]).filter(d=>idx.every(i=>cache[i].map.has(d))):[];
  const base=common.length>1?common[0]:null,last=common.at(-1);
  const options=[[31,'1 个月'],[61,'2 个月'],[183,'半年'],[366,'1 年'],[1096,'3 年'],[1827,'5 年'],[3652,'10 年']];
  const html='<style>'+css+'</style><div class="msFlex"><span class="msTitle">跨市场日线</span><div class="msBar">'+options.map(([n,t])=>btn('r'+n,t,span===n)).join('')+'</div></div>'+
   '<div class="msFlex">'+(embedded?'<div class="msBar">查询区间 '+btn('latest',initial?'回到事件区间':'近一年')+'</div>':'<label class="msBar">事件日期 <input aria-label="事件日期" type="date" class="msDate" value="'+anchor+'">'+btn('latest','最近')+'</label>')+'<div class="msBar"><input aria-label="起始日期" class="msStart" type="date" value="'+start+'"><span>–</span><input aria-label="终止日期" class="msStop" type="date" value="'+stop+'"></div></div>'+
   '<div class="msSmall" role="status">'+(warn||((anchor?'按 '+anchor+' 前后':'截至 '+stop)+' · '+(span?span+' 个日历日':'自选区间')+' · 按各市场交易日期对照'))+'</div>'+
   '<div class="msCards">'+defs.map(([id,n,c,u,url],i)=>'<article class="msCard" style="--tone:'+c+'"><b>'+n+'</b><div class="msBig msV'+i+'"></div><small class="msD'+i+'"></small><small class="msP'+i+'"></small></article>').join('')+'</div><div class="msGraph"></div>'+
   '<div class="msImages"></div><div class="msNotes"><div class="msFlex">'+defs.slice(0,2).map(([id,n,c,u,url],i)=>link(url,n+' · FRED')).join('')+link(goldURL(),'GC=F 区间日线')+link('https://finviz.com/futures?t=GC&p=d','GC 日线图')+link(defs[2][4],'CME 合约')+'</div>'+
   '<div>指数原图按收盘点位展示。GC=F 以美元／金衡盎司计价，换月可能影响涨跌幅。外部图表需联网，休市日可能没有记录。</div>'+
   '<details><summary>来源与个人使用说明</summary><div>标普 500 © 2016 S&amp;P Dow Jones Indices LLC，纳斯达克 100 © 2016 NASDAQ OMX Group, Inc. 点击查看直接读取 FRED 原图，标普 500 仅有近 10 年日线。请遵守原始数据版权及个人使用范围，勿转发或再发布。'+link('https://fred.stlouisfed.org/legal/terms/','服务条款')+'。GC=F 区间历史由 Yahoo Finance 提供，可能要求登录。手动加载的文件仅在当前页面内存中处理。</div></details>'+
   '<div class="msFlex"><div class="msBar">'+'<select class="msPick" aria-label="导入资产" style="background:var(--tier);color:var(--ink);padding:6px;border:1px solid var(--stroke);border-radius:5px"><option value="2">美国黄金期货</option><option value="0">标普 500</option><option value="1">纳斯达克 100</option></select>'+(cache.some(Boolean)?btn('clear','清除本机数据'):'')+btn('file','载入授权日线 CSV')+'<input hidden type="file" accept=".csv,text/csv" style="display:none"></div><small>确认资产后载入单一品种的 Date、Close 两列。黄金期货也支持 Settle 列。</small></div></div>';
  host.innerHTML=html;
  function update(d){
   selected=d;
   defs.forEach(([id,name,col,unit],i)=>{
    if(!cache[i])return;const s=series[i],v=cache[i]?.map.get(d),show=Number.isFinite(v),ok=base&&idx.includes(i);
    $('.msV'+i).textContent=show?display(v):'—';
    $('.msD'+i).textContent=show?d+' · '+unit+(ok?' · '+pct(100*(v/cache[i].map.get(base)-1)):''):(d||'区间内')+' 无记录';
    $('.msP'+i).textContent=s.length?source[i]+' · '+s.length+' 条 · '+s[0][0]+' 至 '+s.at(-1)[0]:'可查 '+cache[i].points[0][0]+' 至 '+cache[i].points.at(-1)[0];
   });
  }
  if(!selected)selected=last||series.flat().map(x=>x[0]).sort().at(-1)||'';
  update(selected);
  if(base){
   const values=idx.map(i=>common.map(d=>100*(cache[i].map.get(d)/cache[i].map.get(base)-1)));
   const all=values.flat(),lo=Math.min(...all),hi=Math.max(...all);
   const x=j=>j*100/(common.length-1),y=v=>hi===lo?50:94-(v-lo)*88/(hi-lo);
   const path=v=>v.map((n,j)=>(j?'L':'M')+x(j).toFixed(3)+' '+y(n).toFixed(3)).join('');
   const axis=hi===lo?[lo]:[hi,(hi+lo)/2,lo];
   $('.msGraph').innerHTML='<div class="msFlex"><span>区间涨跌幅</span><small>以 '+base+' 为基准 · '+common.length+' 个'+(idx.length>1?'共同':'')+'交易日</small></div><div class="msTrace">'+axis.map(v=>'<div class="msRule" style="top:'+y(v)+'%"><span>'+pct(v)+'</span></div>').join('')+'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+values.map((v,k)=>'<path d="'+path(v)+'" stroke="'+defs[idx[k]][2]+'" fill="none" stroke-width="1.7" vector-effect="non-scaling-stroke"/>').join('')+'</svg><div class="msCursor" hidden></div></div><div class="msAxis"><input type="range" aria-label="交易日" min="0" max="'+(common.length-1)+'" step="1"><div class="msFlex"><small>'+base+'</small><small>'+last+'</small></div></div><div class="msSmall">横轴按有记录的共同交易日等距排列，拖动查看当日数值和相对基准的涨跌幅。'+(anchor&&!common.includes(anchor)?'事件日期缺少共同记录，图中未标为交易日。':'')+'</div>';
   const slider=$('.msAxis input'),mark=$('.msCursor'),area=$('.msTrace');
   function pick(j){
    if(j<0){mark.hidden=true;slider.value=Math.max(0,common.findLastIndex(d=>d<selected));slider.setAttribute('aria-valuetext','所选日期无共同记录');return}
    mark.hidden=false;mark.style.left=x(j)+'%';slider.value=j;slider.setAttribute('aria-valuetext',common[j]);update(common[j]);
    mark.innerHTML=values.map((v,k)=>'<i style="background:'+defs[idx[k]][2]+';top:'+y(v[j])+'%"></i>').join('');
   }
   pick(common.indexOf(selected));slider.oninput=()=>pick(+slider.value);
   const snap=e=>{const r=area.getBoundingClientRect();if(r.width)pick(Math.max(0,Math.min(common.length-1,Math.round((e.clientX-r.left)/r.width*(common.length-1)))));};
   area.onpointerdown=e=>{area.setPointerCapture(e.pointerId);snap(e)};
   area.onpointermove=e=>{if(area.hasPointerCapture(e.pointerId))snap(e)};
  }else if(idx.length>1)$('.msGraph').textContent='区间内无法找到至少两个共同交易日。请调整区间。';
  const originals=$('.msImages');

  defs.forEach(([id,name,color,u,url],i)=>{
   if(cache[i])return;
   $('.msV'+i).textContent=i===2?'GC=F':id;
   $('.msD'+i).innerHTML=i===2?link(goldURL(),'查看区间日线'):btn('view'+i,open.has(i)?'收起原图':'查看区间原图',open.has(i));
   $('.msP'+i).textContent=i===2?'Yahoo Finance · 美元 / 金衡盎司':'FRED · 收盘点位';
  });
  for(const i of open){
   const url=fredURL(i),fig=document.createElement('div');
   fig.innerHTML='<div class="msFlex"><small>'+defs[i][1]+' · FRED</small>'+link(url,'放大原图')+'</div><div class="msSmall">正在直接读取 FRED 原图…</div>';
   const img=document.createElement('img');img.alt=defs[i][1]+' '+start+' 至 '+stop+' 官方区间图';img.referrerPolicy='no-referrer';
   img.onload=()=>fig.children[1].hidden=true;
   img.onerror=()=>{img.hidden=true;fig.children[1].innerHTML='此区间未能加载原图。'+link(defs[i][4],'前往 FRED 查询')};
   fig.append(img);originals.append(fig);img.src=url;
  }
  originals.hidden=!open.size;originals.style.display=open.size?'grid':'none';
  $('.msGraph').hidden=!$('.msGraph').innerHTML;
  if(!embedded)$('.msDate').onchange=e=>{anchor=e.target.value;warn='';setBounds(anchor?61:366);render()};
  function bounds(){
   const a=$('.msStart').value,b=$('.msStop').value;
   if(!valid(a)||!valid(b)||a>b){$('.msSmall[role=status]').textContent='请确认起止日期完整，且结束日期不早于开始日期。';return}
   start=a;stop=b;span=0;warn='';
   if(embedded&&valid(initial))anchor=initial;
   if(anchor&&(anchor<start||anchor>stop)){anchor='';if(embedded)warn='自选区间不含上方事件日期。用「回到事件区间」恢复对照。'}
   selected=anchor;render();
  }
  $('.msStart').onchange=$('.msStop').onchange=bounds;
  const file=$('input[type=file]');
  file.onchange=async()=>{
   const f=file.files[0];if(!f)return;
   try{
    if(f.size>12*1024*1024)throw Error('limit');
    const i=+$('.msPick').value,t=await f.text();
    if(!active())return;
    const parsed=parse(t,i);
    cache[i]=parsed;source[i]='本机 · '+parsed.col;open.delete(i);
    warn=defs[i][1]+' · 本机载入 '+parsed.points.length+' 条。仅本页有效。';
    if(!anchor&&!parsed.points.some(([d])=>d>=start&&d<=stop)){start=parsed.points[0][0];stop=parsed.points.at(-1)[0];span=0}
    selected=anchor;
   }catch(e){warn=e.message==='limit'?'请使用 12 MB 以内的 CSV。':e.message==='duplicate'?'同一天存在冲突数值，请核实合约和数据。':'未识别日期与指定资产的数值列，请核对 CSV。'}
   render()
  };
  host.onclick=e=>{
   const a=e.target.closest('[data-ms]')?.dataset.ms;if(!a)return;
   warn='';
   if(a==='file'){file.click();return}
   if(/^r\d+$/.test(a)){if(embedded&&valid(initial))anchor=initial;setBounds(+a.slice(1))}
   if(a==='latest'){anchor=embedded&&valid(initial)?initial:'';setBounds(anchor?61:366)}
   if(a==='clear'){cache.fill(null);selected=anchor}
   if(a.startsWith('view')){const i=+a.slice(-1);open.has(i)?open.delete(i):open.add(i)}
   render();
  }
 };
 render();
}
})();
