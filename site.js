const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
document.documentElement.classList.add('js');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
const seen=(el,fn,th=.35)=>{const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){o.disconnect();fn()}},{threshold:th});o.observe(el)};

/* ---- three circles ---- */
const venn=$('#venn');
requestAnimationFrame(()=>setTimeout(()=>{venn.classList.add('in');setTimeout(()=>venn.classList.add('set'),1300)},120));
if(mouse&&!calm)venn.addEventListener('pointermove',e=>{const r=venn.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  [['t',-22],['f',22],['a',-14]].forEach(([k,m])=>{const c=$('.c.'+k,venn);c.style.setProperty('--px',x*m);c.style.setProperty('--py',y*Math.abs(m))})});
function pick(f){
  const apply=()=>$$('.pg').forEach(g=>{$$('li',g).forEach(l=>l.hidden=!!f&&!l.dataset.f.includes(f));g.hidden=!$('li:not([hidden])',g)});
  venn.dataset.s=$('#grid').dataset.s=f;$$('.kw').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kw===f));setTimeout(()=>lite(''));$$('.node').forEach(n=>n.classList.toggle('off',!!f&&!n.dataset.f.includes(f)));
  $$('[data-pick]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pick===f));
  document.startViewTransition&&!calm?document.startViewTransition(apply):apply();
}
$$('.lab').forEach(b=>b.onclick=()=>pick(b.getAttribute('aria-pressed')==='true'?'':b.dataset.pick));
$$('.pick button').forEach(b=>b.onclick=()=>pick(b.dataset.pick));
const ask=new URLSearchParams(location.search).get('for');if({tech:1,finance:1,data:1}[ask])pick(ask==='data'?'a':ask[0]);

/* ---- windows: back button closes the top one, and the page never moves ---- */
const open=[];let skip=0;
const show=d=>{d.showModal();open.push(d);try{history.pushState({d:open.length},'');d.h=1}catch{d.h=0}};
const hide=(d,back=true)=>{open.pop();d.close();if(back&&d.h){skip++;history.back()}};
addEventListener('popstate',()=>{if(skip){skip--;return}const d=open.at(-1);d&&hide(d,false)});
$$('dialog').forEach(d=>{$('[data-close]',d).onclick=()=>hide(d);d.addEventListener('cancel',e=>{e.preventDefault();hide(d)});d.addEventListener('click',e=>{if(e.target===d)hide(d)})});

/* ---- project window ---- */
const sheet=$('#sheet'),sb=$('#sb'),store=$('#store');let ids=[],at=0;
const put=()=>{const p=sb.firstElementChild;if(p){$$('video',p).forEach(v=>v.pause());store.append(p)}};
const load=()=>{put();const p=$('#p-'+ids[at]);$('#st').textContent=p.dataset.t;sb.append(p);sb.scrollTop=0;$('.rail:not([hidden])',p).dispatchEvent(new Event('scroll'))};
const project=id=>{ids=$$('#grid li:not([hidden]) .tile').map(t=>t.dataset.open);if(!ids.includes(id))ids=[id];at=ids.indexOf(id);$('#sp').hidden=$('#sn').hidden=ids.length<2;load();show(sheet);$('.rail:not([hidden])',sb).dispatchEvent(new Event('scroll'))};
document.addEventListener('click',e=>{const b=e.target.closest('[data-open]');b&&project(b.dataset.open)});
/* a link such as ?project=elf opens that project straight away */
{const id=new URLSearchParams(location.search).get('project');if(id&&$$('#grid .tile').some(t=>t.dataset.open===id))addEventListener('load',()=>project(id))}
$('#sp').onclick=()=>{at=(at-1+ids.length)%ids.length;load()};$('#sn').onclick=()=>{at=(at+1)%ids.length;load()};
sheet.addEventListener('close',put);
$$('.media').forEach(m=>{
  const rails=$$('.rail',m),tabs=$$('.tabs button',m),step=$('.step',m),[pv,nx]=$$('button',step),n=$('span',step);
  const cur=()=>rails.find(r=>!r.hidden),i=r=>Math.round(r.scrollLeft/(r.clientWidth||1));
  const upd=()=>{const r=cur(),c=r.children.length;step.hidden=c<2;n.textContent=`${i(r)+1} / ${c}`;pv.disabled=!i(r);nx.disabled=i(r)>=c-1};
  const go=d=>{const r=cur();r.scrollTo({left:(i(r)+d)*r.clientWidth})};pv.onclick=()=>go(-1);nx.onclick=()=>go(1);
  rails.forEach(r=>{r.addEventListener('scroll',upd,{passive:true});r.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d&&e.target===r){e.preventDefault();go(d)}})});
  tabs.forEach((t,k)=>t.onclick=()=>{$$('video',m).forEach(v=>v.pause());rails.forEach((r,j)=>r.hidden=j!==k);tabs.forEach(x=>x.setAttribute('aria-pressed',x===t));upd()});
});
$$('.vid').forEach(d=>{const v=$('video',d),b=document.createElement('button');b.type='button';b.className='start';b.setAttribute('aria-label','Play '+v.getAttribute('aria-label'));b.innerHTML='<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg></span>';v.controls=false;d.append(b);b.onclick=()=>{b.remove();v.controls=true;v.play().catch(()=>{})}});
/* hover a tile to preview its video */
if(mouse&&!calm)$$('.tile[data-v]').forEach(t=>{let v,w;t.onpointerenter=()=>{w=setTimeout(()=>{v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.src=`video/${t.dataset.v}.mp4`;v.style.opacity=0;v.onplaying=()=>v.style.opacity=1;$('.cv',t).append(v);v.play().catch(()=>{})},250)};t.onpointerleave=()=>{clearTimeout(w);v&&v.remove();v=null}});

/* ---- larger view ---- */
const lb=$('#lb'),li=$('#li');let set=[],k=0;
const draw=()=>{lb.classList.remove('big');li.src=set[k].src;$('#cap').textContent=li.alt=set[k].alt;$('#lp').disabled=!k;$('#ln').disabled=k===set.length-1};
$$('.pic').forEach(b=>b.onclick=()=>{set=$$('.pic img',b.parentElement);k=set.indexOf($('img',b));draw();show(lb)});
$('#lp').onclick=()=>{k--;draw()};$('#ln').onclick=()=>{k++;draw()};
li.onclick=()=>{lb.classList.toggle('big');const s=li.parentElement;s.scrollTop=0;s.scrollLeft=li.naturalHeight>li.naturalWidth?s.scrollWidth*.1:0};
lb.addEventListener('close',()=>{const r=set[k]&&set[k].closest('.rail');r&&r.scrollTo({left:k*r.clientWidth,behavior:'instant'})});
lb.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d&&set[k+d]){k+=d;draw()}});

/* ---- game 1: hedging. Cost change = price change x share not locked in x 35% ---- */
const s1=$('#s1'),s2=$('#s2'),X=p=>20+(p+50)/200*290,Y=c=>126-c*2.05,cost=(p,q=0)=>p*(1-q/100)*.35,pct=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(1)+'%';
function hedge(){const p=+s1.value,q=+s2.value,a=cost(p),b=cost(p,q),L=(c0,c1)=>`M${X(-50)} ${Y(c0)}L${X(150)} ${Y(c1)}`;
  $('#l0').setAttribute('d',L(cost(-50),cost(150)));$('#l1').setAttribute('d',L(cost(-50,q),cost(150,q)));$('#gap').setAttribute('d',`M${X(0)} ${Y(0)}L${X(p)} ${Y(a)}V${Y(b)}z`);
  $('#d0').setAttribute('cx',X(p));$('#d0').setAttribute('cy',Y(a));const sl=Math.atan2(Y(cost(150,q))-Y(cost(-50,q)),290)*57.3;$('#pl').setAttribute('transform',`translate(${X(p)} ${Y(b)}) rotate(${sl})`);
  $('#r0').textContent=pct(a);$('#r1').textContent=pct(b);$('#v1').textContent=(p>0?'+':p<0?'−':'')+Math.abs(p)+'%';$('#v2').textContent=q+'%'}
s1.oninput=s2.oninput=()=>{auto=0;hedge()};let auto=1;hedge();
const gx=$('#gx'),drag=e=>{auto=0;const r=gx.getBoundingClientRect();s1.value=Math.max(-50,Math.min(150,((e.clientX-r.left)/r.width*320-20)/290*200-50));hedge()};
gx.onpointerdown=e=>{gx.setPointerCapture(e.pointerId);drag(e)};gx.onpointermove=e=>{e.buttons&&drag(e)};
seen(gx,()=>{if(calm){s1.value=85;return hedge()}const t0=performance.now();(function f(t){if(!auto)return;const u=Math.min(1,(t-t0)/1500);s1.value=85*(1-(1-u)**3);hedge();u<1&&requestAnimationFrame(f)})(t0)});

/* ---- game 2: match by hand, then let the tool do it ---- */
const NM=[['Amani','2099 0014'],['Bo','2099 0041'],['Carla','2099 0104'],['Dev','2099 0140']],ma=$('#ma'),mb=$('#mb'),wires=$('#wires'),sc=$('#sc'),run=$('#run');
let sel=null,t0=0,left=4,mine=0,busy=0;
const wire=(a,b)=>{const w=wires.getBoundingClientRect(),p=a.getBoundingClientRect(),q=b.getBoundingClientRect(),x1=p.right-w.left,y1=p.top+p.height/2-w.top,x2=q.left-w.left,y2=q.top+q.height/2-w.top,m=(x1+x2)/2,l=document.createElementNS('http://www.w3.org/2000/svg','path');l.setAttribute('pathLength',1);l.setAttribute('d',`M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`);wires.append(l);[a,b].forEach(x=>{x.classList.add('ok');x.disabled=true})};
function deal(){wires.replaceChildren();sel=null;left=4;t0=0;const mk=(p,i,txt)=>{const b=document.createElement('button');b.type='button';b.dataset.i=i;b.append(...txt);p.append(b);return b};
  ma.replaceChildren();mb.replaceChildren();const o=[2,0,3,1].sort(()=>Math.random()-.5);
  o.forEach(i=>{const b=mk(ma,i,[NM[i][1].replace(' ',['','-',' '][i%3])]);b.onclick=()=>{if(busy)return;t0=t0||performance.now();$$('.sel',ma).forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=b}});
  NM.forEach(([n,id],i)=>{const s=document.createElement('small');s.textContent=id;const b=mk(mb,i,[n,s]);b.onclick=()=>{if(!sel||busy)return;if(sel.dataset.i!==b.dataset.i){b.classList.remove('no');void b.offsetWidth;b.classList.add('no');return}sel.classList.remove('sel');wire(sel,b);sel=null;if(!--left){mine=(performance.now()-t0)/1000;sc.textContent=`Manual: ${mine.toFixed(1)} seconds. Now run the automation`}}})}
run.onclick=()=>{if(busy)return;busy=1;deal();const st=performance.now();$$('button',ma).forEach((a,i)=>setTimeout(()=>{wire(a,$(`[data-i="${a.dataset.i}"]`,mb));if(i===3)setTimeout(()=>{const s=((performance.now()-st)/1000).toFixed(1);sc.textContent=mine?`Manual: ${mine.toFixed(1)} s. Automated: ${s} s`:`Automated: four records matched in ${s} seconds`;busy=0;setTimeout(()=>{if(!busy){deal()}},2600)},280)},i*90))};
deal();addEventListener('resize',()=>wires.children.length&&!busy&&deal());

/* ---- game 3: guess, then see ---- */
const dots=$('#dots'),s3=$('#s3'),g3=$('#g3s'),rev=$('#rev');dots.innerHTML=Array.from({length:100},(_,i)=>`<i style="--n:${i}"></i>`).join('');let done=0;
const guess=()=>{done=0;const n=+s3.value;[...dots.children].forEach((d,i)=>d.className=i<n?'on':'');g3.textContent=`Your estimate: ${n}`;rev.textContent='Show the answer'};s3.oninput=guess;guess();
rev.onclick=()=>{if(done){s3.value=50;return guess()}done=1;const n=+s3.value;[...dots.children].forEach((d,i)=>d.className=i<13?'yes':i<n?'on':'');g3.textContent=n===13?'13, exactly right. The rest are not powders or sprays':'13. The rest are not powders or sprays';rev.textContent='Try again'};

/* ---- experience: details open under the role, on every screen size. The clicked role stays where it is ---- */
$$('.tl').forEach((list,n)=>{const rows=$$('.row',list),pane=rows.map(r=>$('#'+r.getAttribute('aria-controls')));let opened=-1;
  const role=(i,tap)=>{const r=rows[tap??i],y=r.getBoundingClientRect().top;opened=i;rows.forEach((x,k)=>{x.setAttribute('aria-expanded',k===i);pane[k].hidden=k!==i});if(tap!==undefined)scrollBy({top:r.getBoundingClientRect().top-y,behavior:'instant'})};
  rows.forEach((r,i)=>r.onclick=()=>role(opened===i?-1:i,i));if(!n)role(0)});

/* ---- tools: small physics pit ---- */
const pit=$('#pit'),uses=$('#uses');let W=0,H=0,live=0,held=null;
const B=$$('.bub').map((el,i)=>({el,i,n:+el.dataset.n,x:0,y:0,vx:0,vy:0,r:30}));
function size(){W=pit.clientWidth;H=pit.clientHeight;const u=Math.sqrt(W*H/B.length)*.29;B.forEach(b=>{b.r=u*(.82+b.n*.13);b.el.style.width=b.el.style.height=b.r*2+'px'})}
size();B.forEach(b=>{b.x=b.r+((b.i*137)%100)/100*(W-2*b.r);b.y=calm?H*.5+((b.i*53)%100)/100*H*.4:-60-b.i*34});
function tick(){let e=0;for(const b of B){if(b!==held){b.vy+=.42;b.vx*=.985;b.vy*=.985;b.x+=b.vx;b.y+=b.vy}}
  for(let q=0;q<4;q++){for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,o=a.r+b.r+3-d;if(o>0){const nx=dx/d,ny=dy/d,ia=a===held?0:1,ib=b===held?0:1,t=ia+ib||1;a.x-=nx*o*ia/t;a.y-=ny*o*ia/t;b.x+=nx*o*ib/t;b.y+=ny*o*ib/t;const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(v<0){const f=v*.62;if(ia){a.vx+=f*nx;a.vy+=f*ny}if(ib){b.vx-=f*nx;b.vy-=f*ny}}}}
    for(const b of B){if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)*.4}if(b.x>W-b.r){b.x=W-b.r;b.vx=-Math.abs(b.vx)*.4}if(b.y>H-b.r){b.y=H-b.r;b.vy=-Math.abs(b.vy)*.25;b.vx*=.94}}}
  for(const b of B){e+=Math.abs(b.vx)+Math.abs(b.vy);b.el.style.transform=`translate(${b.x-b.r}px,${b.y-b.r}px)`}
  still=e<B.length*.75?still+1:0;live=still<50||held?requestAnimationFrame(tick):0}
let still=0;const wake=()=>{still=0;if(!live)live=requestAnimationFrame(tick)};
if(calm){for(let i=0;i<500;i++){cancelAnimationFrame(live);tick()}cancelAnimationFrame(live);live=0}else{B.forEach(b=>b.el.style.transform='translate(-300px,0)');seen(pit,wake,.2)}
addEventListener('resize',()=>{if(pit.clientWidth!==W){size();wake()}});
B.forEach(b=>{let sx,sy,mv;b.el.onpointerdown=e=>{sx=e.clientX;sy=e.clientY;mv=0;b.ox=b.x-e.clientX;b.oy=b.y-e.clientY;held=b;b.el.setPointerCapture(e.pointerId);wake()};
  b.el.onpointermove=e=>{if(held!==b)return;const nx=e.clientX+b.ox,ny=e.clientY+b.oy;b.vx=(nx-b.x)*.6;b.vy=(ny-b.y)*.6;b.x=Math.max(b.r,Math.min(W-b.r,nx));b.y=Math.min(H-b.r,ny);if(Math.hypot(e.clientX-sx,e.clientY-sy)>7)mv=1};
  b.el.onpointerup=b.el.onpointercancel=()=>{if(held===b)held=null;wake()};
  b.el.onclick=()=>{if(mv){mv=0;return}B.forEach(x=>x.el.classList.toggle('sel',x===b));if(!calm){b.vy=-9;wake()}
    const t=document.createElement('div');t.className='w';const nm=document.createElement('b'),wd=document.createElement('p');nm.textContent=b.el.dataset.name;wd.textContent=b.el.dataset.o;t.append(nm,wd);const out=[t];
    b.el.dataset.p.split(' ').filter(Boolean).forEach(id=>{const m=document.createElement('button');m.type='button';m.className='mini';m.dataset.open=id;const s=$(`.tile[data-open="${id}"]`);m.setAttribute('aria-label',$('.tt b',s).textContent);m.append($('.cv',s).firstElementChild.cloneNode(true));out.push(m)});
    uses.replaceChildren(...out)}});

/* ---- menu ---- */
const nav=$$('[data-to]'),secs=['experience','projects','leadership','competitions','education','tools','contact'].map(i=>$('#'+i));
let was='';
const mark=()=>{const y=innerHeight*.4,end=innerHeight+scrollY>=document.body.scrollHeight-4,c=end?secs.at(-1):secs.filter(s=>s.getBoundingClientRect().top<y).at(-1),id=c?c.id:'';if(id===was)return;was=id;nav.forEach(b=>{const on=b.dataset.to===id;b.classList.toggle('on',on);if(on){const p=b.parentElement;p.scrollTo({left:b.offsetLeft-(p.clientWidth-b.offsetWidth)/2,behavior:calm?'auto':'smooth'})}})};
nav.forEach(b=>b.onclick=()=>{if(b.dataset.to==='projects')pick('');const s=$('#'+b.dataset.to);setTimeout(()=>s.scrollIntoView({behavior:calm?'auto':'smooth'}),60)});
addEventListener('scroll',mark,{passive:true});

/* ---- background: three layers that keep running. Tech = code, finance = price chart, data = points with a fitted trend ---- */
const cv=$('#field'),cx=cv.getContext('2d'),hush=$('#hush');let VW,VH,T0=40,tick0=0,going=!calm,ptr={x:-999,y:-999},off=0,focus='';
const C={t:'#8fb8ff',f:'#e0cba8',a:'#c4aa86'},em={t:1,f:1,a:1};
const rnd=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)};
const CODE=["model.fit(X_train, y_train)","SELECT skill, COUNT(*) FROM jobs GROUP BY skill","df = df.drop_duplicates()","scores = cross_val_score(model, X, y, groups=recipe)","const [projects, setProjects] = useState([])","loss.backward()","labels = KMeans(n_clusters=4).fit_predict(X)","df.groupby('department')['pay'].median()","@app.get('/ideas')","await supabase.from('applications').insert(row)","cost = fuel * (1 - hedged)","y_pred = model.predict(X_test)","Range(\"B2\").Value = MatchStudent(scan)","optimizer.step()"];
const ROWS=[[.13,26,0],[.24,-18,5],[.35,32,9],[.47,-22,2],[.58,28,7]];let WD=[];
const price=i=>.5+.2*Math.sin(i*.13)+.12*Math.sin(i*.37+1)+.07*Math.sin(i*.9+2)+.05*(rnd(i,1)-.5),trend=x=>.5+.13*Math.sin(x*.0021)+.05*Math.sin(x*.0053+1);
const fit=()=>{const q=Math.min(devicePixelRatio||1,1.5);VW=innerWidth;VH=innerHeight;cv.width=VW*q;cv.height=VH*q;cx.setTransform(q,0,0,q,0,0);cx.font='500 16px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';WD=CODE.map(c=>cx.measureText(c).width+70);paint()};
function paint(){cx.clearRect(0,0,VW,VH);const t=T0;cx.lineJoin='round';
  /* tech */ cx.font='500 16px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';cx.fillStyle=C.t;const sum=WD.reduce((a,b)=>a+b,0);
  ROWS.forEach(([y,v,s])=>{cx.globalAlpha=Math.min(.8,.27*em.t);let x=-(((t*v)%sum)+sum)%sum;for(let k=s;x<VW;k++){const n=k%CODE.length;if(x+WD[n]>0)cx.fillText(CODE[n],x,y*VH);x+=WD[n]}});
  /* data */ const sx=t*14;cx.fillStyle=cx.strokeStyle=C.a;cx.globalAlpha=Math.min(.9,.4*em.a);cx.lineWidth=2.5;cx.beginPath();for(let x=0;x<=VW+12;x+=12)cx[x?'lineTo':'moveTo'](x,VH*trend(x+sx));cx.stroke();
  const near=[];for(let i=Math.floor(sx/17);i*17-sx<VW+10;i++){const x=i*17-sx+rnd(i,2)*12,y=VH*(trend(x+sx)+(rnd(i,3)+rnd(i,4)-1)*.13),d=Math.hypot(x-ptr.x,y-ptr.y);cx.beginPath();cx.arc(x,y,2.4+rnd(i,5)*2.2+(d<130?2:0),0,7);cx.fill();if(d<130)near.push([x,y])}
  cx.lineWidth=1.2;cx.globalAlpha=.7;near.forEach(([x,y])=>{cx.beginPath();cx.moveTo(ptr.x,ptr.y);cx.lineTo(x,y);cx.stroke()});
  /* finance */ const st=22,fx=t*20,top=VH*.62,ht=VH*.36,Y=p=>top+ht*(1-p);cx.strokeStyle=cx.fillStyle=C.f;
  for(let i=Math.floor(fx/st)-1;i*st-fx<VW+st;i++){const x=i*st-fx,o=price(i),c=price(i+1),hi=Math.max(o,c)+.03+rnd(i,6)*.05,lo=Math.min(o,c)-.03-rnd(i,7)*.05,on=Math.abs(x+7-ptr.x)<st/2&&ptr.y>top-40;cx.globalAlpha=Math.min(1,(on?.95:.32)*em.f);cx.lineWidth=1.5;cx.beginPath();cx.moveTo(x+7,Y(hi));cx.lineTo(x+7,Y(lo));cx.stroke();const h=Math.max(3,Math.abs(Y(o)-Y(c)));c>o?cx.fillRect(x,Y(c),14,h):cx.strokeRect(x+.7,Y(o),12.6,h);
    if(on){cx.globalAlpha=.55;cx.setLineDash([4,6]);cx.beginPath();cx.moveTo(0,Y(c));cx.lineTo(VW,Y(c));cx.moveTo(x+7,top-30);cx.lineTo(x+7,VH);cx.stroke();cx.setLineDash([])}}
  /* keep words on the page easy to read */ cx.globalAlpha=1;cx.globalCompositeOperation='destination-out';cx.shadowColor='#000';cx.shadowBlur=26*(cv.width/VW);cx.fillStyle='rgba(0,0,0,.86)';
  quiet.forEach(el=>{const r=el.getBoundingClientRect();if(r.bottom>0&&r.top<VH&&r.width){cx.beginPath();cx.roundRect?cx.roundRect(r.left-8,r.top-4,r.width+16,r.height+8,14):cx.rect(r.left,r.top,r.width,r.height);cx.fill()}});cx.shadowBlur=0;cx.globalCompositeOperation='source-over'}
const quiet=$$('.say,.tip,.where p,h2:not(dialog h2):not(.foot h2),.hint,.cw,.pg h3,.tl .row,#uses');
const want=()=>{const y=innerHeight*.5,s=focus||(['tools','education','competitions','leadership','projects','experience'].map(i=>[i,$('#'+i).getBoundingClientRect()]).find(([,r])=>r.top<y&&r.bottom>y)||[''])[0];return{t:'t',f:'f',a:'a',tools:'t',experience:'f',projects:'a',education:'a',competitions:'t'}[s]||''};
/* full strength on the first screen, softer behind the reading sections */
const fade=()=>cv.style.opacity=1-.4*Math.min(1,scrollY/(innerHeight*.75));fade();addEventListener('scroll',fade,{passive:true});
let w='';const settle=()=>{w=want()};
function loop(now){if(!going||document.hidden){off=0;return}off=requestAnimationFrame(loop);const dt=now-tick0;if(dt<30)return;tick0=now;T0+=Math.min(dt,80)/1000;for(const k in em)em[k]+=((w?(k===w?2:.55):1)-em[k])*.07;paint()}
const go=()=>{if(going&&!off)off=requestAnimationFrame(loop)};
fit();settle();go();addEventListener('scroll',()=>{settle();going||paint()},{passive:true});addEventListener('resize',fit);document.addEventListener('visibilitychange',go);
addEventListener('pointermove',e=>{if(mouse)ptr={x:e.clientX,y:e.clientY}},{passive:true});document.documentElement.addEventListener('pointerleave',()=>ptr={x:-999,y:-999});
if(!mouse){let h;addEventListener('pointerdown',e=>{ptr={x:e.clientX,y:e.clientY};clearTimeout(h);h=setTimeout(()=>ptr={x:-999,y:-999},1800)},{passive:true})}
const lite=f=>{focus=f||venn.dataset.s||'';if(focus==='p')focus='';settle()};
$$('.lab').forEach(b=>{b.onpointerenter=()=>lite(b.dataset.pick);b.onpointerleave=()=>lite('')});
$$('.kw').forEach(b=>{b.onclick=()=>{pick(venn.dataset.s===b.dataset.kw?'':b.dataset.kw)};b.onpointerenter=()=>{lite(b.dataset.kw)};b.onpointerleave=()=>lite('')});
const setRun=v=>{going=v;$('#belt').classList.toggle('still',!v);hush.setAttribute('aria-pressed',!v);hush.setAttribute('aria-label',v?'Pause background':'Play background');$('path',hush).setAttribute('d',v?'M8 5v14M16 5v14':'M8 5l11 7-11 7z');go()};hush.onclick=()=>setRun(!going);setRun(going);

/* ---- logo banner: a second copy makes the loop seamless ---- */
{const belt=$('#belt'),one=$('ul',belt),two=one.cloneNode(true);two.setAttribute('aria-hidden','true');$$('a',two).forEach(a=>a.tabIndex=-1);if(!calm){belt.append(two);belt.classList.add('run')}}
