(()=>{
 const key=storageScope+'-style-v2',os=matchMedia('(prefers-color-scheme:light)'),html=document.documentElement;
 const modes=[['dark','深色'],['light','浅色'],['auto','跟随系统']];
 const accents=[['green','松石绿','#46e5a3'],['blue','冰川蓝','#60bbff'],['violet','星云紫','#b296ff'],['amber','琥珀橙','#ffbc56'],['rose','蔷薇粉','#ff89aa']];
 const dialog=$('appearancePanel');
 let mode='dark',accent='green';
 try{
  const s=JSON.parse(localStorage.getItem(key));
  if(modes.some(([v])=>v===s?.mode))mode=s.mode;
  if(accents.some(([v])=>v===s?.accent))accent=s.accent
 }catch{}
 dialog.innerHTML=`<div class="ap-top"><h2 id="styleTitle">外观与布局</h2><button aria-label="关闭外观设置" id="styleClose">${icon('x')}</button></div>
  <h3>显示模式</h3><div class="ap-modes">${modes.map(([value,label])=>`<button data-mode-choice="${value}"><span class="ap-tile"><i></i><i></i><i></i></span>${label}</button>`).join('')}</div>
  <h3>主题色</h3><div class="ap-swatches">${accents.map(([value,label,color])=>`<button data-accent-choice="${value}" style="--sample:${color}"><i>${icon('check')}</i>${label}</button>`).join('')}</div>
  <footer><button id="defaultTheme">${icon('rotate-ccw')}默认外观</button><button id="initialLayout">${icon('layout-dashboard')}恢复面板布局</button></footer>`;
 function apply(persist){
  html.dataset.mode=mode==='auto'?(os.matches?'light':'dark'):mode;
  html.dataset.accent=accent;
  for(const b of dialog.querySelectorAll('[data-mode-choice]'))b.setAttribute('aria-pressed',mode===b.dataset.modeChoice);
  for(const b of dialog.querySelectorAll('[data-accent-choice]'))b.setAttribute('aria-pressed',accent===b.dataset.accentChoice);
  if(persist)try{localStorage.setItem(key,JSON.stringify({mode,accent}))}catch{announce('浏览器暂时无法保存外观设置')}
  document.querySelector('meta[name=theme-color]').content=getComputedStyle(html).getPropertyValue('--canvas').trim();
  window.dispatchEvent(new Event('signal-theme'))
 }
 dialog.onclick=e=>{
  const b=e.target.closest('button');
  if(!b){const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))dialog.close();return}
  if(b.id==='styleClose'){dialog.close();return}
  if(b.id==='initialLayout'){resetLayout();dialog.close();announce('已恢复总览面板布局');return}
  if(b.id==='defaultTheme'){mode='dark';accent='green'}
  if(b.dataset.modeChoice)mode=b.dataset.modeChoice;
  if(b.dataset.accentChoice)accent=b.dataset.accentChoice;
  apply(true)
 };
 $('appearance').onclick=()=>dialog.showModal();
 os.addEventListener('change',()=>{if(mode==='auto')apply(false)});
 apply(false)
})();
