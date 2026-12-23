const N=d3.range(1,26), picked=new Set();
const $=s=>document.querySelector(s);
let cat='Kino', per='all', from=null, to=null, grp='acum';
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function bucket(r,g){const d=new Date(r.t), y=d.getUTCFullYear(), m=d.getUTCMonth(); return g==='m'?`${MES[m]} ${y}`:g==='t'?`T${Math.floor(m/3)+1} ${y}`:g==='s'?`S${m<6?1:2} ${y}`:String(y);}
function rows(){const g=dash.data('kino'); if(g.status!=='ok') return null;
  return g.data.map(r=>{const [d,m,y]=r.Fecha.split('-'); return {s:+r.Sorteo,t:Date.UTC(+y,m-1,+d),y,f:r.Fecha,c:r.Categoria,w:+r.Ganadores,n:d3.range(1,15).map(i=>+r['N'+i])};}).sort((a,b)=>a.s-b.s);}
function inPer(all){if(per==='custom') return all.filter(r=>(from==null||r.t>=from)&&(to==null||r.t<=to)); if(per==='all') return all; const min=d3.max(all,r=>r.t)-per*864e5; return all.filter(r=>r.t>min);}
function sel(){const a=rows(); if(!a) return null; const x=inPer(a).filter(r=>r.c===cat); return x.length?x:null;}
function count(x){const c=new Array(26).fill(0); x.forEach(r=>r.n.forEach(n=>c[n]++)); return c;}
const ranked=c=>N.slice().sort((a,b)=>c[b]-c[a]||a-b);
const el=(p,t,txt,cls)=>{const e=document.createElement(t); if(txt!=null) e.textContent=txt; if(cls) e.className=cls; p.appendChild(e); return e;};
const balls=(p,a)=>a.forEach(n=>el(p,'span',n,'kn-ball'));
const wait=e=>{e.textContent=dash.data('kino').status==='error'?'No se pudieron cargar los datos.':dash.data('kino').status==='loading'?'—':'Sin sorteos para este tipo en el período elegido.';};
const draw=(name,fn)=>dash.draw(name,e=>{const x=sel(); if(!x){wait(e);return;} e.replaceChildren(); fn(e,x);});
function tipFor(e){const t=el(e,'div',null,'kn-tip'); t.hidden=true; return {on(ev,txt){const b=e.getBoundingClientRect(); t.textContent=txt; t.hidden=false; t.style.left=Math.max(0,Math.min(ev.clientX-b.left+10,b.width-t.offsetWidth))+'px'; t.style.top=(ev.clientY-b.top-30)+'px';},off(){t.hidden=true;}};}
function bars(e,keys,val,exp,label,h=220){
  e.style.position='relative'; const W=Math.max(e.clientWidth,240), m={l:36,r:4,t:8,b:22};
  const svg=d3.select(e).append('svg').attr('width',W).attr('height',h).attr('role','img').attr('aria-label',keys.map((k,i)=>label(k,i)).join('; '));
  const x=d3.scaleBand(keys,[m.l,W-m.r]).padding(.18), y=d3.scaleLinear([0,d3.max([...val,...(exp||[])])*1.08||1],[h-m.b,m.t]), tip=tipFor(e);
  y.ticks(4).forEach(v=>{svg.append('line').attr('x1',m.l).attr('x2',W-m.r).attr('y1',y(v)).attr('y2',y(v)).style('stroke','var(--cds-chart-grid)'); svg.append('text').attr('x',m.l-4).attr('y',y(v)+4).attr('text-anchor','end').text(v);});
  keys.forEach((k,i)=>{svg.append('rect').attr('x',x(k)).attr('width',x.bandwidth()).attr('y',y(val[i])).attr('height',h-m.b-y(val[i])).attr('rx',3).style('fill',dash.colors[0]);
    if(exp) svg.append('line').attr('x1',x(k)-1).attr('x2',x(k)+x.bandwidth()+1).attr('y1',y(exp[i])).attr('y2',y(exp[i])).style('stroke','var(--color-fg)').style('stroke-width',2).style('stroke-dasharray','4 2');
    const step=Math.ceil(keys.length*(d3.max(keys,v=>String(v).length)*6+8)/(W-m.l)); if(i%Math.max(1,step)===0) svg.append('text').attr('x',x(k)+x.bandwidth()/2).attr('y',h-6).attr('text-anchor','middle').text(k);
    svg.append('rect').attr('x',x(k)).attr('width',x.bandwidth()).attr('y',0).attr('height',h).style('fill','transparent').on('pointermove pointerdown',ev=>tip.on(ev,label(k,i))).on('pointerleave',tip.off);});
}
const C=(n,k)=>{if(k<0||k>n) return 0; let r=1; for(let i=1;i<=k;i++) r=r*(n-k+i)/i; return r;};
const names=a=>{const p=[...new Set(a.map(r=>r.c))]; return p.sort((a,b)=>(a!=='Kino')-(b!=='Kino'));};
dash.draw('cats',s=>{const a=rows(); if(!a){s.replaceChildren();return;} s.replaceChildren(...names(a).map(n=>new Option(n,n))); s.value=cat;
  s.onchange=()=>{cat=s.value; redraw();};});
draw('resumen',(e,x)=>{const c=count(x),r=ranked(c); e.textContent=`En ${cat} (${x.length} sorteos, del ${x[0].f} al ${x.at(-1).f}) el número que más salió es el ${r[0]} (${c[r[0]]} veces) y el que menos, el ${r[24]} (${c[r[24]]} veces).`;});
draw('kpis',(e,x)=>{const c=count(x),r=ranked(c),last=x.at(-1);
  [['Sorteos analizados',x.length],['Más repetido',r[0]],['Menos repetido',r[24]],['Ganadores en el período',d3.sum(x,d=>d.w)]].forEach(([t,v])=>{const k=el(e,'div',null,'kn-card'); el(k,'div',t,'kn-sub'); el(k,'div',v,'kn-num');});
  const k=el(e,'div',null,'kn-card'); k.style.gridColumn='1/-1'; el(k,'div',`Último sorteo de este tipo: ${last.s}, ${last.f}`,'kn-sub'); balls(k,last.n);});
draw('freq',(e,x)=>{const c=count(x); bars(e,N,N.map(n=>c[n]),N.map(()=>x.length*14/25),(n,i)=>`Número ${n}: ${c[n]} veces (${(100*c[n]/x.length).toFixed(1)}%)`,260);});
draw('azar',(e,x)=>{const c=count(x),ex=x.length*14/25, chi=d3.sum(N,n=>(c[n]-ex)**2/ex)*24/11;
  e.textContent=`Prueba de azar (chi cuadrado, 24 grados de libertad): ${chi.toFixed(1)}. `+(chi<36.4?'Está bajo el límite de 36,4: las diferencias entre números son las que se esperan por puro azar.':'Supera el límite de 36,4: la diferencia es mayor de lo habitual, aunque al mirar muchos tipos y períodos puede ocurrir por casualidad.');});
dash.draw('tipos',e=>{const a=rows(); e.replaceChildren(); if(!a) return; const p=inPer(a);
  names(a).forEach(n=>{const x=p.filter(r=>r.c===n); if(!x.length) return; const c=count(x),r=ranked(c),tr=el(e,'tr'); el(tr,'td',n); el(tr,'td',x.length);
    for(const set of [r.slice(0,5),r.slice(-5).reverse()]){const td=el(tr,'td'); td.style.minWidth='150px'; set.forEach(k=>{const b=el(td,'span',k,'kn-ball'); b.title=c[k]+' veces';});}});});
draw('heat',(e,x)=>{e.style.position='relative'; const gg=grp==='acum'?'y':grp, g=d3.groups(x,d=>bucket(d,gg)), W=Math.max(e.clientWidth,520), l=62, cw=(W-l)/25, ch=g.length>30?15:24;
  const svg=d3.select(e).append('svg').attr('width',W).attr('height',20+g.length*ch).attr('role','img').attr('aria-label','Frecuencia de cada número por año'), tip=tipFor(e);
  const vals=g.map(([y,v])=>[y,v.length,count(v)]), all=vals.flatMap(([,n,c])=>N.map(k=>c[k]/n)), sc=d3.scaleLinear(d3.extent(all),[.08,1]);
  N.forEach(k=>svg.append('text').attr('x',l+(k-.5)*cw).attr('y',12).attr('text-anchor','middle').text(k));
  vals.forEach(([y,n,c],i)=>{svg.append('text').attr('x',0).attr('y',20+i*ch+ch/2+4).text(y); N.forEach(k=>svg.append('rect').attr('x',l+(k-1)*cw+1).attr('y',20+i*ch+1).attr('width',cw-2).attr('height',ch-2).attr('rx',3).style('fill',dash.colors[0]).style('fill-opacity',sc(c[k]/n)).on('pointermove pointerdown',ev=>tip.on(ev,`${y}, número ${k}: ${(100*c[k]/n).toFixed(1)}% de ${n} sorteos`)).on('pointerleave',tip.off));});});
function lateness(x){return N.map(n=>{let run=0,max=0; x.forEach(r=>{if(r.n.includes(n)) run=0; else max=Math.max(max,++run);}); return {n,run,max};}).sort((a,b)=>b.run-a.run||b.max-a.max);}
draw('atraso',(e,x)=>lateness(x).slice(0,10).forEach(d=>{const tr=el(e,'tr'); balls(el(tr,'td'),[d.n]); el(tr,'td',d.run); el(tr,'td',d.max);}));
function combos(x,k){const m=new Map(); const add=a=>{const key=a.join(' · '); m.set(key,(m.get(key)||0)+1);};
  x.forEach(r=>{const s=r.n.slice().sort((a,b)=>a-b); for(let i=0;i<14;i++) for(let j=i+1;j<14;j++){ if(k===2) add([s[i],s[j]]); else for(let h=j+1;h<14;h++) add([s[i],s[j],s[h]]);}});
  return [...m].sort((a,b)=>b[1]-a[1]).slice(0,8);}
for(const [name,k] of [['pares2',2],['trios',3]]) draw(name,(e,x)=>combos(x,k).forEach(([c,v])=>{const tr=el(e,'tr'); el(tr,'td',c); el(tr,'td',v);}));
function dist(e,x,obs,prob,what){const keys=d3.range(0,15).filter(k=>prob(k)*x.length>=.5||obs.includes(k)), tot=obs.length;
  const v=keys.map(k=>obs.filter(o=>o===k).length); bars(e,keys,v,keys.map(k=>prob(k)*tot),(k,i)=>`${k} ${what}: ${v[i]} sorteos (esperado ${(prob(k)*tot).toFixed(0)})`);}
draw('impares',(e,x)=>dist(e,x,x.map(r=>r.n.filter(n=>n%2).length),k=>C(13,k)*C(12,14-k)/C(25,14),'impares'));
draw('repite',(e,x)=>{if(x.length<2){e.textContent='Faltan sorteos.';return;} dist(e,x,x.slice(1).map((r,i)=>r.n.filter(n=>x[i].n.includes(n)).length),k=>C(14,k)*C(11,14-k)/C(25,14),'repetidos');});
draw('suma',(e,x)=>{const lo=d3.range(130,240,10), v=lo.map(()=>0); x.forEach(r=>{const s=d3.sum(r.n); v[Math.max(0,Math.min(lo.length-1,Math.floor((s-130)/10)))]++;});
  bars(e,lo,v,null,(k,i)=>`Suma ${i===0?'hasta '+(k+9):i===lo.length-1?k+' o más':k+' a '+(k+9)}: ${v[i]} sorteos`);});
dash.draw('check',e=>{e.replaceChildren(); const a=rows(); if(!a){wait(e);return;}
  if(picked.size<14){el(e,'p',`Llevas ${picked.size} de 14 números.`); return;}
  const res=a.map(r=>({r,h:r.n.filter(n=>picked.has(n)).length})), best=res.slice().sort((p,q)=>q.h-p.h||q.r.s-p.r.s);
  el(e,'p',`Tu mejor resultado habría sido ${best[0].h} aciertos, comparando con ${a.length} resultados.`);
  const t=el(el(e,'div',null,'kn-scroll'),'table',null,'kn-t'), h=el(el(t,'thead'),'tr'); ['Aciertos','Veces'].forEach(s=>el(h,'th',s)); const b=el(t,'tbody');
  [14,13,12,11,10].forEach(k=>{const tr=el(b,'tr'); el(tr,'td',k); el(tr,'td',res.filter(d=>d.h===k).length);});
  el(e,'p','Sorteos donde más habrías acertado:');
  const t2=el(el(e,'div',null,'kn-scroll'),'table',null,'kn-t'), h2=el(el(t2,'thead'),'tr'); ['Sorteo','Fecha','Tipo','Aciertos'].forEach(s=>el(h2,'th',s)); const b2=el(t2,'tbody');
  best.slice(0,8).forEach(d=>{const tr=el(b2,'tr'); [d.r.s,d.r.f,d.r.c,d.h].forEach(v=>el(tr,'td',v));});});

function erfc(x){const t=1/(1+.5*Math.abs(x)); const r=t*Math.exp(-x*x-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277))))))))); return x>=0?r:2-r;}
function trend(x){const n=x.length, y=x.map(r=>r.w>0?1:0), k=d3.sum(y); if(k<5||k>n-5) return null; const p=k/n, tb=(n-1)/2;
  const z=d3.sum(y,(v,i)=>(i-tb)*v)/Math.sqrt(p*(1-p)*d3.sum(d3.range(n),i=>(i-tb)**2)); return {z,p:erfc(Math.abs(z)/Math.SQRT2)};}
dash.draw('gan',e=>{const a=rows(); e.replaceChildren(); if(!a){wait(e);return;} const all=inPer(a), dom=d3.extent(all,r=>r.t), W=Math.max(Math.floor((e.clientWidth-20)/Math.max(1,Math.floor(e.clientWidth/350))),260);
  names(a).forEach(name=>{const x=all.filter(r=>r.c===name); if(!x.length) return; const box=el(e,'div'); box.style.position='relative'; box.style.minWidth='0';
    let acc=0, drought=0, worst=0; const pts=x.map(r=>{if(r.w>0){acc++; drought=0;} else worst=Math.max(worst,++drought); return {t:r.t,v:acc,r};});
    const tr=trend(x); el(box,'h2',name,'kn-h2');
    el(box,'p',`${acc} de ${x.length} sorteos con ganador (${(100*acc/x.length).toFixed(1)}%). Mayor sequía: ${worst} sorteos.`,'kn-sub');
    el(box,'p',!tr?'Muy pocos ganadores para evaluar una tendencia.':tr.p>=.05?`Sin tendencia clara (p = ${tr.p.toFixed(2)}).`:`Posible tendencia ${tr.z>0?'al alza':'a la baja'} (p = ${tr.p.toFixed(3)}).`,'kn-sub');
    if(grp!=='acum'){const g=d3.groups(x,r=>bucket(r,grp)), keys=g.map(d=>d[0]), val=g.map(([,v])=>+(100*v.filter(r=>r.w>0).length/v.length).toFixed(1)), holder=el(box,'div'); holder.style.width=W+'px';
      bars(holder,keys,val,keys.map(()=>100*acc/x.length),(k,i)=>`${k}: ${val[i]}% (${g[i][1].filter(r=>r.w>0).length} de ${g[i][1].length} sorteos)`,170); return;}
    const H=170, m={l:30,r:6,t:20,b:20}, X=d3.scaleUtc(dom,[m.l,W-m.r]), Y=d3.scaleLinear([0,Math.max(acc,1)],[H-m.b,m.t]);
    const svg=d3.select(box).append('svg').attr('width',W).attr('height',H).attr('role','img').attr('aria-label',`${name}: ${acc} sorteos con ganador`), tip=tipFor(box);
    Y.ticks(4).forEach(v=>{svg.append('line').attr('x1',m.l).attr('x2',W-m.r).attr('y1',Y(v)).attr('y2',Y(v)).style('stroke','var(--cds-chart-grid)'); svg.append('text').attr('x',m.l-4).attr('y',Y(v)+4).attr('text-anchor','end').text(v);});
    X.ticks(d3.utcYear.every(1)).filter(d=>X(d)>m.l+18&&X(d)<W-18).forEach(d=>svg.append('text').attr('x',X(d)).attr('y',H-5).attr('text-anchor','middle').text(d.getUTCFullYear()));
    x.filter(r=>r.w>0).forEach(r=>svg.append('line').attr('x1',X(r.t)).attr('x2',X(r.t)).attr('y1',2).attr('y2',14).style('stroke',dash.colors[0]).style('stroke-width',1.5));
    svg.append('line').attr('x1',X(x[0].t)).attr('y1',Y(0)).attr('x2',X(x.at(-1).t)).attr('y2',Y(acc)).style('stroke','var(--color-fg-muted)').style('stroke-dasharray','4 3');
    svg.append('path').attr('d',d3.line().x(p=>X(p.t)).y(p=>Y(p.v)).curve(d3.curveStepAfter)(pts)).style('fill','none').style('stroke',dash.colors[0]).style('stroke-width',2);
    svg.append('rect').attr('width',W).attr('height',H).style('fill','transparent').on('pointermove pointerdown',ev=>{const t=+X.invert(d3.pointer(ev)[0]), p=pts[Math.max(0,Math.min(pts.length-1,d3.bisector(p=>p.t).center(pts,t)))]; tip.on(ev,`${p.r.f}: ${p.r.w>0?'con ganador':'sin ganador'}, acumulados ${p.v}`);}).on('pointerleave',tip.off);
  });});
dash.draw('ganano',e=>{const a=rows(); e.replaceChildren(); if(!a) return; const all=inPer(a), gg=grp==='acum'?'y':grp, years=[...new Set(all.map(r=>bucket(r,gg)))], h=el(el(e,'thead'),'tr'); ['Tipo',...years].forEach(s=>el(h,'th',s)); const b=el(e,'tbody');
  names(a).forEach(n=>{const x=all.filter(r=>r.c===n); if(!x.length) return; const tr=el(b,'tr'); el(tr,'td',n); years.forEach(y=>{const s=x.filter(r=>bucket(r,gg)===y); const td=el(tr,'td',s.length?(100*s.filter(r=>r.w>0).length/s.length).toFixed(1)+'%':'—'); if(s.length) td.title=`${s.filter(r=>r.w>0).length} de ${s.length} sorteos`;});});});
const per_=$('.kn-per'), from_=$('.kn-from'), to_=$('.kn-to'), grp_=$('.kn-grp');
if(per_) per_.onchange=()=>{per=per_.value; if(per!=='custom'){from=to=null; if(from_) from_.value=''; if(to_) to_.value='';} redraw();};
const dates=()=>{from=from_&&from_.value?Date.parse(from_.value):null; to=to_&&to_.value?Date.parse(to_.value):null; per=from==null&&to==null?'all':'custom'; if(per_) per_.value=per; redraw();};
if(from_) from_.onchange=dates; if(to_) to_.onchange=dates;
if(grp_) grp_.onchange=()=>{grp=grp_.value; redraw();};
const btns=[...document.querySelectorAll('.kn-n')];
function sync(){btns.forEach(b=>b.setAttribute('aria-pressed',picked.has(+b.dataset.n))); dash.draw('check');}
btns.forEach(b=>b.onclick=()=>{const n=+b.dataset.n; if(picked.has(n)) picked.delete(n); else if(picked.size<14) picked.add(n); sync();});
document.querySelectorAll('.kn-gen').forEach(b=>b.onclick=()=>{const g=b.dataset.g, x=sel(); let a=[];
  if(g==='azar') a=d3.shuffle(N.slice()); else if(x&&g==='hot') a=ranked(count(x)); else if(x&&g==='cold') a=ranked(count(x)).reverse(); else if(x&&g==='late') a=lateness(x).map(d=>d.n);
  picked.clear(); a.slice(0,14).forEach(n=>picked.add(n)); sync();});

/* ===== laboratorio ===== */
const P=14/25, TOTAL=4457400, HV=14*(14/25)*(11/25)*(11/24);
let tab='resumen', num=1;
const memo=new Map(), cache=(k,f)=>{const a=rows(); const key=[k,cat,per,from,to,a?a.length:0].join('|'); if(!memo.has(key)) memo.set(key,f()); return memo.get(key);};
const rng=s=>()=>{s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296;};
const deal=r=>{const a=N.slice(); for(let i=0;i<14;i++){const j=i+Math.floor(r()*(25-i)); const t=a[i];a[i]=a[j];a[j]=t;} return a.slice(0,14).sort((p,q)=>p-q);};
const pz=z=>erfc(Math.abs(z)/Math.SQRT2);
function lgam(x){const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.001208650973866179,-.000005395239384953]; let y=x,t=x+5.5; t-=(x+.5)*Math.log(t); let s=1.000000000190015; c.forEach(v=>s+=v/++y); return -t+Math.log(2.5066282746310005*s/x);}
function chiP(x,df){const a=df/2, z=x/2; if(z<=0) return 1;
  if(z<a+1){let ap=a,s=1/a,d=s; for(let i=0;i<500;i++){ap++; d*=z/ap; s+=d; if(Math.abs(d)<Math.abs(s)*1e-12) break;} return 1-s*Math.exp(-z+a*Math.log(z)-lgam(a));}
  let b=z+1-a,c=1e300,d=1/b,h=d; for(let i=1;i<500;i++){const an=-i*(i-a); b+=2; d=an*d+b; if(Math.abs(d)<1e-300)d=1e-300; c=b+an/c; if(Math.abs(c)<1e-300)c=1e-300; d=1/d; const del=d*c; h*=del; if(Math.abs(del-1)<1e-12) break;} return Math.exp(-z+a*Math.log(z)-lgam(a))*h;}
const pct=(v,d=1)=>(100*v).toFixed(d)+'%';
const fp=p=>p<.001?'<0.001':p.toFixed(3);
const bin=(x,n)=>x.map(r=>r.n.includes(n)?1:0);
function table(e,head,body){const t=el(el(e,'div',null,'kn-scroll'),'table',null,'kn-t'), h=el(el(t,'thead'),'tr'); head.forEach(s=>el(h,'th',s)); const b=el(t,'tbody'); body.forEach(r=>{const tr=el(b,'tr'); r.forEach(v=>{const td=el(tr,'td'); if(v instanceof Node) td.appendChild(v); else td.textContent=v;});}); return t;}
const light=s=>{const x=document.createElement('span'); x.className='kn-luz kn-l'+s; x.textContent=['Azar','Dudoso','Llamativo'][s]; return x;};
function lines(e,labels,series,tipf,h=200){
  const holder=el(e,'div'); holder.style.position='relative'; const W=Math.max(e.clientWidth-4,260), m={l:40,r:8,t:8,b:20};
  const all=series.flatMap(s=>s.y), lo=d3.min(all), hi=d3.max(all), pad=(hi-lo)*.08||1;
  const X=d3.scaleLinear([0,Math.max(labels.length-1,1)],[m.l,W-m.r]), Y=d3.scaleLinear([lo-pad,hi+pad],[h-m.b,m.t]);
  const svg=d3.select(holder).append('svg').attr('width',W).attr('height',h).attr('role','img').attr('aria-label',series.map(s=>s.name).join(', ')), tip=tipFor(holder);
  Y.ticks(4).forEach(v=>{svg.append('line').attr('x1',m.l).attr('x2',W-m.r).attr('y1',Y(v)).attr('y2',Y(v)).style('stroke','var(--cds-chart-grid)'); svg.append('text').attr('x',m.l-4).attr('y',Y(v)+4).attr('text-anchor','end').text(v);});
  const step=Math.max(1,Math.ceil(labels.length/Math.max(1,Math.floor((W-m.l)/80))));
  labels.forEach((l,i)=>{if(i%step===0&&X(i)<W-30) svg.append('text').attr('x',X(i)).attr('y',h-5).attr('text-anchor',i?'middle':'start').text(l);});
  series.forEach(s=>svg.append('path').attr('d',d3.line().x((d,i)=>X(i)).y(d=>Y(d))(s.y)).style('fill','none').style('stroke',s.ref?'var(--color-fg-muted)':dash.colors[s.c||0]).style('stroke-width',s.ref?1.2:2).style('stroke-dasharray',s.ref?'4 3':null));
  svg.append('rect').attr('width',W).attr('height',h).style('fill','transparent').on('pointermove pointerdown',ev=>{const i=Math.max(0,Math.min(labels.length-1,Math.round(X.invert(d3.pointer(ev)[0])))); tip.on(ev,tipf(i));}).on('pointerleave',tip.off);
}
function grid(e,cols,rowsL,val,color,title,cell=22){
  const holder=el(el(e,'div',null,'kn-scroll'),'div'); holder.style.position='relative'; const l=36, W=l+cols.length*cell;
  const svg=d3.select(holder).append('svg').attr('width',W).attr('height',18+rowsL.length*cell).attr('role','img').attr('aria-label','Matriz'), tip=tipFor(holder);
  cols.forEach((c,j)=>svg.append('text').attr('x',l+(j+.5)*cell).attr('y',12).attr('text-anchor','middle').text(c));
  rowsL.forEach((r,i)=>{svg.append('text').attr('x',0).attr('y',18+(i+.5)*cell+4).text(r); cols.forEach((c,j)=>{const v=val(i,j); if(v==null) return; const [f,o]=color(v); svg.append('rect').attr('x',l+j*cell+1).attr('y',19+i*cell).attr('width',cell-2).attr('height',cell-2).attr('rx',3).style('fill',f).style('fill-opacity',o).on('pointermove pointerdown',ev=>tip.on(ev,title(i,j,v))).on('pointerleave',tip.off);});});
}
const free=(name,fn)=>dash.draw(name,e=>{const a=rows(); if(!a){wait(e);return;} e.replaceChildren(); fn(e,a);});

/* ----- batería de pruebas ----- */
function runsZ(y){const n=y.length,n1=d3.sum(y),n0=n-n1; if(n1<2||n0<2) return 0; let R=1; for(let i=1;i<n;i++) if(y[i]!==y[i-1]) R++; const mu=2*n1*n0/n+1, v=(mu-1)*(mu-2)/(n-1); return v>0?(R-mu)/Math.sqrt(v):0;}
function markov(y){let a=0,b=0,c=0,d=0; for(let i=1;i<y.length;i++){if(y[i-1]){a++; c+=y[i];} else {b++; d+=y[i];}} const p1=a?c/a:0,p0=b?d/b:0,p=(c+d)/(a+b||1), se=Math.sqrt(p*(1-p)*(1/(a||1)+1/(b||1))); return {p1,p0,z:se?(p1-p0)/se:0};}
function fisher(y){const n=y.length,m=Math.floor((n-1)/2); if(m<5) return {p:1,period:0}; const mean=d3.mean(y), cs=new Float64Array(n), sn=new Float64Array(n); for(let k=0;k<n;k++){cs[k]=Math.cos(2*Math.PI*k/n); sn[k]=Math.sin(2*Math.PI*k/n);}
  let sum=0,best=0,bj=1; for(let j=2;j<=m;j++){let re=0,im=0; for(let t=0;t<n;t++){const k=(j*t)%n, v=y[t]-mean; re+=v*cs[k]; im+=v*sn[k];} const I=re*re+im*im; sum+=I; if(I>best){best=I;bj=j;}}
  const g=sum?best/sum:0; return {p:Math.min(1,(m-1)*Math.pow(1-g,m-1)),period:n/bj};}
const DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const battery=x=>cache('bat',()=>bateria(x));
function bateria(x){
  const t=[], n=x.length, add=(fam,label,p)=>t.push({fam,label,p});
  const c=count(x), ex=n*P; add('Frecuencias','Reparto entre los 25 números',chiP(d3.sum(N,k=>(c[k]-ex)**2/ex)*24/11,24));
  const h=Math.floor(n/2), c1=count(x.slice(0,h)), c2=count(x.slice(h));
  N.forEach(k=>{const y=bin(x,k); add('Rachas',`Rachas del ${k}`,pz(runsZ(y))); add('Sorteo a sorteo',`Dependencia del ${k} con el sorteo anterior`,pz(markov(y).z)); add('Ciclos',`Ciclo oculto en el ${k}`,fisher(y).p);
    const q1=c1[k]/h,q2=c2[k]/(n-h),q=c[k]/n,se=Math.sqrt(q*(1-q)*(1/h+1/(n-h))); add('Antes y después',`Primera vs. segunda mitad del ${k}`,se?pz((q2-q1)/se):1);});
  const rep=x.slice(1).map((r,i)=>r.n.filter(v=>x[i].n.includes(v)).length); if(rep.length) add('Repetidos','Repetidos del sorteo anterior',pz((d3.mean(rep)-14*P)/Math.sqrt(HV/rep.length)));
  const g=d3.groups(x,r=>new Date(r.t).getUTCDay()).filter(d=>d[1].length>=10); if(g.length>1){const used=g.flatMap(d=>d[1]), cu=count(used); let s=0; g.forEach(([,v])=>{const cv=count(v); N.forEach(k=>{const e=cu[k]*v.length/used.length; if(e) s+=(cv[k]-e)**2/e;});}); add('Día de la semana','Diferencias según el día',chiP(s*24/11,24*(g.length-1)));}
  const tr=trend(x); if(tr) add('Ganadores','Tendencia de los ganadores',tr.p);
  const s=t.slice().sort((a,b)=>a.p-b.p), m=s.length; let min=1; for(let i=m-1;i>=0;i--){min=Math.min(min,s[i].p*m/(i+1)); s[i].q=min; s[i].bonf=Math.min(1,s[i].p*m);}
  return s;}
const famState=list=>list.some(d=>d.q<.05)?2:list.some(d=>d.p<.05)?1:0;
function families(x){return d3.groups(battery(x),d=>d.fam).map(([fam,l])=>({fam,n:l.length,low:l.filter(d=>d.p<.05).length,min:d3.min(l,d=>d.p),s:famState(l)}));}

draw('hallazgos',(e,x)=>{const b=battery(x), c=count(x), r=ranked(c), surv=b.filter(d=>d.q<.05), raw=b.filter(d=>d.p<.05);
  el(e,'p',surv.length?`Hay ${surv.length} resultado(s) que resisten la corrección por hacer muchas pruebas. Conviene mirarlos, sin darlos por ciertos.`:`Nada se distingue del azar: de ${b.length} pruebas, ${raw.length} bajan de p 0.05 (por casualidad se esperan cerca de ${Math.round(b.length*.05)}) y ninguna resiste la corrección.`);
  table(e,['Qué se revisó','Pruebas','Con p<0.05','Veredicto'],families(x).map(f=>[f.fam,f.n,f.low,light(f.s)]));
  const ul=el(e,'ul'); const tr=trend(x), late=lateness(x)[0];
  el(ul,'li',`El ${r[0]} salió ${c[r[0]]} veces y el ${r[24]}, ${c[r[24]]}; lo esperado es ${(x.length*P).toFixed(0)}.`);
  el(ul,'li',`El más atrasado es el ${late.n}, con ${late.run} sorteos sin salir.`);
  el(ul,'li',`${x.filter(d=>d.w>0).length} de ${x.length} sorteos tuvieron ganador`+(tr?` (tendencia: p = ${fp(tr.p)}).`:'.'));
});

/* ----- números ----- */
draw('matriz',(e,x)=>{const m=cache('mat',()=>{const a=N.map(()=>new Array(25).fill(0)); x.forEach(r=>r.n.forEach(i=>r.n.forEach(j=>a[i-1][j-1]++))); return a;}), q=14*13/(25*24), ex=x.length*q, sd=Math.sqrt(x.length*q*(1-q));
  grid(e,N,N,(i,j)=>i===j?null:(m[i][j]-ex)/sd,z=>[dash.colors[z>=0?0:1],Math.min(1,.08+Math.abs(z)/3.5)],(i,j,z)=>`${i+1} y ${j+1}: ${m[i][j]} veces (esperado ${ex.toFixed(0)}, ${z>=0?'+':''}${z.toFixed(1)} desviaciones)`,18);});
draw('red',(e,x)=>{const pairs=[]; const q=14*13/(25*24), ex=x.length*q, sd=Math.sqrt(x.length*q*(1-q)); for(let i=1;i<=25;i++) for(let j=i+1;j<=25;j++){const v=x.filter(r=>r.n.includes(i)&&r.n.includes(j)).length; pairs.push({i,j,v,z:(v-ex)/sd});}
  const top=pairs.sort((a,b)=>b.z-a.z).slice(0,20), S=340, pos=k=>{const a=2*Math.PI*(k-1)/25-Math.PI/2; return [S/2+145*Math.cos(a),S/2+145*Math.sin(a)];};
  const holder=el(e,'div'); holder.style.position='relative'; holder.style.maxWidth=S+'px'; const svg=d3.select(holder).append('svg').attr('viewBox',`0 0 ${S} ${S}`).attr('width','100%').attr('role','img').attr('aria-label','Red de las 20 parejas más frecuentes'), tip=tipFor(holder);
  top.forEach(d=>{const a=pos(d.i),b=pos(d.j); svg.append('line').attr('x1',a[0]).attr('y1',a[1]).attr('x2',b[0]).attr('y2',b[1]).style('stroke',dash.colors[0]).style('stroke-width',1+Math.max(0,d.z)*.8).style('stroke-opacity',.6).on('pointermove pointerdown',ev=>tip.on(ev,`${d.i} y ${d.j}: ${d.v} veces`)).on('pointerleave',tip.off);});
  N.forEach(k=>{const [a,b]=pos(k); svg.append('circle').attr('cx',a).attr('cy',b).attr('r',12).style('fill','var(--color-bg)').style('stroke','var(--color-border-line)'); svg.append('text').attr('x',a).attr('y',b+4).attr('text-anchor','middle').text(k);});});
draw('carton',(e,x)=>{const c=count(x), ext=d3.extent(N,k=>c[k]), sc=d3.scaleLinear(ext,[.1,.9]);
  const g=el(e,'div',null,'kn-55'); N.forEach(k=>{const b=el(g,'div',null,'kn-cell'); b.style.background=`color-mix(in srgb, ${dash.colors[0]} ${Math.round(sc(c[k])*60)}%, transparent)`; el(b,'strong',k); el(b,'span',pct(c[k]/x.length,0),'kn-sub');});
  const prom=ks=>d3.mean(ks,k=>c[k])/x.length;
  table(e,['Línea','Filas','Columnas'],d3.range(5).map(i=>[i+1,pct(prom(d3.range(5).map(j=>i*5+j+1))),pct(prom(d3.range(5).map(j=>j*5+i+1)))]));
  el(e,'p','Promedio de aparición por fila y columna de un cartón de 5×5. Lo esperado es 56%.','kn-sub');});
draw('familias',(e,x)=>{const c=count(x), f=(name,ks)=>[name,ks.length,pct(d3.sum(ks,k=>c[k])/(x.length*ks.length)),'56.0%'];
  table(e,['Familia','Números','Aparece en','Esperado'],[f('Primos',[2,3,5,7,11,13,17,19,23]),f('Múltiplos de 3',N.filter(k=>k%3===0)),f('Múltiplos de 4',N.filter(k=>k%4===0)),f('Múltiplos de 5',N.filter(k=>k%5===0)),f('Terminados en 7',[7,17]),f('Bajos (1 a 13)',N.filter(k=>k<=13)),f('Altos (14 a 25)',N.filter(k=>k>13))]);});
draw('separa',(e,x)=>{const keys=[1,2,3,4,5,6], obs=keys.map(()=>0); x.forEach(r=>{const s=r.n.slice().sort((a,b)=>a-b); for(let i=1;i<14;i++) obs[Math.min(6,s[i]-s[i-1])-1]++;});

  const tot=x.length*13, pr=d=>C(25-d,13)/C(25,14)*(25-d>=0?1:0), raw=d3.range(1,13).map(pr), s=d3.sum(raw), exp=keys.map(d=>d<6?raw[d-1]/s*tot:d3.sum(raw.slice(5))/s*tot);
  bars(e,keys.map(d=>d<6?String(d):'6+'),obs,exp,(k,i)=>`Separación ${k}: ${obs[i]} veces (esperado ${exp[i].toFixed(0)})`);
  el(e,'p','Separación 1 significa dos números consecutivos.','kn-sub');});

/* ----- ¿es azar? ----- */
draw('pruebas',(e,x)=>{const b=battery(x); el(e,'p',`${b.length} pruebas sobre ${x.length} sorteos. «p corregido» usa Benjamini-Hochberg; Bonferroni es aún más exigente. Se muestran las 15 más bajas.`,'kn-sub');
  table(e,['Prueba','p','p corregido','Bonferroni','Veredicto'],b.slice(0,15).map(d=>[d.label,fp(d.p),fp(d.q),fp(d.bonf),light(d.q<.05?2:d.p<.05?1:0)]));});
draw('rachas',(e,x)=>{const z=N.map(k=>runsZ(bin(x,k))); bars(e,N,z.map(v=>+Math.abs(v).toFixed(2)),N.map(()=>1.96),(k,i)=>`Número ${k}: z = ${z[i].toFixed(2)} (${z[i]>0?'alterna más':'se agrupa más'} que el azar), p = ${fp(pz(z[i]))}`,180);});
draw('huecos',(e,x)=>{const keys=[1,2,3,4,5,6,7], obs=keys.map(()=>0); N.forEach(k=>{let last=null; x.forEach((r,i)=>{if(r.n.includes(k)){if(last!=null) obs[Math.min(7,i-last)-1]++; last=i;}});}); const tot=d3.sum(obs), exp=keys.map(g=>tot*(g<7?P*(1-P)**(g-1):(1-P)**6));
  bars(e,keys.map(g=>g<7?String(g):'7+'),obs,exp,(k,i)=>`Volvió a salir a los ${k} sorteos: ${obs[i]} veces (esperado ${exp[i].toFixed(0)})`,180);});
draw('auto',(e,x)=>{const lags=d3.range(1,Math.min(21,x.length-2)), ys=N.map(k=>bin(x,k));
  const ac=lags.map(l=>{let s=0; ys.forEach(y=>{const m=d3.mean(y); let a=0,b=0; for(let i=0;i<y.length;i++){b+=(y[i]-m)**2; if(i>=l) a+=(y[i]-m)*(y[i-l]-m);} s+=b?a/b:0;}); return +(s/25).toFixed(4);}), band=+(1.96/Math.sqrt(x.length*25)).toFixed(4);
  lines(e,lags.map(String),[{name:'Autocorrelación media',y:ac},{name:'límite superior',y:lags.map(()=>band),ref:1},{name:'límite inferior',y:lags.map(()=>-band),ref:1}],i=>`Separados ${lags[i]} sorteos: ${ac[i]} (límite ±${band})`,170);});
draw('markov',(e,x)=>{const d=N.map(k=>({k,...markov(bin(x,k))})).sort((a,b)=>Math.abs(b.z)-Math.abs(a.z));
  table(e,['Número','Si salió antes','Si no salió antes','p'],d.slice(0,8).map(v=>[v.k,pct(v.p1),pct(v.p0),fp(pz(v.z))])); el(e,'p','Los 8 números con mayor diferencia. Con 25 pruebas es normal que uno o dos bajen de 0.05.','kn-sub');});
draw('monte',(e,x)=>{const S=1000, m=cache('mc',()=>{const r=rng(7), mx=[], mn=[], chi=[], dr=[], n=x.length, ex=n*P; for(let s=0;s<S;s++){const c=new Array(26).fill(0), run=new Array(26).fill(0); let worst=0; for(let i=0;i<n;i++){const d=deal(r); let j=0; for(let k=1;k<=25;k++){if(d[j]===k){c[k]++; run[k]=0; j++;} else if(++run[k]>worst) worst=run[k];}} mx.push(d3.max(c.slice(1))); mn.push(d3.min(c.slice(1))); chi.push(d3.sum(N,k=>(c[k]-ex)**2/ex)*24/11); dr.push(worst);} return {mx,mn,chi,dr};});
  const c=count(x), ex=x.length*P, obs={mx:d3.max(c.slice(1)),mn:d3.min(c.slice(1)),chi:d3.sum(N,k=>(c[k]-ex)**2/ex)*24/11,dr:d3.max(lateness(x),d=>d.max)};
  const row=(name,key,f=v=>v)=>{const a=m[key].slice().sort(d3.ascending); return [name,f(obs[key]),`${f(d3.quantileSorted(a,.025))} a ${f(d3.quantileSorted(a,.975))}`,pct(a.filter(v=>v<=obs[key]).length/S,0)];};
  el(e,'p',`Se generaron ${S} historias ficticias de ${x.length} sorteos cada una.`,'kn-sub');
  table(e,['Medida','Real','95% de las ficticias','Ficticias iguales o menores'],[row('Veces del número más repetido','mx',v=>Math.round(v)),row('Veces del menos repetido','mn',v=>Math.round(v)),row('Desigualdad (chi cuadrado)','chi',v=>v.toFixed(1)),row('Mayor sequía de un número','dr',v=>Math.round(v))]);});
draw('bayes',(e,x)=>{const c=count(x), n=x.length, d=N.map(k=>{const a=c[k]+1,b=n-c[k]+1,m=a/(a+b),s=Math.sqrt(a*b/((a+b)**2*(a+b+1))); return {k,m,lo:m-1.96*s,hi:m+1.96*s};});
  const W=Math.max(e.clientWidth,260), h=25*13+24, X=d3.scaleLinear([d3.min(d,v=>v.lo)-.01,d3.max(d,v=>v.hi)+.01],[28,W-6]); const svg=d3.select(e).append('svg').attr('width',W).attr('height',h).attr('role','img').attr('aria-label','Intervalo de probabilidad de cada número');
  svg.append('line').attr('x1',X(P)).attr('x2',X(P)).attr('y1',0).attr('y2',h-20).style('stroke','var(--color-fg)').style('stroke-dasharray','4 3');
  d.forEach((v,i)=>{const y=8+i*13; svg.append('text').attr('x',0).attr('y',y+4).text(v.k); svg.append('line').attr('x1',X(v.lo)).attr('x2',X(v.hi)).attr('y1',y).attr('y2',y).style('stroke',dash.colors[0]).style('stroke-width',2); svg.append('circle').attr('cx',X(v.m)).attr('cy',y).attr('r',3).style('fill',dash.colors[0]);});
  X.ticks(5).forEach(v=>svg.append('text').attr('x',X(v)).attr('y',h-5).attr('text-anchor','middle').text(pct(v,0)));
  el(e,'p',`${d.filter(v=>v.lo>P||v.hi<P).length} de 25 intervalos dejan fuera el 56% (por azar se esperan 1 o 2).`,'kn-sub');});
draw('potencia',(e,x)=>{const d=n=>(3.09+.84)*Math.sqrt(P*(1-P)/n);
  el(e,'p',`Con ${x.length} sorteos solo se detectaría con seguridad razonable (80%) un número que salga en más de ${pct(P+d(x.length))} o menos de ${pct(P-d(x.length))} de las veces, en vez de 56%. Sesgos menores pasarían inadvertidos.`);
  table(e,['Sorteos','Sesgo mínimo detectable'],[100,500,1000,3000,10000].map(n=>[n,'±'+(100*d(n)).toFixed(1)+' puntos']));});
draw('modelo',(e,x)=>{if(x.length<300){el(e,'p','Se necesitan al menos 300 sorteos para entrenar y probar.','kn-sub'); return;}
  const m=cache('ml',()=>{const ys=N.map(k=>bin(x,k)), F=[]; const run=new Array(25).fill(0), cum=new Array(25).fill(0);
    for(let i=0;i<x.length;i++){if(i>=100) F.push({i,f:N.map((k,j)=>{const y=ys[j]; let a=0,b=0; for(let t=i-100;t<i;t++){b+=y[t]; if(t>=i-30) a+=y[t];} return [1,y[i-1]-P,a/30-P,b/100-P,Math.min(run[j],10)/10,cum[j]/i-P];})});
      for(let j=0;j<25;j++){cum[j]+=ys[j][i]; run[j]=ys[j][i]?0:run[j]+1;}}
    const cut=Math.floor(F.length*.7), w=[0,0,0,0,0,0]; for(let it=0;it<150;it++){const g=[0,0,0,0,0,0]; for(let s=0;s<cut;s++){const d=F[s]; for(let j=0;j<25;j++){const f=d.f[j]; let z=0; for(let q=0;q<6;q++) z+=w[q]*f[q]; const er=ys[j][d.i]-1/(1+Math.exp(-z)); for(let q=0;q<6;q++) g[q]+=er*f[q];}} for(let q=0;q<6;q++) w[q]+=2*g[q]/(cut*25);}
    const test=F.slice(cut), hits=test.map(d=>{const sc=d.f.map((f,j)=>[d3.sum(f,(v,q)=>v*w[q]),j+1]).sort((a,b)=>b[0]-a[0]).slice(0,14); return sc.filter(([,k])=>x[d.i].n.includes(k)).length;});
    return {train:cut,test:test.length,mean:d3.mean(hits)};});
  const se=Math.sqrt(HV/m.test), z=(m.mean-14*P)/se;
  el(e,'p',`Regresión logística entrenada con ${m.train} sorteos y probada en los ${m.test} siguientes, que nunca vio.`,'kn-sub');
  table(e,['','Aciertos promedio de 14'],[['Modelo',m.mean.toFixed(3)],['Elegir al azar',(14*P).toFixed(3)],['Margen normal del azar (95%)',`${(14*P-1.96*se).toFixed(2)} a ${(14*P+1.96*se).toFixed(2)}`]]);
  el(e,'p',Math.abs(z)<1.96?'El modelo no le gana al azar.':z>0?'El modelo quedó sobre el margen. Con muchas pruebas esto puede ocurrir por casualidad.':'El modelo quedó bajo el margen.');});
draw('estrategias',(e,x)=>{if(x.length<80){el(e,'p','Se necesitan al menos 80 sorteos.','kn-sub'); return;}
  const res=cache('bt',()=>{const r=rng(11), S={'Los 14 más repetidos hasta ese día':[],'Los más repetidos de los últimos 30':[],'Los 14 menos repetidos':[],'Los 14 más atrasados':[],'Al azar':[]}, c=new Array(26).fill(0), run=new Array(26).fill(0);
    x.forEach((d,i)=>{if(i>=50){const c30=count(x.slice(i-30,i)); const picks=[ranked(c),ranked(c30),ranked(c).reverse(),N.slice().sort((a,b)=>run[b]-run[a]),deal(r)]; Object.values(S).forEach((a,k)=>a.push(picks[k].slice(0,14).filter(v=>d.n.includes(v)).length));}
      N.forEach(k=>{if(d.n.includes(k)){c[k]++; run[k]=0;} else run[k]++;});}); return S;});
  table(e,['Estrategia','Aciertos promedio','10 o más','12 o más','14'],Object.entries(res).map(([k,a])=>[k,d3.mean(a).toFixed(3),pct(a.filter(v=>v>=10).length/a.length),a.filter(v=>v>=12).length,a.filter(v=>v===14).length]));
  const n=Object.values(res)[0].length, se=Math.sqrt(HV/n); el(e,'p',`${n} sorteos probados, usando solo lo que se sabía antes de cada uno. Entre ${(14*P-1.96*se).toFixed(2)} y ${(14*P+1.96*se).toFixed(2)} es lo normal por azar.`,'kn-sub');});

/* ----- tiempo ----- */
const blocks=(x,s)=>d3.range(Math.floor(x.length/s)).map(i=>x.slice(i*s,(i+1)*s));
draw('control',(e,x)=>{const s=x.length>=300?30:10, b=blocks(x,s); if(b.length<3){el(e,'p','Faltan sorteos.','kn-sub');return;} const v=b.map(a=>+(100*a.filter(r=>r.n.includes(num)).length/s).toFixed(1)), sd=100*Math.sqrt(P*(1-P)/s);
  lines(e,b.map(a=>a[0].f.slice(3)),[{name:`Número ${num}`,y:v},{name:'56%',y:b.map(()=>56),ref:1},{name:'+3σ',y:b.map(()=>+(56+3*sd).toFixed(1)),ref:1},{name:'−3σ',y:b.map(()=>+(56-3*sd).toFixed(1)),ref:1}],i=>`Desde ${b[i][0].f}: ${v[i]}%`);
  const out=v.filter(y=>Math.abs(y-56)>3*sd).length; el(e,'p',`Número ${num}, en tramos de ${s} sorteos: ${out?out+' tramo(s) fuera':'ningún tramo fuera'} de los límites de control.`,'kn-sub');});
draw('cusum',(e,x)=>{let s=0; const v=x.map(r=>+(s+=(r.n.includes(num)?1:0)-P).toFixed(2)), lim=+(2.24*Math.sqrt(x.length*P*(1-P))).toFixed(1);
  lines(e,x.map(r=>r.f.slice(3)),[{name:'CUSUM',y:v},{name:'límite',y:x.map(()=>lim),ref:1},{name:'límite inferior',y:x.map(()=>-lim),ref:1}],i=>`${x[i].f}: ${v[i]} apariciones sobre lo esperado`);
  el(e,'p',`Suma acumulada del número ${num} respecto de 56%. Si cruza el límite punteado (±${lim}) habría un cambio de ritmo.`,'kn-sub');});
draw('movil',(e,x)=>{const w=Math.min(50,Math.floor(x.length/3)); if(w<5){el(e,'p','Faltan sorteos.','kn-sub');return;} const y=bin(x,num), v=[]; let s=0; for(let i=0;i<y.length;i++){s+=y[i]; if(i>=w) s-=y[i-w]; if(i>=w-1) v.push(+(100*s/w).toFixed(1));}
  lines(e,x.slice(w-1).map(r=>r.f.slice(3)),[{name:'ventana',y:v},{name:'56%',y:v.map(()=>56),ref:1}],i=>`Hasta ${x[i+w-1].f}: ${v[i]}% de los últimos ${w}`);});
draw('antesdesp',(e,x)=>{const inp=$('.kn-corte'), t=inp&&inp.value?Date.parse(inp.value):x[Math.floor(x.length/2)].t, a=x.filter(r=>r.t<t), b=x.filter(r=>r.t>=t); if(a.length<10||b.length<10){el(e,'p','Elige una fecha que deje al menos 10 sorteos a cada lado.','kn-sub');return;}
  const ca=count(a), cb=count(b); const d=N.map(k=>{const q1=ca[k]/a.length,q2=cb[k]/b.length,q=(ca[k]+cb[k])/x.length,se=Math.sqrt(q*(1-q)*(1/a.length+1/b.length)); return {k,q1,q2,p:se?pz((q2-q1)/se):1};}).sort((m,n)=>m.p-n.p);
  el(e,'p',`Corte en ${new Date(t).toISOString().slice(0,10).split('-').reverse().join('-')}: ${a.length} sorteos antes y ${b.length} desde entonces. Los 8 números que más cambiaron:`,'kn-sub');
  table(e,['Número','Antes','Después','p','Con corrección'],d.slice(0,8).map(v=>[v.k,pct(v.q1),pct(v.q2),fp(v.p),light(v.p*25<.05?2:v.p<.05?1:0)]));});
draw('calientes',(e,x)=>{const s=30, b=blocks(x,s); if(b.length<3){el(e,'p','Faltan sorteos.','kn-sub');return;} const next=[], coldn=[]; for(let i=0;i<b.length-1;i++){const r=ranked(count(b[i])), c=count(b[i+1]); next.push(d3.mean(r.slice(0,5),k=>c[k])/s); coldn.push(d3.mean(r.slice(-5),k=>c[k])/s);}
  table(e,['Grupo elegido en un tramo','Cuánto salió en el tramo siguiente'],[['Los 5 más calientes',pct(d3.mean(next))],['Los 5 más fríos',pct(d3.mean(coldn))],['Lo esperado por azar','56.0%']]); el(e,'p',`${next.length} pares de tramos de ${s} sorteos. Si «caliente» sirviera, el primer valor quedaría muy sobre 56%.`,'kn-sub');});
draw('dia',(e,x)=>{const g=d3.groups(x,r=>new Date(r.t).getUTCDay()).filter(d=>d[1].length>=10).sort((a,b)=>a[0]-b[0]); const cs=g.map(([,v])=>count(v));
  grid(e,N,g.map(([d])=>DIAS[d].slice(0,3)),(i,j)=>cs[i][j+1]/g[i][1].length,v=>[dash.colors[v>=P?0:1],Math.min(1,.1+Math.abs(v-P)*7)],(i,j,v)=>`${DIAS[g[i][0]]}, número ${j+1}: ${pct(v)} de ${g[i][1].length} sorteos`);
  const f=families(x).find(d=>d.fam==='Día de la semana'); if(f){const p=el(e,'p',`Prueba de diferencia entre días: p = ${fp(f.min)} `); p.appendChild(light(f.s));}});
draw('estacion',(e,x)=>{const est=m=>['Verano','Otoño','Invierno','Primavera'][m===11||m<2?0:m<5?1:m<8?2:3];
  const row=(name,v)=>{const c=count(v), r=ranked(c); return [name,v.length,r.slice(0,4).join(' · '),r.slice(-4).reverse().join(' · '),pct(v.filter(d=>d.w>0).length/v.length)];};
  const head=['Tramo','Sorteos','Más salen','Menos salen','Con ganador'];
  table(e,head,['Verano','Otoño','Invierno','Primavera'].map(s=>[s,x.filter(r=>est(new Date(r.t).getUTCMonth())===s)]).filter(d=>d[1].length).map(d=>row(...d)));
  table(e,head,MES.map((m,i)=>[m,x.filter(r=>new Date(r.t).getUTCMonth()===i)]).filter(d=>d[1].length).map(d=>row(...d)));});
draw('entropia',(e,x)=>{const g=d3.groups(x,r=>bucket(r,grp==='acum'?'t':grp)); const v=g.map(([,a])=>{const c=count(a), t=d3.sum(c); return +(100*-d3.sum(N,k=>c[k]?c[k]/t*Math.log(c[k]/t):0)/Math.log(25)).toFixed(3);});
  lines(e,g.map(d=>d[0]),[{name:'Uniformidad',y:v}],i=>`${g[i][0]}: ${v[i]}% (${g[i][1].length} sorteos)`,170); el(e,'p','100% significa que todos los números salieron por igual. Los tramos con pocos sorteos bajan solos.','kn-sub');});
draw('ciclos',(e,x)=>{const d=N.map(k=>({k,...fisher(bin(x,k))})).sort((a,b)=>a.p-b.p);
  table(e,['Número','Ciclo más fuerte','p','Con 25 pruebas'],d.slice(0,6).map(v=>[v.k,`cada ${v.period.toFixed(1)} sorteos`,fp(v.p),light(v.p*25<.05?2:v.p<.05?1:0)]));});

/* ----- ganadores ----- */
const byType=(a)=>{const p=inPer(a); return names(a).map(n=>[n,p.filter(r=>r.c===n)]).filter(d=>d[1].length);};
free('intervalos',(e,a)=>{table(e,['Tipo','Sorteos con ganador','Intervalo 95%'],byType(a).map(([n,x])=>{const k=x.filter(r=>r.w>0).length,m=x.length,z=1.96,q=k/m,den=1+z*z/m,c=(q+z*z/(2*m))/den,h=z*Math.sqrt(q*(1-q)/m+z*z/(4*m*m))/den; return [n,`${k} de ${m} (${pct(q)})`,`${pct(Math.max(0,c-h))} a ${pct(c+h)}`];}));});
draw('poisson',(e,x)=>{const m=d3.mean(x,r=>r.w), keys=['0','1','2','3+'], obs=[0,0,0,0]; x.forEach(r=>obs[Math.min(3,r.w)]++); const p=[0,1,2].map(k=>Math.exp(-m)*m**k/[1,1,2][k]); const exp=[...p,Math.max(0,1-d3.sum(p))].map(v=>v*x.length);
  table(e,['Ganadores en un sorteo','Sorteos observados','Esperados (Poisson)'],keys.map((k,i)=>[k,obs[i],exp[i].toFixed(1)])); el(e,'p',`Promedio: ${m.toFixed(3)} ganadores por sorteo.`,'kn-sub');});
draw('perfil',(e,x)=>{const g=[x.filter(r=>r.w>0),x.filter(r=>r.w===0)]; const f=fn=>g.map(a=>a.length?d3.mean(a,fn).toFixed(2):'—');
  const cons=r=>{const s=r.n.slice().sort((a,b)=>a-b); return s.filter((v,i)=>i&&v-s[i-1]===1).length;};
  table(e,['Promedio por sorteo',`Con ganador (${g[0].length})`,`Sin ganador (${g[1].length})`],[['Suma de los números',...f(r=>d3.sum(r.n))],['Impares',...f(r=>r.n.filter(v=>v%2).length)],['Bajos (1 a 13)',...f(r=>r.n.filter(v=>v<=13).length)],['Pares de consecutivos',...f(cons)],['Múltiplos de 5',...f(r=>r.n.filter(v=>v%5===0).length)]]);});
free('multiples',(e,a)=>{const d=inPer(a).filter(r=>r.w>1).sort((p,q)=>q.w-p.w||q.s-p.s); if(!d.length){el(e,'p','En este período ningún sorteo tuvo dos o más ganadores.','kn-sub');return;}
  table(e,['Sorteo','Fecha','Tipo','Ganadores','Combinación'],d.slice(0,20).map(r=>[r.s,r.f,r.c,r.w,r.n.slice().sort((p,q)=>p-q).join(' ')]));});
draw('sequia',(e,x)=>{const gaps=[]; let g=0; x.forEach(r=>{g++; if(r.w>0){gaps.push(g); g=0;}}); if(gaps.length<4){el(e,'p','Muy pocos ganadores para dibujar la curva.','kn-sub');return;}
  const p=1/d3.mean(gaps), K=d3.range(0,d3.max(gaps)+1), obs=K.map(k=>+(100*gaps.filter(v=>v>k).length/gaps.length).toFixed(1)), exp=K.map(k=>+(100*(1-p)**k).toFixed(1));
  lines(e,K.map(String),[{name:'Observado',y:obs},{name:'Azar',y:exp,ref:1}],i=>`Más de ${K[i]} sorteos sin ganador: ${obs[i]}% de las sequías (azar ${exp[i]}%)`);});
free('cartones',(e,a)=>{el(e,'p','Estimación muy gruesa: supone cartones elegidos al azar. Cartones por sorteo ≈ ganadores promedio × 4.457.400.','kn-sub');
  table(e,['Tipo','Ganadores por sorteo','Cartones por sorteo (aprox.)','Rango 95%'],byType(a).map(([n,x])=>{const k=d3.sum(x,r=>r.w), m=x.length, f=v=>(v*TOTAL/m/1000).toFixed(0)+' mil'; return [n,(k/m).toFixed(3),f(k),`${f(Math.max(0,k-1.96*Math.sqrt(k)))} a ${f(k+1.96*Math.sqrt(k)+1.92)}`];}));});
draw('permuta',(e,x)=>{const y=x.map(r=>r.w>0?1:0), n=y.length, tb=(n-1)/2, S=5000; if(d3.sum(y)<5){el(e,'p','Muy pocos ganadores.','kn-sub');return;}
  const st=a=>{let s=0; for(let i=0;i<n;i++) if(a[i]) s+=i-tb; return s;}, obs=st(y);
  const p=cache('perm',()=>{const r=rng(5), a=y.slice(); let k=0; for(let s=0;s<S;s++){for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1)); const t=a[i];a[i]=a[j];a[j]=t;} if(Math.abs(st(a))>=Math.abs(obs)) k++;} return (k+1)/(S+1);});
  el(e,'p',`Se barajó ${S} veces el orden de los sorteos. ${pct(p)} de las barajadas muestran una tendencia igual o más fuerte que la real (p = ${fp(p)}).`); e.lastChild.appendChild(document.createTextNode(' ')); e.lastChild.appendChild(light(p<.05?1:0));});

/* ----- sorteos ----- */
const sorted=r=>r.n.slice().sort((a,b)=>a-b);
free('buscar',(e,a)=>{const q=($('.kn-q')?.value||'').match(/\d+/g)?.map(Number).filter(v=>v>=1&&v<=25)||[], s=+($('.kn-qs')?.value||0), f=$('.kn-qf')?.value, ft=f?f.split('-').reverse().join('-'):'';
  const d=inPer(a).filter(r=>r.c===cat&&(!s||r.s===s)&&(!ft||r.f===ft)&&q.every(v=>r.n.includes(v))).reverse();
  el(e,'p',`${d.length} sorteos de ${cat}. Se muestran hasta 40.`,'kn-sub'); table(e,['Sorteo','Fecha','Ganadores','Números'],d.slice(0,40).map(r=>[r.s,r.f,r.w,sorted(r).join(' ')]));});
free('parecidos',(e,a)=>{const d=cache('near',()=>{const m=a.map(r=>r.n.reduce((s,v)=>s|1<<(v-1),0)), pc=v=>{v-=v>>1&0x55555555; v=(v&0x33333333)+(v>>2&0x33333333); return ((v+(v>>4)&0x0f0f0f0f)*0x01010101)>>>24;}; const out=[], hist=new Array(15).fill(0); for(let i=0;i<a.length;i++) for(let j=i+1;j<a.length;j++){const k=pc(m[i]&m[j]); hist[k]++; if(k>=13) out.push([k,a[i],a[j]]);} return {out:out.sort((p,q)=>q[0]-p[0]||q[2].s-p[2].s),hist};});
  const pairs=a.length*(a.length-1)/2; table(e,['Números en común','Pares de resultados','Esperados por azar'],[14,13,12].map(k=>[k,d.hist[k],(pairs*C(14,k)*C(11,14-k)/C(25,14)).toFixed(1)]));
  table(e,['Coinciden','Resultado A','Resultado B'],d.out.slice(0,8).map(([k,p,q])=>[k,`${p.s} ${p.c} (${p.f})`,`${q.s} ${q.c} (${q.f})`]));
  el(e,'p','Compara todos los resultados de todos los tipos, sin filtros.','kn-sub');});
free('cobertura',(e,a)=>{const u=new Set(a.map(r=>sorted(r).join())).size, pr=1-Math.exp(-a.length*(a.length-1)/(2*TOTAL));
  table(e,['Medida','Valor'],[['Resultados guardados',a.length],['Combinaciones distintas',u],['Parte del total posible (4.457.400)',pct(u/TOTAL,3)],['Repeticiones exactas observadas',a.length-u],['Probabilidad de ver al menos una repetición',pct(pr)]]);});
free('similitud',(e,a)=>{const by=d3.group(inPer(a),r=>r.s), acc=new Map(); by.forEach(l=>{const k=l.find(r=>r.c==='Kino'); if(!k) return; l.forEach(r=>{if(r===k) return; const v=acc.get(r.c)||[]; v.push(r.n.filter(n=>k.n.includes(n)).length); acc.set(r.c,v);});});
  table(e,['Comparado con Kino','Fechas','Números en común (promedio)','Veredicto'],[...acc].map(([c,v])=>{const z=(d3.mean(v)-14*P)/Math.sqrt(HV/v.length); return [c,v.length,d3.mean(v).toFixed(2),light(pz(z)*acc.size<.05?2:pz(z)<.05?1:0)];})); el(e,'p','Por azar, dos sorteos comparten en promedio 7,84 números.','kn-sub');});
free('tiposh',(e,a)=>{const l=byType(a), pool=l.flatMap(d=>d[1]), cp=count(pool); let s=0; l.forEach(([,x])=>{const c=count(x); N.forEach(k=>{const ex=cp[k]*x.length/pool.length; if(ex) s+=(c[k]-ex)**2/ex;});});
  const p=chiP(s*24/11,24*(l.length-1)); const q=el(e,'p',`Comparando los ${l.length} tipos de sorteo entre sí: p = ${fp(p)}. ${p<.05?'Las frecuencias difieren más de lo habitual.':'No hay diferencias entre tipos más allá del azar.'} `); q.appendChild(light(p<.05?1:0));});
draw('grupos',(e,x)=>{const m=cache('km',()=>{const run=data=>{const r=rng(3), V=data.map(n=>N.map(k=>n.includes(k)?1:0)), d2=(a,b)=>{let s=0; for(let i=0;i<25;i++) s+=(a[i]-b[i])**2; return s;}; let cen=d3.range(4).map(()=>V[Math.floor(r()*V.length)].slice()), lab=[];
      for(let it=0;it<20;it++){lab=V.map(v=>d3.minIndex(cen,c=>d2(v,c))); cen=cen.map((c,j)=>{const g=V.filter((_,i)=>lab[i]===j); return g.length?N.map((_,q)=>d3.mean(g,v=>v[q])):c;});}
      return {cen,size:cen.map((_,j)=>lab.filter(l=>l===j).length),inertia:d3.sum(V,(v,i)=>d2(v,cen[lab[i]]))/V.length};};
    const real=run(x.map(r=>r.n)), r=rng(99), sim=d3.range(5).map(()=>run(x.map(()=>deal(r))).inertia); return {real,sim:d3.mean(sim),lo:d3.min(sim)};});
  table(e,['Grupo','Sorteos','Números que lo caracterizan'],m.real.cen.map((c,j)=>[j+1,m.real.size[j],N.slice().sort((a,b)=>c[b-1]-c[a-1]).slice(0,6).join(' · ')]));
  el(e,'p',`Dispersión dentro de los grupos: ${m.real.inertia.toFixed(2)} con datos reales y ${m.sim.toFixed(2)} con datos inventados al azar. Valores parecidos indican que los grupos son artificiales.`,'kn-sub');});
free('ficha',(e,a)=>{const x=sel(); if(!x){wait(e);return;} const c=count(x), r=ranked(c), l=lateness(x).find(d=>d.n===num), y=bin(x,num), m=markov(y), last=x.filter(d=>d.n.includes(num)).at(-1);
  const comp=N.filter(k=>k!==num).map(k=>[k,x.filter(d=>d.n.includes(num)&&d.n.includes(k)).length]).sort((p,q)=>q[1]-p[1]);
  table(e,[`Número ${num} en ${cat}`,''],[['Veces que salió',`${c[num]} de ${x.length} (${pct(c[num]/x.length)})`],['Lugar en el ranking',`${r.indexOf(num)+1} de 25`],['Última vez',last?`${last.f} (sorteo ${last.s})`:'—'],['Sorteos sin salir',l.run],['Mayor sequía',l.max],['Sale tras haber salido',pct(m.p1)],['Sale tras no haber salido',pct(m.p0)],['Mejores compañeros',comp.slice(0,5).map(d=>d[0]).join(' · ')]]);});

/* ----- mis cartones ----- */
const store={get(k){try{return JSON.parse(localStorage.getItem('kino-'+k))||store.m[k]||[];}catch(e){return store.m[k]||[];}},set(k,v){store.m[k]=v; try{localStorage.setItem('kino-'+k,JSON.stringify(v));}catch(e){}},m:{}};
const del=(k,i,names_)=>{const b=document.createElement('button'); b.type='button'; b.className='kn-btn'; b.textContent='Quitar'; b.onclick=()=>{const v=store.get(k); v.splice(i,1); store.set(k,v); names_.forEach(n=>dash.draw(n));}; return b;};
free('mios',(e,a)=>{const v=store.get('cartones'); if(!v.length){el(e,'p','Aún no tienes cartones guardados. Arma uno en «Prueba tu combinación» y pulsa «Guardar cartón».','kn-sub');return;}
  table(e,['Cartón','Mejor resultado','Veces con 10 o más','Últimos 6 resultados (aciertos)',''],v.map((c,i)=>{const h=a.map(r=>r.n.filter(n=>c.includes(n)).length); return [c.join(' '),d3.max(h),h.filter(k=>k>=10).length,a.slice(-6).map((r,j)=>`${r.s}: ${h[h.length-6+j]}`).join(' · '),del('cartones',i,['mios'])];}));});
free('exactas',(e)=>{const k=[14,13,12,11,10]; table(e,['Aciertos','Probabilidad por sorteo','Es decir, 1 en'],k.map(v=>{const p=C(14,v)*C(11,14-v)/C(25,14); return [v,(100*p).toPrecision(3)+'%',Math.round(1/p).toLocaleString('es-CL')];}));});
free('ensorteos',(e)=>{const n=Math.max(1,+($('.kn-nsort')?.value||156));
  table(e,['Acertar',`Al menos una vez en ${n} sorteos`],[14,13,12,11,10].map(v=>{let p=0; for(let k=v;k<=14;k++) p+=C(14,k)*C(11,14-k)/C(25,14); const q=-Math.expm1(n*Math.log1p(-p)); return [v+' o más',q<.001?q.toExponential(1):pct(q)];})); el(e,'p','Jugando un cartón por sorteo, una sola categoría. Tres sorteos por semana son unos 156 al año.','kn-sub');});
free('bitacora',(e)=>{const v=store.get('gastos'), g=d3.sum(v,d=>d.g), w=d3.sum(v,d=>d.p); el(e,'p',`Gastado: $${g.toLocaleString('es-CL')} · Ganado: $${w.toLocaleString('es-CL')} · Balance: ${w-g<0?'−':''}$${Math.abs(w-g).toLocaleString('es-CL')}`);
  if(v.length) table(e,['Fecha','Gastado','Ganado',''],v.map((d,i)=>[d.f,'$'+d.g.toLocaleString('es-CL'),'$'+d.p.toLocaleString('es-CL'),del('gastos',i,['bitacora'])]));});
free('hipotesis',(e,a)=>{const v=store.get('hip'); if(!v.length){el(e,'p','Sin hipótesis anotadas.','kn-sub');return;}
  table(e,['Anotada','Hipótesis','Sorteos nuevos','Resultado',''],v.map((h,i)=>{const x=a.filter(r=>r.c===h.c&&r.s>h.s), k=x.filter(r=>r.n.includes(h.n)).length; let res='Faltan sorteos (mínimo 20)'; if(x.length>=20){const z=(k/x.length-P)/Math.sqrt(P*(1-P)/x.length)*(h.d==='mas'?1:-1), p=erfc(z/Math.SQRT2)/2; res=`Salió ${pct(k/x.length)} (p = ${fp(p)}): ${p<.05?'se cumplió con fuerza':z>0?'va en esa dirección, sin ser concluyente':'no se cumplió'}`;} return [h.f,`El ${h.n} saldrá ${h.d==='mas'?'más':'menos'} de 56% en ${h.c}`,x.length,res,del('hip',i,['hipotesis'])];}));});

/* ----- aprender ----- */
draw('falacia',(e,x)=>{const ks=[0,1,2,3,4,5], hit=ks.map(()=>0), tot=ks.map(()=>0); N.forEach(n=>{let run=0; x.forEach((r,i)=>{const y=r.n.includes(n); if(i>0){const k=Math.min(5,run); tot[k]++; if(y) hit[k]++;} run=y?0:run+1;});});
  table(e,['Sorteos seguidos sin salir','Casos','Salió en el siguiente'],ks.map(k=>[k===5?'5 o más':k,tot[k],tot[k]?pct(hit[k]/tot[k]):'—'])); el(e,'p','Si un número atrasado «debiera salir», la última columna subiría. Lo esperado es 56% en todas las filas.','kn-sub');});
draw('regresion',(e,x)=>{const c=new Array(26).fill(0), hi=[], lo=[], lab=[]; x.forEach((r,i)=>{r.n.forEach(n=>c[n]++); if(i>=9){hi.push(+(100*d3.max(c.slice(1))/(i+1)).toFixed(1)); lo.push(+(100*d3.min(c.slice(1))/(i+1)).toFixed(1)); lab.push(String(i+1));}}); if(lab.length<3){el(e,'p','Faltan sorteos.','kn-sub');return;}
  lines(e,lab,[{name:'Número más repetido',y:hi},{name:'Número menos repetido',y:lo,c:1},{name:'56%',y:lab.map(()=>56),ref:1}],i=>`Con ${lab[i]} sorteos: entre ${lo[i]}% y ${hi[i]}%`); el(e,'p','Los extremos se juntan hacia 56% a medida que hay más sorteos, sin que nadie «compense» nada.','kn-sub');});
let juego={real:null,ok:0,tot:0,msg:''};
function nuevoJuego(){const x=sel(); if(!x||x.length<12) return; const i=Math.floor(Math.random()*(x.length-10)), r=rng(Math.floor(Math.random()*1e9)); juego.a=x.slice(i,i+10).map(sorted); juego.b=d3.range(10).map(()=>deal(r)); juego.real=Math.random()<.5?0:1; if(juego.real===1){const t=juego.a; juego.a=juego.b; juego.b=t;} juego.msg='';}
draw('juego',(e)=>{if(juego.real==null) nuevoJuego(); if(juego.real==null) return; const g=el(e,'div',null,'kn-grid'); [['A',juego.a],['B',juego.b]].forEach(([n,l])=>{const d=el(g,'div'); el(d,'strong','Grupo '+n); l.forEach(c=>el(d,'div',c.join(' '),'kn-mono'));}); el(e,'p',juego.msg||'¿Cuál grupo es de sorteos reales?'); el(e,'p',`Aciertos: ${juego.ok} de ${juego.tot}. Adivinando al azar se acierta la mitad.`,'kn-sub');});

/* ----- datos ----- */
free('auditoria',(e,a)=>{const s=[...new Set(a.map(r=>r.s))].sort((p,q)=>p-q), bad=a.filter(r=>new Set(r.n).size!==14||r.n.some(v=>v<1||v>25)).length, dup=a.length-new Set(a.map(r=>r.s+'|'+r.c)).size, hue=s.at(-1)-s[0]+1-s.length;
  const dt=[...new Map(a.map(r=>[r.s,r.t]))].sort((p,q)=>p[0]-q[0]), ord=dt.filter((d,i)=>i&&d[1]<=dt[i-1][1]).length, big=d3.max(dt.slice(1),(d,i)=>(d[1]-dt[i][1])/864e5);
  const ok=v=>v?`${v} ✗`:'Ninguno ✓';
  table(e,['Revisión','Resultado'],[['Filas',a.length],['Sorteos',`${s.length} (del ${s[0]} al ${s.at(-1)})`],['Sorteos faltantes en la numeración',ok(hue)],['Filas sin 14 números distintos entre 1 y 25',ok(bad)],['Sorteo y tipo duplicados',ok(dup)],['Fechas fuera de orden',ok(ord)],['Mayor intervalo entre sorteos',`${big} días`],['Último sorteo cargado',`${s.at(-1)}, ${a.at(-1).f}`]]);});

/* ----- controles ----- */
function redraw(){document.querySelectorAll(`.kn-tab[data-tab="${tab}"] [data-draw]`).forEach(n=>dash.draw(n.dataset.draw));}
const tabs=[...document.querySelectorAll('.kn-tabbtn')];
tabs.forEach(b=>b.onclick=()=>{tab=b.dataset.t; tabs.forEach(o=>o.setAttribute('aria-pressed',o===b)); document.querySelectorAll('.kn-tab').forEach(s=>s.hidden=s.dataset.tab!==tab); redraw();});
const on=(s,ev,f)=>document.querySelectorAll(s).forEach(n=>n.addEventListener(ev,f));
on('.kn-simple-t','change',ev=>{$('.kn').classList.toggle('kn-simple',ev.target.checked);});
on('.kn-num-s','change',ev=>{num=+ev.target.value; document.querySelectorAll('.kn-num-s').forEach(s=>s.value=num); redraw();});
on('.kn-corte','change',()=>dash.draw('antesdesp'));
on('.kn-q,.kn-qs,.kn-qf','input',()=>dash.draw('buscar'));
on('.kn-nsort','input',()=>dash.draw('ensorteos'));
on('.kn-save','click',()=>{if(picked.size!==14) return; const v=store.get('cartones'), c=[...picked].sort((a,b)=>a-b); if(!v.some(o=>o.join()===c.join())){v.push(c); store.set('cartones',v);} dash.draw('mios');});
on('.kn-addg','click',()=>{const g=+$('.kn-g').value||0, p=+$('.kn-p').value||0; if(!g&&!p) return; const v=store.get('gastos'); v.push({f:new Date().toLocaleDateString('es-CL'),g,p}); store.set('gastos',v); $('.kn-g').value=''; $('.kn-p').value=''; dash.draw('bitacora');});
on('.kn-addh','click',()=>{const a=rows(); if(!a) return; const v=store.get('hip'); v.push({f:new Date().toLocaleDateString('es-CL'),n:+$('.kn-hn').value,d:$('.kn-hd').value,c:cat,s:d3.max(a,r=>r.s)}); store.set('hip',v); dash.draw('hipotesis');});
on('.kn-ja','click',ev=>{if(juego.real==null||juego.msg) return; const k=+ev.target.dataset.g; juego.tot++; if(k===juego.real) juego.ok++; juego.msg=(k===juego.real?'Correcto. ':'No. ')+`El grupo real era el ${juego.real?'B':'A'}.`; dash.draw('juego');});
on('.kn-jn','click',()=>{nuevoJuego(); dash.draw('juego');});
