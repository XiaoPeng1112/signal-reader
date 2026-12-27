function createSignalMap(canvas,onPick){
  const ctx=canvas.getContext("2d"),bg=document.createElement("canvas"),g=bg.getContext("2d");
  const PI=Math.PI,rad=PI/180,clamp=(v,l,h)=>Math.min(h,Math.max(l,v)),wrap=v=>((v+180)%360+360)%360-180;
  const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
  let W=1,H=1,dpr=1,sx,sy,radius,points=[],active=null,view="2d",spin=false,dirty=true,raf=0,last=0;
  let lng=0,lat=12,scale=1,anim=null,hits=[],visible=true,dead=false,hover=null;
  let theme;
  // Resolve CSS once per theme change. Both layers use the same palette, including cached hits.
  function setTheme(){
    const style=getComputedStyle(canvas),light=document.documentElement.dataset.mode==="light";
    const color=(name,dark,paper)=>{
      const value=style.getPropertyValue("--"+name).trim();
      return /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(value)?value:(light?paper:dark)
    };
    const accent=color("accent","#53ff9f","#087558").slice(0,7);
    theme={
      light,accent,
      sea:color("map-sea","#090f13","#edf5f8"),
      land:color("map-land","#274448","#bfd7d7"),
      coast:color("map-coast","#50918a","#729990"),
      grid:color("map-grid","#82b6c126","#63869240"),
      label:color("map-label","#091319dd","#fffffff0"),
      text:color("map-text","#e7f8f6","#1b3339"),
      channels:{
        ai:color("channel-ai","#54ffa2","#007758").slice(0,7),
        gold:color("channel-gold","#ffbc51","#995600").slice(0,7),
        tech:color("channel-tech","#6fafff","#175abe").slice(0,7),
        evening:color("channel-evening","#cd91ff","#7841b4").slice(0,7)
      }
    };
    dirty=true;invalidate()
  }
  const vector=([a,b])=>[Math.sin(rad*a)*Math.cos(rad*b),Math.sin(rad*b),Math.cos(rad*a)*Math.cos(rad*b)];
  const polygons=shorelines.flatMap(c=>c.slice(1).filter(p=>p.length>2));
  const globe=polygons.map(p=>p.map(vector)),grid=[];
  for(let a=-180;a<180;a+=15)grid.push(Array.from({length:61},(_,i)=>vector([a,i*3-90])));
  for(let b=-75;b<=75;b+=15)grid.push(Array.from({length:121},(_,i)=>vector([i*3-180,b])));
  let cs,sn,cp,sp;
  function calibrate(){
    sx=W/364*scale;sy=Math.min(H/151,W/262)*scale;radius=Math.min(H*.444,W*.425)*scale;
    cs=Math.cos(lng*rad);sn=Math.sin(lng*rad);cp=Math.cos(lat*rad);sp=Math.sin(lat*rad);
  }
  function project(v,f=1){
    const [a,b,c]=v,z=sn*a+cs*c;
    return [W/2+radius*f*(cs*a-sn*c),H/2-radius*f*(cp*b-sp*z),sp*b+cp*z];
  }
  const plane=(a,b)=>[W/2+(a-lng)*sx,H/2+(lat-b)*sy,1];
  function sphereLine(arr,closed){
    let drawing=false,hidden=false,start=null,prev=null;
    for(const v of arr){
      const [x,y,z]=project(v);
      if(z<0){hidden=true; continue}
      const ang=Math.atan2(y-H/2,x-W/2);
      if(!drawing){g.moveTo(x,y);start=ang;drawing=true}
      else if(hidden&&!closed)g.moveTo(x,y);
      else{
        if(hidden)g.arc(W/2,H/2,radius,prev,ang,Math.sin(ang-prev)<0);
        g.lineTo(x,y);
      }
      hidden=false;prev=ang;
    }
    if(closed&&drawing){
      if(hidden||project(arr[0])[2]<0)g.arc(W/2,H/2,radius,prev,start,Math.sin(start-prev)<0);
      g.closePath();
    }
  }
  function wash(c,x,y,r,a,b){
    const f=c.createRadialGradient(x,y,0,x,y,r);
    f.addColorStop(0,a);f.addColorStop(1,b);c.fillStyle=f;c.fillRect(x-r,y-r,r*2,r*2)
  }
  function base(){
    dirty=false;calibrate();g.save();
    const {sea,land,coast,grid:gridColor,light,accent}=theme;
    // An opaque undercoat keeps translucent theme colors from accumulating between redraws.
    if(sea.length===9){g.fillStyle=light?"#ffffff":"#070d11";g.fillRect(0,0,W,H)}
    g.fillStyle=sea;g.fillRect(0,0,W,H);
    const world=view==="3d",cx=W/2,cy=H/2;
    if(world){
      wash(g,cx,cy,radius*1.22,accent+(light?"48":"72"),accent+"00");
      for(let i=0;i<W*.37;i++){
        g.fillStyle=light?(i%7?"#53687535":"#53687577"):(i%7?"#c7ffff4a":"#d0f5ff85");
        g.fillRect((i*735.162)%W,(i*i*188.65)%H,1,1);
      }
      g.beginPath();g.arc(cx,cy,radius,0,PI*2);g.clip();
      g.fillStyle=sea;g.fillRect(0,0,W,H);
    }
    wash(g,cx,cy,world?radius:W*.55,accent+(light?"0a":"0e"),accent+"00");
    g.lineWidth=.6;g.strokeStyle=gridColor;g.beginPath();
    if(world)grid.forEach(p=>sphereLine(p,false));
    else{
      for(let a=-180;a<=180;a+=15){let x=plane(a,0)[0];g.moveTo(x,0);g.lineTo(x,H)}
      for(let b=-75;b<=90;b+=15){let y=plane(0,b)[1];g.moveTo(0,y);g.lineTo(W,y)}
    }
    g.stroke();g.beginPath();
    if(world)globe.forEach(p=>sphereLine(p,true));
    else for(const arr of polygons){
      for(let i=0;i<arr.length;i++){
        const [x,y]=plane(...arr[i]);if(i)g.lineTo(x,y);else g.moveTo(x,y);
      }g.closePath()
    }
    g.fillStyle=land;g.fill("evenodd");
    const shade=g.createLinearGradient(0,0,0,H);
    shade.addColorStop(0,light?"#ffffff38":"#060d172e");shade.addColorStop(.5,"#07101800");shade.addColorStop(1,light?"#20344d14":"#060d1747");
    g.fillStyle=shade;g.fill("evenodd");g.lineJoin="round";g.lineWidth=W<480?.55:.78;
    g.strokeStyle=coast;g.stroke();
    if(!world){
      g.save();g.clip("evenodd");g.fillStyle=accent+(light?"35":"27");
      for(let y=1;y<H;y+=4)for(let x=(y%8)+1;x<W;x+=5)g.fillRect(x,y,.85,.85);
      g.restore();
    }else{
      const f=g.createRadialGradient(cx,cy,radius*.56,cx,cy,radius);
      f.addColorStop(0,"#0b1d2400");f.addColorStop(.85,light?"#07171f1c":"#07171f63");f.addColorStop(1,accent+"66");
      g.fillStyle=f;g.fillRect(0,0,W,H);
      wash(g,cx-radius*.62,cy-radius*.65,radius*.91,light?"#ffffff54":accent+"21",accent+"00");
      g.beginPath();g.arc(cx,cy,radius,0,PI*2);g.strokeStyle=accent;g.lineWidth=2.6;g.stroke()
    }
    g.restore();
  }
  const font=()=> '550 '+(W<490?12:13)+'px -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif';
  function layout(){
    hits=[];
    for(const p of points){
      const [x,y,z]=view==="3d"?project(vector([p.lon,p.lat])):plane(p.lon,p.lat);
      if(z<0||x<0||x>W||y<0||y>H)continue;
      const color=theme.channels[p.channel]||(/^#[0-9a-f]{6}$/i.test(p.color)?p.color:theme.accent);
      hits.push({...p,color,x,y,ox:x,oy:y});
    }
    for(let pass=0;pass<12;pass++)for(let i=0;i<hits.length;i++)for(let j=i+1;j<hits.length;j++){
      const a=hits[i],b=hits[j],dx=a.x-b.x,dy=a.y-b.y||.001,d=Math.hypot(dx,dy);
      if(d>=17)continue;
      const k=(17-d)*.51/d;
      a.x+=dx*k;a.y+=dy*k;b.x-=dx*k;b.y-=dy*k;
    }
    for(const p of hits){p.x=clamp(p.x,9,W-9);p.y=clamp(p.y,9,H-9)}
    const boxes=hits.map(p=>[p.x-10,p.y-10,p.x+10,p.y+10]);
    if(W<810)boxes.push([W-130,0,W,39],[0,0,105,30],[0,H-36,210,H]);
    else boxes.push([W-49,0,W,127],[0,0,132,51],[0,H-40,240,H]);
    ctx.font=font();
    for(const p of [...hits].sort((a,b)=>Number(b.id===active)-Number(a.id===active)||(b.count||1)-(a.count||1))){
      const w=Math.ceil(ctx.measureText(p.label).width)+12,h=21;
      let score=1e9;
      for(const r of [12,22,35,50])for(const [i,[xx,yy]] of [[r,-h/2],[-r-w,-h/2],[-w/2,-r-h],[-w/2,r],[r,-r-h],[-r-w,r],[r,r],[-r-w,-r-h]].entries()){
        const x=p.x+xx,y=p.y+yy;
        if(x<4||x+w>W-4||y<4||y+h>H-4)continue;
        const collisions=boxes.filter(([l,t,u,v])=>x+w+2>l&&x<u+2&&y+h+2>t&&y<v+2).length;
        const cost=collisions*1000+r+i*.9;
        if(cost<score){score=cost;p.box=[x,y,w,h]}
      }
      if(p.box&&score<1000){const [x,y,w,h]=p.box;boxes.push([x,y,x+w,y+h])}
      else p.box=null;
    }
  }
  function links(now){
    if(hits.length<2)return;
    const hub=hits.find(p=>p.id===active)||hits.find(p=>p.id==='lon')||hits[0];
    ctx.save();ctx.lineWidth=.92;
    for(const p of hits){
      if(!active&&!['sh','bj','ny','sv','sin','tor','del','lon','par','hz','jp'].includes(p.id))continue;
      let dx=p.x-hub.x,dy=p.y-hub.y,len=Math.hypot(dx,dy);
      if(len<43)continue;
      const bend=Math.min(H*.21,len*.24);
      const midX=(hub.x+p.x)/2+dy/len*bend*Math.sign(dx);
      const midY=Math.max(6,(hub.y+p.y)/2-bend*1.5);
      const gradient=ctx.createLinearGradient(hub.x,hub.y,p.x,p.y);
      gradient.addColorStop(0,hub.color+"8f");gradient.addColorStop(.52,theme.accent+"48");gradient.addColorStop(1,p.color+"9e");
      ctx.strokeStyle=gradient;ctx.beginPath();ctx.moveTo(hub.x,hub.y);ctx.quadraticCurveTo(midX,midY,p.x,p.y);ctx.stroke()
      if(!reduce){
        const t=(now/5600+len/290)%1,k=1-t;
        const x=k*k*hub.x+2*t*k*midX+t*t*p.x,y=k*k*hub.y+2*t*k*midY+t*t*p.y;
        wash(ctx,x,y,7,theme.accent+"73",theme.accent+"00");
        ctx.beginPath();ctx.arc(x,y,1.5,0,PI*2);ctx.fillStyle=theme.light?theme.accent:"#f2ffff";ctx.fill();
      }
    }
    ctx.restore()
  }
  function paint(now){
    if(dirty){base();layout()}
    ctx.drawImage(bg,0,0,W,H);links(now);
    ctx.font=font();ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=1;
    for(const [i,p] of hits.entries()){
      const col=p.color,focused=p.id===active||p.id===hover;
      const u=reduce?.45:(now/2350+i*.253)%1;
      const size=(focused?6:4)+Math.min(1.6,(p.count||1)*.3);
      if(p.box){
        const [x,y,w,h]=p.box;
        ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(clamp(p.x,x,x+w),clamp(p.y,y,y+h));ctx.strokeStyle=col+"9b";ctx.stroke();
      }
      wash(ctx,p.x,p.y,focused?25:17,col+(theme.light?"4a":"75"),col+"00");
      ctx.globalAlpha=(1-u)*.75;ctx.beginPath();ctx.arc(p.x,p.y,size+2+u*13,0,PI*2);ctx.strokeStyle=col;ctx.stroke();ctx.globalAlpha=1;
      ctx.beginPath();ctx.arc(p.x,p.y,size,0,PI*2);ctx.fillStyle=col;ctx.fill();ctx.strokeStyle=theme.light?"#ffffff":"#e8fffda1";ctx.stroke();
      if(focused){ctx.beginPath();ctx.arc(p.x,p.y,size+3,0,PI*2);ctx.strokeStyle=col;ctx.stroke()}
    }
    for(const p of hits)if(p.box){
      const [x,y,w,h]=p.box,focus=p.id===active||p.id===hover;
      ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,4);else ctx.rect(x,y,w,h);
      ctx.fillStyle=focus?theme.label.slice(0,7):theme.label;ctx.fill();ctx.strokeStyle=p.color+(focus?"ce":"54");ctx.stroke();
      ctx.fillStyle=focus&&!theme.light?p.color:theme.text;ctx.fillText(p.label,x+w/2,y+h/2+.65);
    }
  }
  function invalidate(){if(!raf&&visible&&!dead)raf=requestAnimationFrame(tick)}
  function tick(now){
    raf=0;if(dead||!visible||!canvas.isConnected)return;
    if(now-last<28&&!dirty){invalidate();return}
    if(anim){
      const t=1-(1-clamp((now-anim.start)/anim.ms,0,1))**3;
      lng=anim.x+t*anim.dx;lat=anim.y+t*anim.dy;scale=anim.z+t*anim.dz;
      if(t>=1)anim=null;dirty=true;
    }else if(spin&&view==="3d"&&!drag&&!hover){
      lng=wrap(lng+Math.min(65,now-last)*.005);dirty=true;
    }
    last=now;paint(now);
    if(anim||!reduce||(view==="3d"&&spin))invalidate()
  }
  function move(x,y,z,ms=440){
    anim={x:lng,y:lat,z:scale,dx:view==="3d"?wrap(x-lng):x-lng,dy:y-lat,dz:z-scale,ms:reduce?1:ms,start:performance.now()};
    dirty=true;invalidate()
  }
  function constrain(x,y,z){
    if(view==="3d")return [wrap(x),clamp(y,-85,85)];
    const mx=180*(1-1/z),my=76*(1-1/z);
    return [clamp(x,-mx,mx),clamp(y,12-my,12+my)]
  }
  function zoom(k,x=W/2,y=H/2){
    let z=clamp((anim?.z+anim?.dz||scale)*k,1,12),nx=lng,ny=lat;
    if(view==="2d"){nx+=(x-W/2)/sx*(1-scale/z);ny-=(y-H/2)/sy*(1-scale/z)}
    move(...constrain(nx,ny,z),z,170);
  }
  function mode(m){view=m==="3d"?"3d":"2d";home()}
  function home(){anim=null;lng=view==="3d"?53:0;lat=view==="3d"?24:12;scale=1;dirty=true;invalidate()}
  function focus(x,y){let z=view==="2d"?Math.max(scale,3.2):Math.max(scale,1.23);move(...constrain(+x,+y,z),z,670)}
  function update(list,id){points=list;active=id;dirty=true;invalidate()}
  function rotate(value){spin=!!value;invalidate()}
  function resize(){
    W=Math.max(1,canvas.clientWidth);H=Math.max(1,canvas.clientHeight);dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=bg.width=Math.round(W*dpr);canvas.height=bg.height=Math.round(H*dpr);
    for(const c of [g,ctx])c.setTransform(dpr,0,0,dpr,0,0);
    dirty=true;invalidate();
  }
  let drag=null,pinch=null;const events=new AbortController(),touches=new Map();
  const listen=(key,fn)=>canvas.addEventListener(key,fn,{signal:events.signal,passive:false});
  const pos=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
  function pick(x,y){
    const label=hits.find(p=>p.box&&x>=p.box[0]&&x<=p.box[0]+p.box[2]&&y>=p.box[1]&&y<=p.box[1]+p.box[3]);
    if(label)return label;
    let best=null,d=17;for(const p of hits){const dist=Math.hypot(x-p.x,y-p.y);if(dist<d){best=p;d=dist}}return best;
  }
  canvas.style.touchAction="none";canvas.style.cursor="grab";
  listen("wheel",e=>{e.preventDefault();zoom(Math.exp(clamp(-e.deltaY*.002,-.45,.45)),...pos(e))});
  listen("pointerdown",e=>{
    if(e.button!==0||touches.size>=2)return;
    const [x,y]=pos(e);touches.set(e.pointerId,[x,y]);canvas.setPointerCapture(e.pointerId);
    if(drag){
      const [[u,v]]=touches.values();
      pinch={dist:Math.max(1,Math.hypot(u-x,v-y)),x:(x+u)/2,y:(y+v)/2,scale,lng,lat,sx,sy};
      drag.pan=true;anim=null;return;
    }
    drag={x,y,lng,lat,id:e.pointerId};
    canvas.style.cursor="grabbing";
  });
  listen("pointermove",e=>{
    const [x,y]=pos(e);
    if(touches.has(e.pointerId))touches.set(e.pointerId,[x,y]);
    if(pinch){
      const [[u,v],[a,b]]=touches.values();
      scale=clamp(pinch.scale*Math.hypot(u-a,v-b)/pinch.dist,1,12);
      if(view==="2d"){
        const mx=(pinch.x-W/2-(u+a-W)*.5*pinch.scale/scale)/pinch.sx;
        const my=(pinch.y-H/2-(v+b-H)*.5*pinch.scale/scale)/pinch.sy;
        [lng,lat]=constrain(pinch.lng+mx,pinch.lat-my,scale);
      }
      dirty=true;invalidate();return;
    }
    if(!drag){hover=pick(x,y)?.id||null;canvas.style.cursor=hover?"pointer":"grab";invalidate();return}
    if(e.pointerId!==drag.id)return;
    const dx=x-drag.x,dy=y-drag.y;
    if(!drag.pan&&Math.hypot(dx,dy)<4)return;
    drag.pan=true;anim=null;
    [lng,lat]=constrain(drag.lng-dx/(view==="3d"?radius*rad:sx),drag.lat+dy/(view==="3d"?radius*rad:sy),scale);
    dirty=true;invalidate()
  });
  function release(e){
    if(!touches.delete(e.pointerId))return;
    if(pinch){
      pinch=null;
      const [[id,[x,y]]]=touches.entries();
      drag={x,y,lng,lat,id,pan:true};return;
    }
    if(!drag||e.pointerId!==drag.id)return;
    const p=drag.pan||e.type!=="pointerup"?null:pick(...pos(e));drag=null;hover=null;canvas.style.cursor=p?"pointer":"grab";
    if(p)onPick(p.id);invalidate()
  }
  for(const name of ["pointerup","pointercancel","lostpointercapture"])listen(name,release);
  listen("pointerleave",()=>{hover=null;invalidate()});
  const ro=new ResizeObserver(resize);ro.observe(canvas);
  const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){dirty=true;invalidate()}});io.observe(canvas);
  function destroy(){dead=true;cancelAnimationFrame(raf);events.abort();ro.disconnect();io.disconnect()}
  window.addEventListener("signal-theme",setTheme,{signal:events.signal});
  setTheme();resize();return {update,zoom,home,mode,rotate,focus,resize,destroy,setTheme}
}
