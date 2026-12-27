
window.marketReplay=function marketReplay(el,openDeepSeek){
 const dates=[21,22,23,24,27,28,29,30,31];
 const data=[
  {name:'标普 500',id:'S&P 500',values:[6049.24,6086.37,6118.71,6101.24,6012.28,6067.70,6039.31,6071.17,6040.53],src:'https://fred.stlouisfed.org/data/SP500'},
  {name:'纳斯达克 100',id:'NASDAQ-100',values:[21566.51,21853,21900.93,21774.01,21127.28,21463.04,21411.46,21508.12,21478.05],src:'https://fred.stlouisfed.org/data/NASDAQ100'},
  {name:'美国黄金期货',id:'GC=F',values:[2759.20,2770.90,2765.00,2778.90,2738.40,2767.50,2769.80,2823.00,2812.50],src:'https://finance.yahoo.com/quote/GC%3DF/history/?period1=1735257600&period2=1797552000'}
 ];
 const events=[
  ['01.20','DeepSeek 发布 R1','与六款蒸馏模型同时发布。','https://api-docs.deepseek.com/news/news250120/','发布公告'],
  ['01.27','股指与黄金同日下跌','标普 500 收跌 1.46%，纳斯达克 100 收跌 2.97%。美国黄金期货下跌约 1.5%。路透援引 CME FedWatch 称，市场普遍预计美联储将维持利率。','https://wealthinsights.metrobank.com.ph/reuters/precious-gold-retreats-as-investors-liquidate-positions-in-equities-sell-off/','路透报道'],
  ['01.29','美联储维持利率','联邦基金利率目标区间保持在 4.25%–4.50%，与此前的主流预期一致。','https://www.federalreserve.gov/newsevents/pressreleases/monetary20250129a.htm','美联储决议'],
  ['01.29','微软提供 R1 托管渠道','Azure AI Foundry 和 GitHub 增加了模型接入方式。','https://azure.microsoft.com/en-us/blog/deepseek-r1-is-now-available-on-azure-ai-foundry-and-github/','微软公告'],
  ['05.28','后续更新 · R1-0528','新版本支持函数调用和 JSON 输出。','https://api-docs.deepseek.com/news/news250528/','更新日志']
 ];
 const num=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
 const fmt=p=>(p<0?'−':p>0?'+':'')+Math.abs(p).toFixed(2)+'%';
 const change=(a,i,j=3)=>100*(data[a].values[i]/data[a].values[j]-1);
 const link=(h,t)=>`<a href="${h}" target="_blank" rel="noopener noreferrer">${t}</a>`;
 const root=document.createElement('section');
 root.className='mrv';
 el.replaceChildren(root);
 let asset=1,day=4,both=true;
 const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
 const css=`
.mrv{--mr-ink:var(--ink);--mr-dim:var(--dim);--mr-green:var(--accent);--mr-line:var(--border);--mr-red:var(--negative);--mr-amber:var(--gold);--mr-bg:var(--panel);--mr-mono:ui-monospace,SFMono-Regular,Consolas,monospace;color:var(--mr-ink);font:400 16px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums;container-type:inline-size;min-width:0;width:100%}
.mrv *{box-sizing:border-box}
.mrv :is(h1,h2,h3,p,figure){margin:0}
.mrv :is(button,a,input){cursor:pointer}
.mrv a{color:var(--mr-green);font-size:13px;text-decoration:none}
.mrv a:hover{text-decoration:underline}
.mrv button{color:inherit;font:inherit;background:none;padding:0;border:none;text-align:left}
.mrv :is(a,button,input):focus-visible{outline:2px solid var(--mr-green);outline-offset:3px}
.mrv .mr-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between}
.mrv .mr-k{font:500 12px/1.5 var(--mr-mono);color:var(--mr-dim);letter-spacing:.04em}
.mrv .mr-intro{padding:6px 0 16px}
.mrv .mr-intro h2{font-size:clamp(22px,3cqi,30px);line-height:1.4;font-weight:620}
.mrv .mr-tag{display:inline-flex;align-items:center;gap:7px;font-size:13px;color:var(--mr-dim)}
.mrv .mr-tag:before{content:"";width:8px;height:8px;display:inline-block;border-radius:50%;border:1px solid currentColor}
.mrv .mr-box,.mrv .mr-tabs button{border:1px solid var(--mr-line);background:var(--mr-bg);border-radius:12px;min-width:0}
.mrv .mr-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:16px}
.mrv .mr-tabs button{position:relative;padding:14px 18px;overflow:hidden;transition:background .15s}
.mrv .mr-tabs button:hover{background:var(--control)}
.mrv .mr-tabs button[aria-pressed=true]{border-color:color-mix(in srgb,var(--accent) 53%,transparent);background:linear-gradient(115deg,var(--tint),var(--tier))}
.mrv .mr-tabs button[aria-pressed=true] .mr-title{color:var(--mr-green)}
.mrv .mr-title{font-size:15px;font-weight:600}
.mrv .mr-tabs strong{font:600 clamp(20px,2.2cqi,32px)/1.3 var(--mr-mono);letter-spacing:-.06em}
.mrv .mr-tabs .mr-n{margin-top:10px;gap:5px}
.mrv .mr-tabs small{font:500 14px var(--mr-mono);color:var(--mr-red)}
.mrv .mr-grid{display:grid;align-items:start;grid-template-columns:minmax(0,1.95fr) minmax(300px,1fr);gap:16px}
.mrv .mr-col{display:grid;gap:16px;min-width:0}
.mrv .mr-box{padding:clamp(14px,2cqi,25px)}
.mrv .mr-box h3{font-size:17px;font-weight:620;line-height:1.45}
.mrv .mr-box p{color:var(--copy);font-size:15px;line-height:1.8;margin:7px 0}
.mrv .mr-mini{padding:6px 10px;border:1px solid var(--stroke);border-radius:7px;font-size:13px;color:var(--dim);display:flex;align-items:center;gap:7px}
.mrv .mr-mini[aria-pressed=true]{color:var(--mr-green);border-color:var(--tint-edge);background:color-mix(in srgb,var(--accent) 50%,transparent)}
.mrv .mr-mini:hover{color:var(--mr-green);border-color:currentColor}
.mrv .mr-quote{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;margin:22px 0 12px;flex-wrap:wrap}
.mrv .mr-quote strong{font:600 clamp(27px,3cqi,40px)/1.3 var(--mr-mono);letter-spacing:-.055em;display:inline-block;margin-right:7px}
.mrv .mr-quote small{font-size:13px;color:var(--mr-dim)}
.mrv .mr-info{display:flex;flex-wrap:wrap;gap:6px 15px}
.mrv .mr-info span{font-size:13px;color:var(--mr-dim)}
.mrv .mr-info b{display:block;font:500 16px/1.4 var(--mr-mono);color:var(--mr-ink)}
.mrv .mr-info .down{color:var(--mr-red)}
.mrv .mr-info .up{color:var(--mr-green)}
.mrv .mr-legend{display:flex;flex-wrap:wrap;gap:6px 16px;margin-bottom:4px;font-size:13px;align-items:center}
.mrv .mr-legend span{display:flex;align-items:center;gap:7px}
.mrv .mr-legend i{display:inline-block;border-top:2px solid var(--mr-green);width:16px}
.mrv .mr-legend span+span i{border-top:2px dashed var(--indigo)}
.mrv .mr-legend span:nth-child(3) i{border-top:2px dotted var(--gold)}
.mrv .mr-chart{position:relative;padding:14px 10px 0 42px;margin:0}
.mrv .mr-plot{position:relative;cursor:crosshair;height:clamp(172px,24cqi,288px);touch-action:pan-y}
.mrv .mr-plot svg{width:100%;height:100%;display:block;overflow:visible}
.mrv .mr-scale{position:absolute;left:-45px;transform:translateY(-50%);width:36px;text-align:right;color:var(--dim);font:12px var(--mr-mono)}
.mrv .mr-cursor{position:absolute;inset:0 auto 0 0;width:1px;background:color-mix(in srgb,var(--accent) 48%,transparent);pointer-events:none}
.mrv .mr-cursor i{position:absolute;display:block;width:9px;height:9px;left:50%;border-radius:50%;background:var(--mr-green);border:1.5px solid var(--mr-bg);box-shadow:0 0 0 4px color-mix(in srgb,var(--accent) 14%,transparent);transform:translate(-50%,-50%)}
.mrv .mr-cursor i+i{background:var(--indigo);box-shadow:0 0 0 4px color-mix(in srgb,var(--indigo) 14%,transparent)}
.mrv .mr-cursor i:nth-child(3){background:var(--gold);box-shadow:0 0 0 4px color-mix(in srgb,var(--gold) 14%,transparent)}
.mrv .mr-days{display:flex;justify-content:space-between;align-items:center;margin:3px -10px 0}
.mrv .mr-days button{width:20px;text-align:center;min-height:35px;color:var(--mr-dim);font:13px var(--mr-mono)}
.mrv .mr-days button[aria-pressed=true]{color:var(--mr-green);font-weight:700}
.mrv .mr-range{display:block;width:calc(100% + 16px);margin:0 -8px;height:27px;accent-color:var(--mr-green);padding:0}
.mrv .mr-caption{color:var(--mr-dim);font-size:13px;margin:12px 0 0;line-height:1.65}
.mrv .mr-links{display:flex;flex-wrap:wrap;gap:6px 15px;padding-top:12px;margin-top:13px;border-top:1px solid var(--mr-line)}
.mrv .mr-time{position:relative;padding:0 0 20px 22px;border-left:1px solid var(--stroke);margin-left:5px}
.mrv .mr-time:first-of-type{margin-top:20px}
.mrv .mr-time:last-child{border-color:transparent;padding-bottom:0}
.mrv .mr-time:before{content:"";width:9px;height:9px;border-radius:50%;position:absolute;left:-5px;top:4px;background:var(--muted);box-shadow:0 0 0 3px var(--mr-bg)}
.mrv .mr-time.highlight:before{background:var(--mr-green);box-shadow:0 0 0 4px var(--tint-bold)}
.mrv .mr-time small{display:block;font:500 13px/1.3 var(--mr-mono);color:var(--mr-dim)}
.mrv .mr-time.highlight small{color:var(--mr-green)}
.mrv .mr-time b{font-size:15px;display:block;margin-top:6px}
.mrv .mr-time p{font-size:14px;line-height:1.7;margin:3px 0}
.mrv .mr-context b{color:var(--mr-ink);font-size:15px;margin-right:10px}
.mrv .mr-context p{margin:12px 0 0}
.mrv .mr-back{background:var(--accent);color:var(--on-accent);border-radius:8px;padding:10px 15px;display:block;width:100%;text-align:center;font-weight:650;font-size:15px}
.mrv .mr-back:hover{background:var(--key)}
@container(max-width:840px){
 .mrv .mr-grid{grid-template-columns:minmax(0,1fr)}
 .mrv .mr-tabs button{padding:12px}
 .mrv .mr-tabs .mr-k{display:none}
 .mrv .mr-tabs button strong{font-size:20px}
}
@container(max-width:580px){
 .mrv .mr-tabs{gap:6px;margin-bottom:10px}
 .mrv .mr-tabs button{padding:11px 7px 9px;border-radius:8px}
 .mrv .mr-title{font-size:13px;white-space:nowrap}
 .mrv .mr-tabs button strong{font-size:clamp(15px,4.3cqi,20px)}
 .mrv .mr-tabs .mr-n{display:grid;gap:4px;margin-top:6px}
 .mrv .mr-tabs small{font-size:12px}
 .mrv .mr-grid,.mrv .mr-col{gap:10px}
 .mrv .mr-info{width:100%;justify-content:flex-start;gap:20px}
 .mrv .mr-mini{min-height:37px}

 .mrv .mr-box h3{font-size:16px}
 .mrv .mr-plot{height:188px}
 .mrv .mr-days button{min-height:42px}
 .mrv .mr-links a{padding:5px 0}
}
@container(max-width:338px){
 .mrv .mr-tabs button{padding:9px 4px}
 .mrv .mr-title{font-size:12px}
 .mrv .mr-tabs button strong{font-size:14px}
 .mrv .mr-grid .mr-box{padding:12px}
}
`;
 root.innerHTML=`<style>${css}</style>
 <div class="mr-row mr-intro"><h2>市场回放</h2><span class="mr-tag">历史数据 · 2025 年 1 月 27 日 · 较前一交易日 · 非实时</span></div>
 <div class="mr-tabs" role="group" aria-label="1 月 27 日收盘或结算 · 较前一交易日">${data.map((s,a)=>`<button type="button" data-market="${a}"><span class="mr-row"><span class="mr-title">${s.name}</span><span class="mr-k">${s.id}</span></span><span class="mr-row mr-n"><strong>${num(s.values[4])}</strong><small>${fmt(change(a,4))}</small></span></button>`).join('')}</div>
 <div class="mr-grid">
 <div class="mr-col">
 <section class="mr-box mr-dynamic"></section>
 <section class="mr-box mr-context"><h3>这次波动能说明什么？</h3>
 <p><b>当日表现</b>1 月 27 日，纳斯达克 100 的跌幅比标普 500 多 ${Math.abs(change(1,4)-change(0,4)).toFixed(2)} 个百分点。美国黄金期货按 24 日收盘计算下跌 1.46%，路透取一位小数为 1.5%。路透当天报道了投资者对 DeepSeek 的关注，收盘数据本身无法量化 R1 的影响。</p>
 <p><b>一种解释</b>路透采访的分析师提出，股票抛售期间，部分投资者可能卖出黄金补充流动性。它无法独立解释当天的全部价格变化。</p>
 <p><b>后续回看</b>两只指数在次日反弹。到 1 月 31 日，黄金期货较 24 日上涨 ${change(2,8).toFixed(2)}%，标普 500 和纳斯达克 100 仍分别比 24 日收盘低 ${Math.abs(change(0,8)).toFixed(2)}% 和 ${Math.abs(change(1,8)).toFixed(2)}%。</p>
 </section>
 </div>
 <div class="mr-col"><section class="mr-box"><div class="mr-row"><h3>事件时间线</h3><span class="mr-k">2025</span></div>
 <div style="margin-top:20px">${events.map(([date,title,body,url,credit],i)=>`<div class="mr-time ${i===1?'highlight':''}"><small>${date}</small><b>${title}</b><p>${body}</p>${link(url,credit)}</div>`).join('')}</div></section>
 <button class="mr-back" type="button">查看 DeepSeek 专题</button></div>
 </div>`;
 q('.mr-back').onclick=()=>openDeepSeek();
 const ys=p=>(2.1-p)/5.6*100;
 const lines=()=>both?[asset,...[0,1,2].filter(i=>i!==asset)]:[asset];
 function move(d){
  day=Math.max(0,Math.min(8,Math.round(d)));
  const a=asset,s=data[a];
  const quote=(p,t)=>`<span>${t}<b class="${p===null?'':p>0?'up':p<0?'down':''}">${p===null?'—':fmt(p)}</b></span>`;
  q('.mr-quote').innerHTML=`<div><strong>${num(s.values[day])}</strong><small>${a===2?'美元/盎司':'点'} · 1 月 ${dates[day]} 日收盘</small></div>
   <div class="mr-info">${quote(day?change(a,day,day-1):null,'较前日')}${quote(change(a,day),'较 24 日')}</div>`;
  q('.mr-legend').innerHTML=lines().map(idx=>`<span><i></i>${data[idx].name} ${fmt(change(idx,day))}</span>`).join('');
  const c=q('.mr-cursor');
  c.style.left=day*12.5+'%';
  c.innerHTML=lines().map(idx=>`<i style="top:${ys(change(idx,day))}%"></i>`).join('');
  q('.mr-range').value=day;
  q('.mr-range').setAttribute('aria-valuetext','2025 年 1 月 '+dates[day]+' 日，'+s.name+'收盘 '+num(s.values[day])+(a===2?' 美元每盎司':' 点'));
  all('.mr-days button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===day)));
 }
 function draw(){
  all('[data-market]').forEach((b,a)=>b.setAttribute('aria-pressed',String(a===asset)));
  const box=q('.mr-dynamic'),s=data[asset];
  const levels=[2,1,0,-1,-2,-3];
  const pts=idx=>data[idx].values.map((_,i)=>[i*12.5,ys(change(idx,i))]).join(' ');
  box.innerHTML=`<div class="mr-row"><h3>${s.name} · 收盘回放</h3><button type="button" class="mr-mini" aria-pressed="${both}">${both?'✓ 三项对比':'三项对比'}</button></div>
  <div class="mr-quote" aria-live="polite"></div><div class="mr-legend"></div>
  <figure class="mr-chart" aria-label="2025 年 1 月 21 日至 31 日，各品种相对 24 日收盘涨跌幅">
   <div class="mr-plot"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    ${levels.map(p=>`<path d="M0 ${ys(p)} H100" stroke="${p===0?'var(--muted)':'var(--border)'}" stroke-width="1" stroke-dasharray="${p===0?'5 4':'2 4'}" vector-effect="non-scaling-stroke"/>`).join('')}
    <path d="M50 0V100" stroke="var(--gold)" opacity=".54" stroke-width="1.2" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>
    ${lines().reverse().map(idx=>`<polyline points="${pts(idx)}" stroke="${idx===asset?'var(--accent)':idx===lines()[1]?'var(--indigo)':'var(--gold)'}" stroke-width="${idx===asset?2.7:2}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${idx===asset?'none':idx===lines()[1]?'5 5':'2 4'}" vector-effect="non-scaling-stroke" fill="none"/>`).join('')}
   </svg>
   ${levels.map(p=>`<span class="mr-scale" style="top:${ys(p)}%">${p>0?'+':''}${p}%</span>`).join('')}
   <div class="mr-cursor"></div></div>
   <div class="mr-days">${dates.map((d,i)=>`<button type="button" aria-label="1 月 ${d} 日，收盘 ${num(s.values[i])} ${asset===2?'美元每盎司':'点'}">${d}</button>`).join('')}</div>
   <input type="range" class="mr-range" min="0" max="8" step="1" aria-label="选择交易日">
  </figure>
  <div class="mr-caption">2025 年 1 月 · 9 个交易日。折线显示相对 1 月 24 日收盘的涨跌幅，橙色虚线标记 27 日。顶部卡片固定展示 27 日数据。黄金采用 GC=F 连续期货，单位为美元/盎司，非固定合约或现货。</div>
  <div class="mr-links">${link(data[0].src,'FRED · 标普 500') }${link(data[1].src,'FRED · 纳斯达克 100')}${link(data[2].src,'Yahoo 财经 · GC=F')}</div>`;
  q('.mr-mini').onclick=()=>{both=!both;draw();q('.mr-mini').focus({preventScroll:true})};
  q('.mr-range').oninput=e=>move(+e.target.value);
  all('.mr-days button').forEach((b,i)=>b.onclick=()=>move(i));
  const plot=q('.mr-plot');
  function pointer(e){
   const bounds=plot.getBoundingClientRect();
   const next=Math.round((e.clientX-bounds.left)/bounds.width*8);
   if(next!==day)move(next);
  }
  plot.onpointerdown=pointer;
  plot.onpointermove=pointer;
  move(day);
 }
 all('[data-market]').forEach((b,i)=>b.onclick=()=>{asset=i;draw()});
 draw();
};
