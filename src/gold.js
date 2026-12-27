// Shanghai Gold Exchange closing observations. Brief prices use a different time basis.
window.sgeGold=(()=>{
 const day=86400000;
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const label=date=>date.replaceAll('-','.');
 function read(input){
  const byDate=new Map();
  for(const item of Array.isArray(input)?input:[]){
   const {date,close,source,url}=item||{};
   if(typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||
      new Date(date).toISOString().slice(0,10)!==date||!Number.isFinite(close)||close<=0)continue;
   let u;
   try{u=new URL(url)}catch{continue}
   if(u.protocol!=='https:'||!['www.sge.com.cn','sge.com.cn'].includes(u.hostname)||u.username||u.password||u.port)continue;
   if(['start_date','end_date'].some(k=>u.searchParams.has(k)&&u.searchParams.get(k)!==date))continue;
   byDate.set(date,{date,close,url:u.href,source:String(source||'上海黄金交易所每日行情')});
  }
  const sorted=[...byDate.values()].sort((a,b)=>a.date.localeCompare(b.date));
  return sorted.map((item,i)=>{
   const prev=sorted[i-1];
   if(!prev)return item;
   // Missing sessions must not turn multi-day moves into daily changes.
   const gap=(Date.parse(item.date)-Date.parse(prev.date))/day;
   const adjacent=gap===1||gap===3&&new Date(prev.date).getUTCDay()===5;
   return adjacent?{...item,prev:prev.date,delta:Math.round((item.close-prev.close)*100)/100,percent:(item.close/prev.close-1)*100}:item;
  });
 }
 const sign=value=>(value>0?'+':'')+value.toFixed(2);
 const delta=(r,full)=>r.prev?`<span class="sg-delta" title="较 ${r.prev} 收盘" style="color:var(--${r.delta>0?'positive':r.delta<0?'negative':'dim'},var(--r-muted))">${full?sign(r.delta)+' · ':''}${sign(r.percent)}%</span>`:'<span class="sg-label" title="缺少相邻交易日的收盘价">—</span>';
 const source=(r,name)=>`<a class="sg-link" href="${escape(r.url)}" target="_blank" rel="noopener noreferrer" title="${escape(r.source)}" aria-label="查看 ${r.date} 上金所 Au99.99 每日行情">${name} ↗</a>`;
 function chart(data,selected,id){
  const part=data.slice(Math.max(0,selected-6),selected+1),n=part.length;
  if(n<2)return '';
  const vals=part.map(r=>r.close),low=Math.min(...vals),high=Math.max(...vals);
  const xy=part.map((r,i)=>[5+i*230/(n-1),high===low?24:6+36*(high-r.close)/(high-low)]);
  const line=xy.map(([x,y],i)=>(i&&part[i].prev?'L':'M')+x+' '+y).join(' ');
  const summary=part.map(r=>r.date+' 收盘 '+r.close.toFixed(2)).join('，');
  return `<div class="sg-graph" role="img" aria-label="Au99.99 人民币元每克，按交易记录等距排列。${summary}" title="${summary}">
    <svg viewBox="0 0 240 50" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".27"/><stop offset="1" stop-color="currentColor" stop-opacity=".01"/></linearGradient></defs>
    <path d="M5 24H235 M5 43H235" stroke="var(--border,var(--r-line))" stroke-dasharray="3 4" fill="none"/>
    ${part.slice(1).every(r=>r.prev)?`<path d="${line}V50H5Z" fill="url(#${id})"/>`:''}
    <path d="${line}" vector-effect="non-scaling-stroke" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.9"/>
    </svg>
    ${xy.map(([x,y],i)=>`<i style="left:${x/2.4}%;top:${y*2}%" title="${part[i].date} · ${part[i].close.toFixed(2)} 元/克"></i>`).join('')}
    <div class="sg-axis"><span>${label(part[0].date).slice(5)}</span><span>${label(part[n-1].date).slice(5)}</span></div>
   </div>`;
 }
 const styles=`<style>
 :is(#sig,#marketV2) .sg-block{font-variant-numeric:tabular-nums;color:var(--ink,var(--r-fg));container:sg/inline-size;min-width:0}
 :is(#sig,#marketV2) .sg-block .sg-label{font-family:inherit;font-size:12px;font-weight:400;line-height:1.5;color:var(--dim,var(--r-muted))}
 :is(#sig,#marketV2) .sg-block .sg-head,:is(#sig,#marketV2) .sg-block .sg-footer{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px 8px}
 :is(#sig,#marketV2) .sg-block .sg-head strong{font-size:14px;color:var(--ink,var(--r-fg));font-weight:600}
 :is(#sig,#marketV2) .sg-block .sg-price{font:600 clamp(24px,8.9cqw,32px)/1.24 var(--mono);letter-spacing:-.045em;color:var(--gold,#e8b45e);margin-right:6px}
 :is(#sig,#marketV2) .sg-block .sg-delta{font:500 13px/1.65 var(--mono);white-space:nowrap;letter-spacing:-.02em}
 :is(#sig,#marketV2) .sg-block .sg-summary{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;column-gap:clamp(10px,6cqw,24px);padding:8px 0}
 :is(#sig,#marketV2) .sg-block .sg-graph{position:relative;height:48px;color:var(--gold,#e8b45e);margin-bottom:17px}
 :is(#sig,#marketV2) .sg-block .sg-graph svg{display:block;width:100%;height:100%;overflow:visible}
 :is(#sig,#marketV2) .sg-block .sg-graph i{position:absolute;transform:translate(-50%,-50%);width:6px;height:6px;border-radius:50%;background:currentColor;box-shadow:0 0 0 1px var(--panel,var(--r-bg))}
 :is(#sig,#marketV2) .sg-block .sg-graph i:last-of-type{width:8px;height:8px;box-shadow:0 0 0 3px color-mix(in srgb,currentColor 18%,transparent)}
 :is(#sig,#marketV2) .sg-block .sg-axis{display:flex;justify-content:space-between;color:var(--dim,var(--r-muted));font:11px/1.4 var(--mono);padding-top:2px}
 :is(#sig,#marketV2) .sg-block .sg-link,:is(#sig,#marketV2) .sg-block .sg-footer button{display:inline-flex;align-items:center;color:var(--accent,var(--green));text-decoration:none;font-size:13px;font-weight:500;line-height:1.4;min-height:32px;padding:3px 0;white-space:nowrap}
 :is(#sig,#marketV2) .sg-block .sg-link:hover,:is(#sig,#marketV2) .sg-block .sg-footer button:hover{text-decoration:underline;text-underline-offset:4px}
 :is(#sig,#marketV2) .sg-block .sg-footer{padding:2px 0 5px;border-bottom:1px solid var(--border,var(--r-line))}
 :is(#sig,#marketV2) .sg-block .sg-footer button:first-child{background:var(--tint,var(--press));padding-inline:9px;border-radius:6px}
 :is(#sig,#marketV2) .sg-block :is(button,a):focus-visible{outline:2px solid var(--accent,var(--green));outline-offset:-2px}
 :is(#sig,#marketV2) .sg-block .sg-sheet{display:grid;grid-template-columns:minmax(215px, .9fr) minmax(350px, 1.4fr);align-items:center;gap:12px 28px}
 :is(#sig,#marketV2) .sg-block .sg-table{max-height:202px;overflow:auto;scrollbar-width:thin}
 :is(#sig,#marketV2) .sg-block table{border-collapse:separate;border-spacing:0;table-layout:auto;width:100%;font-size:13px;line-height:1.3;color:var(--ink,var(--r-fg));text-align:right}
 :is(#sig,#marketV2) .sg-block :is(th,td){padding:0 7px;white-space:nowrap;border-bottom:1px solid var(--border,var(--r-line));height:35px}
 :is(#sig,#marketV2) .sg-block th{color:var(--dim,var(--r-muted));font-weight:500;font-size:12px;background:var(--surface,var(--r-card));position:sticky;top:0;height:31px}
 :is(#sig,#marketV2) .sg-block tr:last-child td{border-bottom:none}
 :is(#sig,#marketV2) .sg-block :is(th,td):first-child{text-align:left}
 :is(#sig,#marketV2) .sg-block .sg-chosen td{background:var(--tint,var(--press))}
 :is(#sig,#marketV2) .sg-block .sg-table td button{color:var(--ink,var(--r-fg));line-height:1.3;font-size:13px;padding:2px 0;min-height:34px}
 :is(#sig,#marketV2) .sg-block .sg-table td button:is(:hover,[aria-pressed=true]){color:var(--accent,var(--green));text-decoration:underline;text-underline-offset:3px}
 :is(#sig,#marketV2) .sg-block .sg-table td b{font:600 14px var(--mono)}
 :is(#sig,#marketV2) .sg-block .sg-table .sg-link{min-height:34px;font-size:12px}
 :is(#sig,#marketV2) .sg-block .sg-table td :is(a,button):hover{background:transparent}
 :is(#sig,#marketV2) .sg-block .sg-desk-note{color:var(--dim,var(--r-muted));font-size:12px;line-height:1.55}
 :is(#sig,#marketV2) .sg-block .sg-history{padding:12px 17px;background:var(--panel,var(--r-bg));border-top:1px solid var(--border,var(--r-line))}
 :is(#sig,#marketV2) .sg-block .sg-history .sg-graph{max-width:240px}
 @container sg (max-width:700px){
  :is(#sig,#marketV2) .sg-block .sg-sheet{grid-template-columns:minmax(0,1fr);gap:4px}
  :is(#sig,#marketV2) .sg-block .sg-history{padding:10px 12px}
  :is(#sig,#marketV2) .sg-block .sg-history .sg-summary{padding-block:6px}
  :is(#sig,#marketV2) .sg-block .sg-history .sg-desk-note{margin-bottom:7px}
 }
 @container sg (max-width:390px){
  :is(#sig,#marketV2) .sg-block :is(th,td){padding-inline:3px}
  :is(#sig,#marketV2) .sg-block .sg-history{padding:10px 8px}
  :is(#sig,#marketV2) .sg-block .sg-table td :is(button,b,.sg-delta){font-size:12px}
 }
 @container sg (max-width:265px){
  :is(#sig,#marketV2) .sg-block .sg-summary{column-gap:8px}
  :is(#sig,#marketV2) .sg-block .sg-graph{height:38px}
  :is(#sig,#marketV2) .sg-block .sg-axis{font-size:10px}
  :is(#sig,#marketV2) .sg-block .sg-delta{font-size:12px}
  :is(#sig,#marketV2) .sg-block .sg-footer{gap:0 7px}
  :is(#sig,#marketV2) .sg-block .sg-footer button{font-size:12px}
 }
 </style>`;
 function summary(data,index,id){
  const r=data[index];
  return `<div class="sg-head"><strong>Au99.99 · 收盘</strong><time class="sg-label" datetime="${r.date}">${label(r.date)}</time></div>
   <div class="sg-summary"><div><div><b class="sg-price">${r.close.toFixed(2)}</b><span class="sg-label">元/克</span></div>
    ${r.prev?`<div class="sg-label">较前收</div>${delta(r,true)}`:'<div class="sg-label">上金所日行情</div>'}</div>${chart(data,index,id)}</div>`;
 }
 function cover(data,issue){
  if(!data.length)return '';
  return `<div class="sg-block">${styles}${summary(data,data.length-1,'sgHomePaint')}<div class="sg-footer">
   <button type="button" onclick="showPage('market')">收盘历史</button>
   ${issue>=0?`<button type="button" onclick="readerGo('original',${issue})">市场摘录</button>`:''}
   ${source(data.at(-1),'上金所')}</div></div>`;
 }
 function history(data,anchor){
  if(!data.length)return '';
  const i=anchor?data.findIndex(r=>r.date===anchor):data.length-1;
  const visible=i<0?data.length-1:i;
  const note=i<0?'所选日期未收录收盘价，显示最新记录。':'按北京交易日列示，独立于简报中的盘中参考价。';
  const rows=data.map((r,j)=>`<tr class="${j===i?'sg-chosen':''}">
   <td><button type="button" data-mv="sge:${r.date}" aria-pressed="${j===i}" aria-label="回看 ${r.date}">${r.date}</button></td>
   <td><b>${r.close.toFixed(2)}</b></td><td>${delta(r,false)}</td><td>${source(r,'原表')}</td></tr>`).reverse().join('');
  return `<div class="sg-block">${styles}<div class="sg-history sg-sheet"><div>${summary(data,visible,'sgDetailPaint')}<div class="sg-desk-note">上金所 · ${note}</div></div>
   <div class="sg-table"><table aria-label="上海黄金交易所 Au99.99 收盘日表，单位为人民币元每克">
   <thead><tr><th scope="col">交易日</th><th scope="col">收盘价</th><th scope="col">较前收</th><th scope="col">来源</th></tr></thead>
   <tbody>${rows}</tbody></table></div></div></div>`;
 }
 return {read,cover,history};
})();
