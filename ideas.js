/* ===== ideas 61 a 120 ===== */
const nf=v=>Math.round(v).toLocaleString('es-CL');
const media=a=>a.length?d3.mean(a):0;
const orden=r=>r.n.slice().sort((a,b)=>a-b);
const mascara=ns=>ns.reduce((s,v)=>s|1<<(v-1),0);
const bits=v=>{v-=v>>1&0x55555555; v=(v&0x33333333)+(v>>2&0x33333333); return((v+(v>>4)&0x0f0f0f0f)*0x01010101)>>>24;};
const prob=k=>C(14,k)*C(11,14-k)/TOTAL;
const alMenos=k=>d3.sum(d3.range(k,15),prob);
const bh=l=>{const s=l.slice().sort((a,b)=>a.p-b.p), m=s.length; let min=1; for(let i=m-1;i>=0;i--){min=Math.min(min,s[i].p*m/(i+1)); s[i].q=min;} return s;};
const nota=(e,t)=>el(e,'p',t,'kn-sub');
const veredicto=(p,m=1)=>light(p*m<.05?2:p<.05?1:0);
const opciones=(a,sel_)=>a.map(([v,t])=>`<option value="${v}"${v==sel_?' selected':''}>${t}</option>`).join('');
const numeros=(id,s=1)=>`<label>Número <select class="dash-select ${id}" aria-label="Número">${opciones(N.map(n=>[n,n]),s)}</select></label>`;
const campo=(cls,txt,val,extra='')=>`<label>${txt} <input type="number" class="kn-btn ${cls}" value="${val}" ${extra}></label>`;
const boton=(cls,txt)=>`<button type="button" class="kn-btn ${cls}">${txt}</button>`;
const val=(s,d=0)=>{const n=$(s); if(!n||n.value==='') return d; const v=+n.value; return Number.isFinite(v)?v:d;};

function pestana(k,titulo){
  let t=document.querySelector(`.kn-tab[data-tab="${k}"]`); if(t) return t;
  const b=document.createElement('button'); b.type='button'; b.className='kn-btn kn-tabbtn'; b.dataset.t=k; b.textContent=titulo; b.setAttribute('aria-pressed','false');
  document.querySelector('.kn-tabbtn').parentNode.appendChild(b);
  const u=[...document.querySelectorAll('.kn-tab')].at(-1); t=document.createElement('div'); t.className='kn-tab'; t.dataset.tab=k; t.hidden=true; u.after(t);
  b.onclick=()=>{tab=k; document.querySelectorAll('.kn-tabbtn').forEach(o=>o.setAttribute('aria-pressed',o===b)); document.querySelectorAll('.kn-tab').forEach(s=>s.hidden=s.dataset.tab!==k); redraw(); guardarVista();};
  return t;
}
/* tarjeta nueva: con tipo y período elegidos (porTipo) o con todos los resultados */
function tarjeta(k,titulo,id,how,fn,{controles='',porTipo=true,pesado=false,exp=false,al={}}={}){
  const s=document.createElement('section'); s.className='kn-card'+(exp?' kn-exp':''); s.id=id;
  el(s,'h2',titulo,'kn-h2'); const d=el(s,'details',null,'kn-how'); el(d,'summary','Cómo leerlo'); el(d,'p',how);
  if(controles){const c=el(s,'div',null,'kn-bar'); c.innerHTML=controles; c.querySelectorAll('input,select').forEach(n=>n.addEventListener('input',()=>dash.draw(id)));}
  const out=el(s,'div'); out.dataset.draw=id; out.dataset.source='kino'; pestana(k).appendChild(s);
  Object.entries(al).forEach(([sel_,f])=>s.querySelector(sel_).addEventListener('click',f));
  let pedido=false;
  const cuerpo=pesado?(e,a)=>{ if(!pedido){const b=el(e,'button','Calcular','kn-btn'); b.type='button'; b.onclick=()=>{pedido=true; e.textContent='Calculando…'; setTimeout(()=>{dash.draw(id); pedido=false;},30);}; return;} fn(e,a); }:fn;
  (porTipo?draw:free)(id,cuerpo);
}
const simular=(x,r)=>x.map(d=>({...d,n:deal(r)}));

/* ---------- azar más exigente ---------- */
const parejasDe=x=>cache('pares300',()=>{const q=14*13/(25*24), ex=x.length*q, sd=Math.sqrt(x.length*q*(1-q)), m=x.map(r=>mascara(r.n)), out=[];
  for(let i=0;i<25;i++) for(let j=i+1;j<25;j++){const b=1<<i|1<<j; let v=0; for(const s of m) if((s&b)===b) v++; out.push({a:[i+1,j+1],v,z:(v-ex)/sd,p:pz((v-ex)/sd),ex});} return bh(out);});
tarjeta('azar','Las 300 parejas a prueba','parejas','Cada pareja se compara con lo esperado. «p corregido» descuenta que se hicieron 300 pruebas.',(e,x)=>{const d=parejasDe(x);
  el(e,'p',`${d.filter(v=>v.p<.05).length} de 300 bajan de p 0.05 (por azar se esperan cerca de 15); ${d.filter(v=>v.q<.05).length} resisten la corrección.`);
  table(e,['Pareja','Veces','Esperado','p','p corregido'],d.slice(0,6).map(v=>[v.a.join(' · '),v.v,v.ex.toFixed(0),fp(v.p),fp(v.q)]));});
function maxTrio(mascaras){const c=new Uint16Array(25*25*25); let max=0, cual=0; const idx=[]; for(const s of mascaras){let n=0; for(let i=0;i<25;i++) if(s>>i&1) idx[n++]=i; for(let a=0;a<n;a++) for(let b=a+1;b<n;b++) for(let d=b+1;d<n;d++){const k=idx[a]*625+idx[b]*25+idx[d], v=++c[k]; if(v>max){max=v; cual=k;}}} return {max,trio:[Math.floor(cual/625)+1,Math.floor(cual/25)%25+1,cual%25+1]};}
tarjeta('azar','Los 2.300 tríos a prueba','trios300','Compara el trío más repetido con el trío más repetido de 200 historias inventadas.',(e,x)=>{const real=maxTrio(x.map(r=>mascara(r.n))), r=rng(21), S=200;
  const sim=d3.range(S).map(()=>maxTrio(x.map(()=>mascara(deal(r)))).max).sort(d3.ascending), p=(sim.filter(v=>v>=real.max).length+1)/(S+1);
  table(e,['Medida','Valor'],[['Trío más repetido',real.trio.join(' · ')],['Veces',real.max],['Máximo en historias inventadas (95%)',`${d3.quantileSorted(sim,.025).toFixed(0)} a ${d3.quantileSorted(sim,.975).toFixed(0)}`],['p',fp(p)]]); e.appendChild(veredicto(p));},{pesado:true});
tarjeta('azar','Coincidencias a distancia','distancia','Números en común entre un sorteo y el que ocurrió 1 a 10 fechas después. Por azar son 7.84.',(e,x)=>{const m=x.map(r=>mascara(r.n));
  table(e,['Separación','Promedio en común','p','Con 10 pruebas'],d3.range(1,11).filter(l=>x.length-l>10).map(l=>{const v=d3.range(l,x.length).map(i=>bits(m[i]&m[i-l])), z=(media(v)-14*P)/Math.sqrt(HV/v.length); return [l,media(v).toFixed(3),fp(pz(z)),veredicto(pz(z),10)];}));});
const cdfTodos=t=>d3.sum(d3.range(0,26),j=>{const q=j>11?0:C(25-j,14)/TOTAL; return (j%2?-1:1)*C(25,j)*(q?q**t:(t===0?1:0));});
tarjeta('azar','Cuánto tardan en salir los 25','coleccion','El «problema del coleccionista»: cuántos sorteos seguidos hacen falta para ver los 25 números.',(e,x)=>{const t=[]; let vistos=0, n=0;
  x.forEach(r=>{vistos|=mascara(r.n); n++; if(vistos===(1<<25)-1){t.push(n); vistos=0; n=0;}});
  const cat_=[[2,2],[3,3],[4,4],[5,5],[6,6],[7,8],[9,99]], esp=cat_.map(([a,b])=>cdfTodos(Math.min(b,60))-cdfTodos(a-1));
  table(e,['Sorteos necesarios','Veces observadas','Esperadas'],cat_.map(([a,b],i)=>[b>=99?`${a} o más`:a===b?a:`${a} a ${b}`,t.filter(v=>v>=a&&v<=b).length,(esp[i]*t.length).toFixed(1)]));
  nota(e,`Promedio observado: ${media(t).toFixed(2)} sorteos. Teórico: ${d3.sum(d3.range(0,60),k=>1-cdfTodos(k)).toFixed(2)}.`);});
async function comprimido(x){const b=new Uint8Array(x.length*4); x.forEach((r,i)=>{const m=mascara(r.n); for(let k=0;k<4;k++) b[i*4+k]=m>>>(8*k)&255;}); const s=new Blob([b]).stream().pipeThrough(new CompressionStream('deflate')); return (await new Response(s).arrayBuffer()).byteLength;}
tarjeta('azar','Prueba de compresión','compresion','Si hubiera un patrón, el historial real se comprimiría bastante más que historias inventadas.',(e,x)=>{if(!window.CompressionStream){nota(e,'Este navegador no permite comprimir.');return;}
  const p=el(e,'p','Comprimiendo…'), r=rng(31); Promise.all([comprimido(x),...d3.range(40).map(()=>comprimido(simular(x,r)))]).then(([real,...s])=>{s.sort(d3.ascending); const pv=(s.filter(v=>v<=real).length+1)/(s.length+1);
    p.textContent=`Real: ${nf(real)} bytes. Inventadas: ${nf(s[0])} a ${nf(s.at(-1))} bytes. p = ${fp(pv)}. `; p.appendChild(veredicto(pv));});},{exp:true});
tarjeta('azar','Calibrar las alarmas','calibrar','Pasa las mismas 104 pruebas por 20 historias inventadas. Muestra cuántas alarmas salen cuando no hay nada.',(e,x)=>{const r=rng(41), c=l=>l.filter(d=>d.p<.05).length;
  const sim=d3.range(20).map(()=>bateria(simular(x,r))), real=battery(x), n=sim.map(c).sort(d3.ascending);
  table(e,['Medida','Tus datos','Historias inventadas'],[['Pruebas con p<0.05',c(real),`${n[0]} a ${n.at(-1)} (promedio ${media(n).toFixed(1)})`],['Que resisten la corrección',real.filter(d=>d.q<.05).length,`${sim.filter(l=>l.some(d=>d.q<.05)).length} de 20 historias tienen alguna`],['p más bajo',fp(real[0].p),fp(media(sim.map(l=>l[0].p)))+' en promedio']]);},{pesado:true});

/* ---------- sesgo ---------- */
const lB=(a,b)=>lgam(a)+lgam(b)-lgam(a+b);
const logE=(k,n)=>{const a=P*200,b=(1-P)*200; return lB(a+k,b+n-k)-lB(a,b)-k*Math.log(P)-(n-k)*Math.log(1-P);};
tarjeta('azar','Evidencia acumulada','evidencia','Un valor e: cuánto se ha acumulado contra «la bola es justa». Se puede mirar cada semana; solo sobre 500 (25 bolas × 20) sería llamativo.',(e,x)=>{const n=val('.kn-ev',1); let k=0; const v=x.map((r,i)=>{k+=r.n.includes(n)?1:0; return +(logE(k,i+1)/Math.LN10).toFixed(2);});
  lines(e,x.map(r=>r.f.slice(3)),[{name:'log10 e',y:v},{name:'alarma',y:x.map(()=>+Math.log10(500).toFixed(2)),ref:1},{name:'cero',y:x.map(()=>0),ref:1}],i=>`${x[i].f}: e = ${(10**v[i]).toPrecision(2)}`);
  const c=count(x); table(e,['Número','Valor e hoy'],N.map(i=>[i,Math.exp(logE(c[i],x.length))]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([i,v])=>[i,v.toFixed(2)]));},{controles:numeros('kn-ev')});
tarjeta('azar','Factor de Bayes','bayesf','Compara dos explicaciones: tómbola justa, o una bola (no se sabe cuál) con probabilidad distinta de 56%.',(e,x)=>{const c=count(x), bf=d3.sum(N,i=>Math.exp(logE(c[i],x.length)))/25;
  el(e,'p',bf<1?`Los datos son ${(1/bf).toFixed(1)} veces más probables con una tómbola justa.`:`Los datos son ${bf.toFixed(1)} veces más probables con una bola sesgada.`); nota(e,'Depende del tamaño de sesgo que se considere creíble (aquí, unos 3 puntos).');});
tarjeta('azar','Sesgo escondido','escondido','Inventa 200 historias donde una bola está cargada y cuenta cuántas veces las pruebas lo notan.',(e,x)=>{const b=val('.kn-bn',7), q=Math.min(.95,Math.max(.05,P+val('.kn-bd',4)/100)), r=rng(51), n=x.length; let chi=0, zz=0;
  for(let s=0;s<200;s++){const c=new Array(26).fill(0); for(let i=0;i<n;i++){const dentro=r()<q, a=N.filter(v=>v!==b), cuantos=dentro?13:14; for(let j=0;j<cuantos;j++){const k=j+Math.floor(r()*(24-j)); const t=a[j]; a[j]=a[k]; a[k]=t; c[a[j]]++;} if(dentro) c[b]++;}
    const ex=n*P; if(d3.sum(N,i=>(c[i]-ex)**2/ex)*24/11>36.4) chi++; if(pz((c[b]-ex)/Math.sqrt(n*P*(1-P)))*25<.05) zz++;}
  table(e,['Prueba','Detecta el sesgo en'],[['Chi cuadrado de los 25',pct(chi/200,0)],['La bola cargada, corrigiendo por 25',pct(zz/200,0)]]); nota(e,`Bola ${b} saliendo ${pct(q)} de las veces, con ${n} sorteos.`);},{controles:numeros('kn-bn',7)+campo('kn-bd','Puntos extra',4,'min="-20" max="20"'),pesado:true});
const extremos=x=>{const c=count(x); return N.map(i=>({i,d:c[i]/x.length-P})).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d));};
tarjeta('azar','Cuánto falta para decidir','decidir','Sorteos necesarios para confirmar (80% de las veces) la desviación más grande que se ve hoy, si fuera real.',(e,x)=>{
  table(e,['Número','Desviación hoy','Sorteos totales necesarios','Faltan','Años (3 por semana)'],extremos(x).slice(0,4).map(v=>{const n=Math.ceil((3.09+.84)**2*P*(1-P)/(v.d*v.d||1e-9)), f=Math.max(0,n-x.length); return [v.i,`${v.d>0?'+':''}${(100*v.d).toFixed(1)} puntos`,nf(n),nf(f),(f/156).toFixed(1)];})); nota(e,'La desviación más grande suele exagerar: parte de ella es suerte.');});
tarjeta('azar','¿Se replica en otros tipos?','replica','Toma las 4 desviaciones más grandes del tipo elegido y las busca en los demás tipos. Un sesgo de la tómbola debería repetirse.',(e,a)=>{const p=inPer(a), x=p.filter(r=>r.c===cat), otros=p.filter(r=>r.c!==cat); if(!x.length||!otros.length){nota(e,'Faltan datos.');return;}
  const c=count(otros); table(e,['Número',`En ${cat}`,'En los otros tipos','¿Mismo sentido y claro?'],extremos(x).slice(0,4).map(v=>{const d=c[v.i]/otros.length-P, z=d/Math.sqrt(P*(1-P)/otros.length); return [v.i,`${(100*v.d).toFixed(1)}`,`${(100*d).toFixed(1)}`,Math.sign(d)===Math.sign(v.d)&&pz(z)*4<.05?'Sí':'No'];})); nota(e,'Diferencias en puntos respecto de 56%.');},{porTipo:false});
tarjeta('azar','Descubrir y confirmar','confirmar','Elige lo más llamativo en la primera mitad y lo pone a prueba en la segunda, que no se miró.',(e,x)=>{const h=Math.floor(x.length/2), a=x.slice(0,h), b=x.slice(h); if(h<50){nota(e,'Faltan sorteos.');return;}
  const ca=count(a), cb=count(b); const top=N.map(i=>({i,d:ca[i]/a.length-P})).sort((m,n)=>Math.abs(n.d)-Math.abs(m.d)).slice(0,5);
  table(e,['Número','Primera mitad','Segunda mitad','p en la segunda','¿Se confirma?'],top.map(v=>{const d=cb[v.i]/b.length-P, z=d/Math.sqrt(P*(1-P)/b.length)*Math.sign(v.d), p=erfc(z/Math.SQRT2)/2; return [v.i,pct(v.d+P),pct(d+P),fp(p),p*5<.05?'Sí':'No'];}));});

/* ---------- matemática del azar ---------- */
const corr=(u,v)=>{const a=media(u),b=media(v); let s=0,x=0,y=0; u.forEach((q,i)=>{s+=(q-a)*(v[i]-b); x+=(q-a)**2; y+=(v[i]-b)**2;}); return x&&y?s/Math.sqrt(x*y):0;};
tarjeta('azar','Memoria en la suma y los impares','memoria','Correlación entre un sorteo y el siguiente. Cero es sin memoria.',(e,x)=>{const f=[['Suma',r=>d3.sum(r.n)],['Cantidad de impares',r=>r.n.filter(v=>v%2).length]];
  table(e,['Medida','Correlación','p','Veredicto'],f.map(([n,g])=>{const v=x.map(g), c=corr(v.slice(0,-1),v.slice(1)), p=pz(c*Math.sqrt(v.length-1)); return [n,c.toFixed(3),fp(p),veredicto(p,2)];}));});
tarjeta('azar','Información entre sorteos','informacion','Cuántos bits dice un sorteo sobre el siguiente, número a número. Sin memoria da muy cerca de cero.',(e,x)=>{const mi=y=>{const c=[0,0,0,0], n=y.length-1; for(let i=1;i<y.length;i++) c[2*y[i-1]+y[i]]++; let s=0; for(let a=0;a<2;a++) for(let b=0;b<2;b++){const p=c[2*a+b]/n; if(p) s+=p*Math.log2(p/(((c[2*a]+c[2*a+1])/n)*((c[b]+c[2+b])/n)));} return s;};
  const real=media(N.map(k=>mi(bin(x,k)))), r=rng(61), sim=d3.range(60).map(()=>{const s=simular(x,r); return media(N.map(k=>mi(bin(s,k))));}).sort(d3.ascending), p=(sim.filter(v=>v>=real).length+1)/61;
  table(e,['Medida','Bits'],[['Datos reales',real.toFixed(5)],['Inventados (promedio)',media(sim).toFixed(5)],['p',fp(p)]]);},{exp:true,pesado:true});
const distSuma=(()=>{let d=null; return()=>{if(d) return d; const w=d3.range(15).map(()=>new Float64Array(326)); w[0][0]=1; for(let n=1;n<=25;n++) for(let k=14;k>0;k--) for(let s=325;s>=n;s--) w[k][s]+=w[k-1][s-n]; return d=Array.from(w[14],v=>v/TOTAL);};})();
tarjeta('azar','Ajuste de la suma','ksuma','Compara la curva completa de sumas con la teórica. D es la mayor distancia entre ambas.',(e,x)=>{const t=distSuma(), o=new Array(326).fill(0); x.forEach(r=>o[d3.sum(r.n)]++); let a=0,b=0,D=0; const ks=[],yo=[],yt=[]; for(let s=105;s<=259;s++){a+=o[s]/x.length; b+=t[s]; D=Math.max(D,Math.abs(a-b)); ks.push(String(s)); yo.push(+(100*a).toFixed(1)); yt.push(+(100*b).toFixed(1));}
  const l=(Math.sqrt(x.length)+.12+.11/Math.sqrt(x.length))*D; let p=0; for(let j=1;j<100;j++) p+=2*(j%2?1:-1)*Math.exp(-2*j*j*l*l); p=Math.max(0,Math.min(1,p));
  lines(e,ks,[{name:'Observado',y:yo},{name:'Teórico',y:yt,ref:1}],i=>`Suma ≤ ${ks[i]}: ${yo[i]}% (teoría ${yt[i]}%)`,180); el(e,'p',`D = ${D.toFixed(3)}, p aproximado = ${fp(p)} `).appendChild(veredicto(p));});
tarjeta('aprender','Ley del arcoseno','arcoseno','Fracción del tiempo que cada número estuvo «arriba» de lo esperado. Con puro azar lo común es casi siempre arriba o casi siempre abajo, no mitad y mitad.',(e,x)=>{const f=N.map(k=>{let s=0,u=0; x.forEach(r=>{s+=(r.n.includes(k)?1:0)-P; if(s>0) u++;}); return u/x.length;});
  const q=a=>2/Math.PI*Math.asin(Math.sqrt(a)); table(e,['Tiempo arriba','Números observados','Esperados'],d3.range(5).map(i=>[`${20*i}% a ${20*i+20}%`,f.filter(v=>v>=i/5&&(v<(i+1)/5||i===4)).length,(25*(q((i+1)/5)-q(i/5))).toFixed(1)]));});
tarjeta('aprender','Récords esperados','records','Sequía más larga de cualquier número, comparada con la que produce el azar según cuántos sorteos se miran.',(e,x)=>{const hitos=[100,250,500,1000,2000,x.length].filter(v=>v<=x.length); const r=rng(71);
  const maxima=(s,n)=>{const run=new Array(26).fill(0); let m=0; for(let i=0;i<n;i++){const set=s(i); for(let k=1;k<=25;k++){if(set>>(k-1)&1) run[k]=0; else if(++run[k]>m) m=run[k];}} return m;};
  const m=x.map(d=>mascara(d.n)); table(e,['Primeros sorteos','Récord real','Récord por azar (95%)'],[...new Set(hitos)].map(n=>{const s=d3.range(200).map(()=>maxima(()=>mascara(deal(r)),n)).sort(d3.ascending); return [n,maxima(i=>m[i],n),`${d3.quantileSorted(s,.025).toFixed(0)} a ${d3.quantileSorted(s,.975).toFixed(0)}`];}));},{pesado:true});

/* ---------- ganadores ---------- */
const conGanador=l=>l.length?l.filter(r=>r.w>0).length/l.length:0;
const comparaTasa=(g,resto)=>{const n=g.length,m=resto.length; if(!n||!m) return 1; const a=conGanador(g),b=conGanador(resto),q=(a*n+b*m)/(n+m),se=Math.sqrt(q*(1-q)*(1/n+1/m)); return se?pz((a-b)/se):1;};
tarjeta('ganadores','Números populares','populares','Mucha gente juega fechas (números del 1 al 12). Si los sorteos con más números bajos tienen más ganadores, esas elecciones están repetidas. Con pocos ganadores, solo se vería un efecto grande.',(e,a)=>{const p=inPer(a), g=d=>d.n.filter(v=>v<=12).length;
  table(e,['Números de 1 a 12 en el sorteo','Sorteos','Con ganador','Ganadores por sorteo'],[[0,5],[6,7],[8,12]].map(([i,j])=>{const l=p.filter(d=>g(d)>=i&&g(d)<=j); return [i===0?'5 o menos':j===12?'8 o más':'6 o 7',l.length,pct(conGanador(l),2),l.length?media(l.map(d=>d.w)).toFixed(3):'—'];}));
  const si=p.filter(d=>d.w>0).map(g), no=p.filter(d=>!d.w).map(g); if(si.length>5){const z=(media(si)-media(no))/Math.sqrt(d3.variance(si)/si.length+d3.variance(no)/no.length); el(e,'p',`Promedio con ganador ${media(si).toFixed(2)}, sin ganador ${media(no).toFixed(2)}; p = ${fp(pz(z))} `).appendChild(veredicto(pz(z)));}},{porTipo:false});
tarjeta('ganadores','Ventas estimadas en el tiempo','ventas','Cartones por resultado, deducidos de los ganadores. Muy gruesa: mira el rango, no el punto.',(e,a)=>{const g=d3.groups(inPer(a),r=>`${r.y}-${+r.f.slice(3,5)<=6?1:2}`);
  table(e,['Semestre','Ganadores','Cartones por resultado (aprox.)','Rango 95%'],g.map(([k,l])=>{const s=d3.sum(l,r=>r.w), f=v=>nf(v*TOTAL/l.length/1000)+' mil'; return [k.replace('-1',' · 1.º').replace('-2',' · 2.º'),s,s?f(s):'sin dato',`${f(Math.max(0,s-1.96*Math.sqrt(s)))} a ${f(s+1.96*Math.sqrt(s)+1.92)}`];}));},{porTipo:false,exp:true});
tarjeta('ganadores','Efecto fecha en las ventas','fechas','Si en una época se venden más cartones, debería haber más resultados con ganador.',(e,a)=>{const p=inPer(a), dm=r=>[+r.f.slice(0,2),+r.f.slice(3,5)];
  const grupos=[['Fin y comienzo de mes',r=>{const [d]=dm(r); return d>=28||d<=2;}],['Fiestas Patrias (10 al 20 sep.)',r=>{const [d,m]=dm(r); return m===9&&d>=10&&d<=20;}],['Diciembre',r=>dm(r)[1]===12]];
  table(e,['Época','Resultados','Con ganador','Resto del año','p','Veredicto'],grupos.map(([n,f])=>{const g=p.filter(f), o=p.filter(r=>!f(r)), v=comparaTasa(g,o); return [n,g.length,pct(conGanador(g),2),pct(conGanador(o),2),fp(v),veredicto(v,3)];}));},{porTipo:false});
const tasas=a=>names(a).map(n=>{const l=a.filter(r=>r.c===n); return {n,l,p:conGanador(l.slice(-150)),ult:l.at(-1).s};});
tarjeta('ganadores','¿Habrá ganador?','habra','Según los últimos 150 sorteos de cada categoría vigente. No depende de los números que salgan hoy.',(e,a)=>{const u=d3.max(a,r=>r.s), v=tasas(a).filter(t=>t.ult===u);
  table(e,['Categoría','Probabilidad de al menos un ganador'],v.map(t=>[t.n,pct(t.p)])); el(e,'p',`Al menos una categoría con ganador en el próximo sorteo: ${pct(1-v.reduce((s,t)=>s*(1-t.p),1))} (suponiendo que son independientes).`);},{porTipo:false});
tarjeta('ganadores','Días con varios ganadores','varios','Cuántas categorías tuvieron ganador en la misma fecha, frente a lo esperado si fueran independientes.',(e,a)=>{const p=inPer(a), t=Object.fromEntries(names(p).map(n=>[n,conGanador(p.filter(r=>r.c===n))])), obs=[0,0,0,0], esp=[0,0,0,0];
  d3.group(p,r=>r.s).forEach(l=>{obs[Math.min(3,l.filter(r=>r.w>0).length)]++; let d=[1]; l.forEach(r=>{const q=t[r.c], n=new Array(d.length+1).fill(0); d.forEach((v,i)=>{n[i]+=v*(1-q); n[i+1]+=v*q;}); d=n;}); d.forEach((v,i)=>esp[Math.min(3,i)]+=v);});
  table(e,['Categorías con ganador','Fechas','Esperadas'],[0,1,2,3].map(i=>[i===3?'3 o más':i,obs[i],esp[i].toFixed(1)]));},{porTipo:false});
tarjeta('ganadores','¿Ventas muy variables?','dispersion','Si la varianza de ganadores supera bastante al promedio, las ventas cambian mucho entre sorteos (o varias personas juegan lo mismo).',(e,a)=>{const p=inPer(a);
  table(e,['Categoría','Varianza ÷ promedio','p','Veredicto'],names(p).map(n=>{const v=p.filter(r=>r.c===n).map(r=>r.w), m=media(v); if(v.length<30||!m) return [n,'—','—','—']; const q=d3.variance(v)/m, pv=chiP(q*(v.length-1),v.length-1); return [n,q.toFixed(2),fp(pv),veredicto(pv,9)];}));},{porTipo:false});
tarjeta('ganadores','Ganadores según el día','gdia','Proporción de resultados con ganador en cada día de sorteo.',(e,a)=>{const p=inPer(a), dia=r=>new Date(r.t).getUTCDay();
  table(e,['Día','Resultados','Con ganador','p frente al resto','Veredicto'],d3.groups(p,dia).filter(g=>g[1].length>=30).sort((x,y)=>x[0]-y[0]).map(([d,l])=>{const v=comparaTasa(l,p.filter(r=>dia(r)!==d)); return [DIAS[d],l.length,pct(conGanador(l),2),fp(v),veredicto(v,3)];}));},{porTipo:false});
tarjeta('ganadores','¿Gana quien repite el sorteo anterior?','repite','Si mucha gente jugara los números del sorteo anterior, los sorteos parecidos a él tendrían más ganadores.',(e,a)=>{const p=inPer(a), si=[], no=[]; names(p).forEach(n=>{const l=p.filter(r=>r.c===n); for(let i=1;i<l.length;i++) (l[i].w?si:no).push(bits(mascara(l[i].n)&mascara(l[i-1].n)));});
  if(si.length<6){nota(e,'Muy pocos ganadores.');return;} const z=(media(si)-media(no))/Math.sqrt(d3.variance(si)/si.length+d3.variance(no)/no.length);
  table(e,['Sorteos','Casos','Repetidos del anterior (promedio)'],[['Con ganador',si.length,media(si).toFixed(2)],['Sin ganador',no.length,media(no).toFixed(2)]]); el(e,'p',`p = ${fp(pz(z))} `).appendChild(veredicto(pz(z)));},{porTipo:false});
tarjeta('ganadores','Formas ganadoras','formas','Los últimos 12 sorteos con ganador del tipo elegido, dibujados en un cartón de 5×5.',(e,x)=>{const g=x.filter(r=>r.w>0).slice(-12).reverse(); if(!g.length){nota(e,'Sin ganadores en el período.');return;}
  const c=el(e,'div',null,'kn-formas'); g.forEach(r=>{const d=el(c,'figure'); const t=el(d,'div',null,'kn-mini'); N.forEach(k=>el(t,'span',null,r.n.includes(k)?'kn-si':'')); t.setAttribute('role','img'); t.setAttribute('aria-label',orden(r).join(' ')); el(d,'figcaption',`${r.s} · ${r.f}`,'kn-sub');});});
tarjeta('ganadores','Ganador tras una sequía','sequiav','Proporción con ganador según cuántos sorteos llevaba sin salir. Las sequías suben el pozo y pueden subir las ventas.',(e,a)=>{const p=inPer(a), cortes=[[0,9],[10,24],[25,49],[50,1e9]], g=cortes.map(()=>[]);
  names(p).forEach(n=>{let s=0; p.filter(r=>r.c===n).forEach(r=>{g[cortes.findIndex(([i,j])=>s>=i&&s<=j)].push(r); s=r.w?0:s+1;});});
  table(e,['Sorteos sin ganador antes','Casos','Con ganador'],cortes.map(([i,j],k)=>[j>1e8?`${i} o más`:`${i} a ${j}`,g[k].length,g[k].length?pct(conGanador(g[k]),2):'—']));},{porTipo:false});

/* ---------- tus cartones ---------- */
const miCarton=()=>picked.size===14?[...picked]:store.get('cartones')[0];
const sinCarton='Guarda un cartón o marca 14 números en «Prueba tu combinación».';
const PREMIOS=()=>[10,11,12,13,14].map(k=>val(`.kn-pr${k}`,0));
tarjeta('mios','Retorno real','retorno','No tenemos los montos de premios: escríbelos tú (míralos en loteria.cl). Muestra cuánto vuelve en promedio por cada cartón.',(e)=>{const precio=val('.kn-precio',0), pr=PREMIOS(), ev=d3.sum(pr,(v,i)=>v*prob(10+i));
  if(!precio||!pr.some(v=>v>0)){nota(e,'Escribe el precio del cartón y al menos un premio.');return;}
  table(e,['Aciertos','Premio','Aporte al promedio'],pr.map((v,i)=>[10+i,'$'+nf(v),'$'+nf(v*prob(10+i))])); el(e,'p',`Por cada $${nf(precio)} vuelven en promedio $${nf(ev)} (${pct(ev/precio)}).`); nota(e,'No descuenta que un premio grande se reparte si hay varios ganadores, ni las otras categorías.');},
  {porTipo:false,controles:campo('kn-precio','Precio $',1500,'min="0"')+[10,11,12,13,14].map(k=>campo(`kn-pr${k}`,`Premio ${k} $`,0,'min="0"')).join('')});
tarjeta('mios','Tu cartón contra 10.000','contra','Cuántas veces habrías logrado 11 o más, comparado con cartones elegidos al azar.',(e,x)=>{const c=miCarton(); if(!c){nota(e,sinCarton);return;}
  const h=x.map(r=>mascara(r.n)), puntos=m=>{let k=0; for(const s of h) if(bits(s&m)>=11) k++; return k;}, mio=puntos(mascara(c)), r=rng(81), s=d3.range(10000).map(()=>puntos(mascara(deal(r))));
  el(e,'p',`Tu cartón (${c.slice().sort((a,b)=>a-b).join(' ')}) logró 11 o más en ${mio} de ${x.length} sorteos. Supera a ${pct(s.filter(v=>v<mio).length/1e4,0)} de los cartones al azar y empata con ${pct(s.filter(v=>v===mio).length/1e4,0)}.`); nota(e,'Un percentil alto en el pasado no dice nada del futuro.');},{pesado:true});
tarjeta('mios','Casi ganaste','casi','Aciertos altos de tus cartones guardados frente a lo que da el azar, contando todos los resultados.',(e,a)=>{const v=store.get('cartones'); if(!v.length){nota(e,sinCarton);return;}
  table(e,['Cartón','11 (esperado)','12 (esperado)','13 (esperado)','14'],v.map(c=>{const h=a.map(r=>bits(mascara(r.n)&mascara(c))), n=k=>h.filter(q=>q===k).length; return [c.join(' '),...[11,12,13].map(k=>`${n(k)} (${(a.length*prob(k)).toFixed(1)})`),n(14)];}));},{porTipo:false});
tarjeta('mios','Simulador de tu año','anio','Juega un cartón por sorteo durante muchos años inventados, con los premios que escribiste en «Retorno real».',(e)=>{const precio=val('.kn-precio',0), pr=PREMIOS(), n=Math.min(1000,Math.max(1,val('.kn-ns',156))); if(!precio||!pr.some(v=>v>0)){nota(e,'Escribe el precio y al menos un premio en «Retorno real».');return;}
  const cum=[]; let s=0; for(let k=14;k>=10;k--){s+=prob(k); cum.push([s,pr[k-10]]);} const r=rng(91), res=d3.range(2000).map(()=>{let t=-precio*n; for(let i=0;i<n;i++){const u=r(); if(u<s) t+=cum.find(c=>u<c[0])[1];} return t;}).sort(d3.ascending);
  const f=v=>(v<0?'−':'')+'$'+nf(Math.abs(v)); table(e,['De 2.000 años simulados','Resultado'],[['Gastas en el año','$'+nf(precio*n)],['Año típico (mediana)',f(d3.quantileSorted(res,.5))],['Peor 5%',f(d3.quantileSorted(res,.05))],['Mejor 5%',f(d3.quantileSorted(res,.95))],['Años con pérdida',pct(res.filter(v=>v<0).length/2000)]]);},{porTipo:false,controles:campo('kn-ns','Sorteos al año',156,'min="1" max="1000"'),pesado:true});
tarjeta('mios','Solapamiento entre cartones','solapa','Dos cartones parecidos aciertan y fallan juntos, así que cubren menos.',(e)=>{const v=store.get('cartones'); if(v.length<2){nota(e,'Guarda al menos dos cartones.');return;}
  const m=v.map(mascara), pares=[]; m.forEach((a,i)=>m.slice(i+1).forEach((b,j)=>pares.push([i+1,i+j+2,bits(a&b)])));
  table(e,['Cartones','Números en común'],pares.slice(0,10).map(([i,j,k])=>[`${i} y ${j}`,k])); const r=rng(101); let alguno=0; const S=100000; for(let s=0;s<S;s++){const d=mascara(deal(r)); if(m.some(c=>bits(c&d)>=11)) alguno++;}
  el(e,'p',`Probabilidad de que al menos uno logre 11 o más: ${pct(alguno/S,2)}. Si no se pisaran sería cerca de ${pct(Math.min(1,v.length*alMenos(11)),2)}.`);},{porTipo:false,pesado:true});
function popularidad(c){const s=new Set(c); let p=c.filter(v=>v<=12).length/14*40; let linea=0; for(let i=0;i<5;i++){if([0,1,2,3,4].every(j=>s.has(i*5+j+1))) linea++; if([0,1,2,3,4].every(j=>s.has(j*5+i+1))) linea++;} let racha=0,m=0; for(let k=1;k<=25;k++){racha=s.has(k)?racha+1:0; m=Math.max(m,racha);} return Math.round(p+linea*12+Math.max(0,m-4)*6);}
tarjeta('mios','Cartón poco compartido','poco','Puntaje de popularidad supuesta: muchos números del 1 al 12, líneas completas y largas escaleras. Menor es mejor para no repartir; no cambia tu probabilidad de acertar. El puntaje es una regla práctica, no un dato medido.',(e)=>{const c=miCarton(); el(e,'p',c?`Tu cartón: ${popularidad(c)} puntos.`:sinCarton); if(popular.length){table(e,['Sugerencia','Puntaje'],[[popular.join(' '),popularidad(popular)]]);}},
  {porTipo:false,controles:boton('kn-sug','Sugerir uno'),al:{'.kn-sug':()=>{let mejor=null; for(let i=0;i<3000;i++){const c=deal(Math.random); if(!mejor||popularidad(c)<popularidad(mejor)) mejor=c;} popular=mejor; dash.draw('poco');}}});
let popular=[];
const mesHoy=()=>{const d=new Date(); return `${d.getMonth()+1}-${d.getFullYear()}`;};
tarjeta('mios','Límite de gasto','limite','Suma lo anotado este mes en la bitácora y lo compara con tu tope.',(e)=>{const t=$('.kn-tope'); if(t&&document.activeElement!==t&&!t.value) t.value=store.get('tope')[0]||''; const tope=val('.kn-tope',0); if(tope) store.set('tope',[tope]);
  const gastado=d3.sum(store.get('gastos').filter(d=>d.f.split(/[-/]/).slice(1).map(Number).join('-')===mesHoy()),d=>d.g);
  el(e,'p',tope?`Este mes: $${nf(gastado)} de $${nf(tope)}. ${gastado>tope?'■ Superaste tu tope.':gastado>=.8*tope?'▲ Estás cerca del tope.':'● Dentro del tope.'}`:`Este mes: $${nf(gastado)}. Escribe un tope para recibir avisos.`);},{porTipo:false,controles:campo('kn-tope','Tope mensual $','','min="0"')});

/* ---------- último sorteo y cambios ---------- */
tarjeta('resumen','Rareza del último sorteo','rareza','Percentil del último sorteo entre todos los del mismo tipo. Cerca de 0% o 100% es inusual.',(e,x)=>{const u=x.at(-1), cons=r=>{const s=orden(r); return s.filter((v,i)=>i&&v-s[i-1]===1).length;};
  const f=[['Suma',r=>d3.sum(r.n)],['Impares',r=>r.n.filter(v=>v%2).length],['Pares de consecutivos',cons],['Números del 1 al 12',r=>r.n.filter(v=>v<=12).length]];
  const filas=f.map(([n,g])=>{const v=g(u), t=x.map(g); return [n,v,pct((t.filter(q=>q<v).length+t.filter(q=>q===v).length/2)/t.length,0)];});
  if(x.length>1) filas.push(['Repetidos del anterior',bits(mascara(u.n)&mascara(x.at(-2).n)),'esperado 7.84']); table(e,['Medida',`Sorteo ${u.s}`,'Percentil'],filas);});
let visto=null;
tarjeta('resumen','Qué cambió','cambios','Sorteos agregados desde tu visita anterior en este navegador y cómo se movió el ranking.',(e,x)=>{const k='visto-'+cat; if(visto===null) visto={}; if(!(k in visto)){visto[k]=store.get(k)[0]||null; store.set(k,[x.at(-1).s]);}
  let desde=visto[k], n=desde?x.filter(r=>r.s>desde).length:0; const sin=!n; if(sin) n=Math.min(3,x.length-1); if(n<1) return;
  const antes=ranked(count(x.slice(0,-n))), ahora=ranked(count(x));
  nota(e,sin?`No hay sorteos nuevos desde tu última visita. Cambios de los últimos ${n}:`:`${n} sorteos nuevos desde el ${desde}:`);
  const mov=N.map(i=>[i,antes.indexOf(i)-ahora.indexOf(i)]).filter(v=>v[1]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,6);
  table(e,['Número','Lugares en el ranking'],mov.map(([i,d])=>[i,d>0?`sube ${d}`:`baja ${-d}`]));});

/* ---------- datos ---------- */
let verificacion=null;
fetch('data/verificacion.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null).then(v=>{verificacion=v||false; dash.draw('verifauto'); dash.draw('difs'); dash.draw('completa');});
tarjeta('datos','Verificación automática','verifauto','Cada vez que se actualiza, los datos se contrastan con data/segunda_fuente.csv.',(e)=>{const v=verificacion; if(!v){nota(e,v===false?'Ejecuta py verificar.py para crear el informe.':'Cargando…');return;}
  table(e,['Último control','Filas revisadas','Iguales','Con diferencias'],[[v.fecha,v.revisados,v.iguales,v.diferencias.length]]); nota(e,'La segunda fuente se completa a mano: no hay otra que se pueda descargar automáticamente. La cargada hoy es la muestra de 11 sorteos (loteria.cl y prensa).');},{porTipo:false});
tarjeta('datos','Diferencias entre fuentes','difs','Qué no coincidió, sorteo por sorteo. Queda guardado en data/verificacion.json.',(e)=>{const v=verificacion; if(!v){nota(e,'Sin informe.');return;} if(!v.diferencias.length){nota(e,'Sin diferencias.');return;}
  table(e,['Sorteo','Categoría','Falta en la fuente','Sobra en la fuente','Fuente incompleta'],v.diferencias.map(d=>[d.sorteo,d.categoria,d.faltan_en_fuente.join(' ')||'—',d.sobran_en_fuente.join(' ')||'—',d.fuente_incompleta?'Sí':'No']));},{porTipo:false});
tarjeta('datos','Revisión completa','completa','Cuánto del total ha sido contrastado. Para avanzar, agrega filas a data/segunda_fuente.csv.',(e,a)=>{const v=verificacion, n=v?v.revisados:0; el(e,'p',`${n} de ${a.length} filas contrastadas (${pct(n/a.length)}). Falta revisar ${nf(a.length-n)}.`); const b=el(e,'progress'); b.max=a.length; b.value=n; b.setAttribute('aria-label','Avance de la revisión');},{porTipo:false});
tarjeta('datos','Cambios de reglas','reglas','Desde y hasta cuándo aparece cada categoría en los datos.',(e,a)=>{const u=d3.max(a,r=>r.s); table(e,['Categoría','Primer sorteo','Último sorteo','Estado'],names(a).map(n=>{const l=a.filter(r=>r.c===n); return [n,`${l[0].s} · ${l[0].f}`,`${l.at(-1).s} · ${l.at(-1).f}`,l.at(-1).s===u?'Vigente':'Retirada'];}));},{porTipo:false});
tarjeta('datos','Actualizar y ampliar datos','botones','El botón trae los sorteos nuevos. Para sumar sorteos anteriores ejecuta py historia.py; para consultas, py basedatos.py.',(e)=>{const b=el(e,'button','Actualizar ahora','kn-btn'); b.type='button'; const m=el(e,'p','','kn-sub'); m.setAttribute('aria-live','polite');
  b.onclick=()=>{b.disabled=true; m.textContent='Buscando sorteos nuevos…'; fetch('actualizar',{method:'POST'}).then(async r=>{if(r.status===501||r.status===404) throw new Error('Abre el tablero con py servidor.py para usar este botón.'); const j=await r.json(); if(!r.ok) throw new Error(j.error); if(j.nuevos){m.textContent=`Se agregaron ${j.nuevos} sorteos. Recargando…`; setTimeout(()=>location.reload(),1200);} else m.textContent='No hay sorteos nuevos.';}).catch(x=>m.textContent='No se pudo actualizar: '+x.message).finally(()=>b.disabled=false);};},{porTipo:false});

/* ---------- modelo ---------- */
pestana('modelo','Modelo');
let informeModelo=null, anotadas=[];
Promise.all([fetch('data/modelo.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null),
  fetch('data/predicciones.csv',{cache:'no-store'}).then(r=>r.ok?r.text():'').catch(()=>'')]).then(([j,t])=>{informeModelo=j||false; anotadas=t.replace(/^\uFEFF/,'').trim().split(/\r?\n/).slice(1).map(l=>l.split(';')); dash.draw('modelo'); dash.draw('marcador');});
tarjeta('modelo','Números del modelo','modelo','Lo que propone el modelo entrenado. Para recalcular, ejecuta py modelo.py después de actualizar los datos.',(e,a)=>{const j=informeModelo; if(!j){nota(e,j===false?'Aún no hay resultado. En PowerShell, dentro de la carpeta quino, ejecuta: py modelo.py':'Cargando…');return;}
  el(e,'p',`Sorteo ${j.sorteo} (${j.fecha.split('-').reverse().join('-')}), ${j.modelo}:`); balls(el(e,'p'),j.numeros);
  if(d3.max(a,r=>r.s)>=j.sorteo) nota(e,'Ese sorteo ya se jugó. Ejecuta py modelo.py para el siguiente.');
  const x=j.examen; table(e,['Examen final','Resultado'],[['Sorteos que no vio',x.sorteos],['Aciertos promedio',x.promedio.toFixed(2)],['Al azar',`${x.azar} (normal entre ${x.azar_desde.toFixed(2)} y ${x.azar_hasta.toFixed(2)})`],['¿Le gana al azar?',x.promedio>x.azar_hasta?'En esta prueba sí; confírmalo con predicciones nuevas':'No']]);},{porTipo:false});
let grande=null;
fetch('data/modelo_grande.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{grande=j||false; dash.draw('tamanos');});
tarjeta('modelo','Más parámetros','tamanos','Compara redes cada vez más grandes. Si «vistos» sube y «nuevos» no, la red está memorizando. Se calcula con py modelo_grande.py.',(e)=>{const j=grande; if(!j){nota(e,j===false?'En PowerShell, dentro de la carpeta quino: py -m pip install numpy y luego py modelo_grande.py':'Cargando…');return;}
  table(e,['Parámetros','Aciertos en sorteos vistos','En sorteos nuevos'],j.tabla.map(f=>[nf(f.parametros),f.vistos.toFixed(2),f.nuevos.toFixed(2)])); nota(e,`Al azar: 7.84. Red grande para el sorteo ${j.sorteo}:`); balls(el(e,'p'),j.numeros);},{porTipo:false});
tarjeta('modelo','Marcador de predicciones','marcador','Cada predicción anotada frente a lo que salió. Es la prueba más limpia, porque se anota antes del sorteo.',(e,a)=>{if(!anotadas.length){nota(e,'Sin predicciones anotadas.');return;}
  const real=new Map(a.filter(r=>r.c==='Kino').map(r=>[r.s,r.n])), hechos=[]; table(e,['Sorteo','Modelo','Propuesta','Aciertos'],anotadas.slice().reverse().map(x=>{const n=x[3].split(' ').map(Number), r=real.get(+x[0]), h=r?n.filter(v=>r.includes(v)).length:null; if(h!=null) hechos.push(h); return [x[0],x[2],x[3],h==null?'Pendiente':h];}));
  if(hechos.length) el(e,'p',`Promedio: ${media(hechos).toFixed(2)} en ${hechos.length} sorteos (al azar, 7.84).`);},{porTipo:false});

/* ---------- comparar períodos ---------- */
tarjeta('tiempo','Comparar dos períodos','periodos','El mismo análisis en dos tramos, lado a lado. Usa el tipo elegido arriba.',(e,a)=>{const x=a.filter(r=>r.c===cat), años=[...new Set(x.map(r=>r.y))].sort(); const A=$('.kn-pa'), B=$('.kn-pb');
  if(A.options.length!==años.length){A.innerHTML=opciones(años.map(v=>[v,v]),años.at(-2)); B.innerHTML=opciones(años.map(v=>[v,v]),años.at(-1));}
  const res=y=>{const l=x.filter(r=>r.y===y); if(!l.length) return null; const c=count(l), rk=ranked(c), ex=l.length*P; return [l.length,rk.slice(0,5).join(' · '),rk.slice(-5).reverse().join(' · '),(d3.sum(N,i=>(c[i]-ex)**2/ex)*24/11).toFixed(1),media(l.map(r=>d3.sum(r.n))).toFixed(1),pct(conGanador(l),2)];};
  const u=res(A.value), v=res(B.value); if(!u||!v) return; table(e,['Medida',A.value,B.value],['Sorteos','Más repetidos','Menos repetidos','Chi cuadrado (límite 36.4)','Suma promedio','Con ganador'].map((n,i)=>[n,u[i],v[i]]));},
  {porTipo:false,controles:'<label>Período A <select class="dash-select kn-pa"></select></label><label>Período B <select class="dash-select kn-pb"></select></label>'});

/* ---------- juegos ---------- */
pestana('juegos','Juegos');
const marcas=(e,set,al)=>{const g=el(e,'div',null,'kn-55'); N.forEach(k=>{const b=el(g,'button',k,'kn-btn'); b.type='button'; b.setAttribute('aria-pressed',set.has(k)); b.onclick=()=>{set.has(k)?set.delete(k):set.size<14&&set.add(k); al();};});};
const mios=[], actual=new Set();
tarjeta('juegos','¿Puedes imitar el azar?','imitar','Inventa al menos 8 sorteos marcando 14 números cada vez. Las pruebas comparan los tuyos con sorteos de verdad.',(e)=>{marcas(e,actual,()=>dash.draw('imitar')); const g=el(e,'button',`Agregar sorteo (${actual.size}/14)`,'kn-btn'); g.type='button'; g.disabled=actual.size!==14; g.onclick=()=>{mios.push([...actual]); actual.clear(); dash.draw('imitar');};
  nota(e,`Llevas ${mios.length} sorteos inventados.`); if(mios.length<8) return;
  const rep=media(mios.slice(1).map((s,i)=>bits(mascara(s)&mascara(mios[i])))), cons=media(mios.map(s=>{const o=s.slice().sort((a,b)=>a-b); return o.filter((v,i)=>i&&v-o[i-1]===1).length;})), c=new Array(26).fill(0); mios.forEach(s=>s.forEach(k=>c[k]++)); const chi=d3.sum(N,k=>(c[k]-mios.length*P)**2/(mios.length*P))*24/11;
  const z1=(rep-14*P)/Math.sqrt(HV/(mios.length-1)), sdC=Math.sqrt(1.6/mios.length), z2=(cons-13*14/25)/sdC;
  table(e,['Señal','Tú','Azar','¿Te pillan?'],[['Repetidos del sorteo anterior',rep.toFixed(2),'7.84',Math.abs(z1)>1.96?'Sí':'No'],['Pares de consecutivos',cons.toFixed(2),'7.28',Math.abs(z2)>1.96?'Sí':'No'],['Desigualdad entre números (chi)',chi.toFixed(1),'bajo 36.4',chi>36.4?'Sí':'No']]);},{porTipo:false});
let adivina={mio:[],maq:[]};
tarjeta('juegos','Adivina el siguiente','adivina','Marca 14 números; se sortea una combinación nueva y compites contra una máquina que elige al azar.',(e)=>{marcas(e,adivina.set||(adivina.set=new Set()),()=>dash.draw('adivina')); const b=el(e,'button',`Sortear (${adivina.set.size}/14)`,'kn-btn'); b.type='button'; b.disabled=adivina.set.size!==14;
  b.onclick=()=>{const s=mascara(deal(Math.random)); adivina.mio.push(bits(mascara([...adivina.set])&s)); adivina.maq.push(bits(mascara(deal(Math.random))&s)); dash.draw('adivina');};
  if(adivina.mio.length) el(e,'p',`${adivina.mio.length} rondas. Última: tú ${adivina.mio.at(-1)}, máquina ${adivina.maq.at(-1)}. Promedio: tú ${media(adivina.mio).toFixed(2)}, máquina ${media(adivina.maq).toFixed(2)} (esperado 7.84).`);},{porTipo:false});
let tombola={c:new Array(26).fill(0),n:0,u:[],t:null};
tarjeta('juegos','Tómbola animada','tombola','Sorteos inventados uno tras otro. Mira cómo las barras se emparejan.',(e)=>{const b=el(e,'button',tombola.t?'Detener':'Echar a girar','kn-btn'); b.type='button'; const bolas=el(e,'p'), info=el(e,'p','','kn-sub'), g=el(e,'div',null,'kn-barras'); const barras=N.map(k=>{const f=el(g,'div'); el(f,'span',k); const i=el(f,'i'); const v=el(f,'small'); return [i,v];});
  const pintar=()=>{bolas.replaceChildren(); balls(bolas,tombola.u); info.textContent=`${tombola.n} sorteos inventados.`; barras.forEach(([i,v],j)=>{const q=tombola.n?tombola.c[j+1]/tombola.n:0; i.style.width=(q*100)+'%'; v.textContent=tombola.n?pct(q,0):'';});};
  const parar=()=>{clearInterval(tombola.t); tombola.t=null; b.textContent='Echar a girar';};
  b.onclick=()=>{if(tombola.t){parar();return;} b.textContent='Detener'; tombola.t=setInterval(()=>{if(!g.isConnected||g.closest('[hidden]')){parar();return;} tombola.u=deal(Math.random); tombola.n++; tombola.u.forEach(k=>tombola.c[k]++); pintar();},250);}; pintar();},{porTipo:false});
let caza=1;
tarjeta('juegos','Caza del patrón falso','caza','Estos sorteos son inventados. Aun así siempre aparece algo que parece un patrón.',(e,x)=>{const s=simular(x.slice(-200),rng(1000+caza)), c=count(s), r=ranked(c), l=lateness(s)[0], q=cache('caza'+caza,()=>{let m={v:0}; for(let i=1;i<=25;i++) for(let j=i+1;j<=25;j++){const v=s.filter(d=>d.n.includes(i)&&d.n.includes(j)).length; if(v>m.v) m={v,i,j};} return m;});
  const ul=el(e,'ul'); el(ul,'li',`El ${r[0]} salió ${c[r[0]]} veces y el ${r[24]} solo ${c[r[24]]}.`); el(ul,'li',`La pareja ${q.i} y ${q.j} apareció ${q.v} veces (esperado ${(s.length*14*13/600).toFixed(0)}).`); el(ul,'li',`El ${l.n} lleva ${l.run} sorteos sin salir y su récord fue ${d3.max(lateness(s),d=>d.max)}.`); nota(e,`Sobre ${s.length} sorteos inventados.`);},{controles:boton('kn-otra','Inventar otros'),al:{'.kn-otra':()=>{caza++; dash.draw('caza');}}});
const PREG=[['El 7 no sale hace 8 sorteos. ¿Qué probabilidad tiene en el próximo?',['Más de 56%','56%','Menos de 56%'],1,'La tómbola no tiene memoria.'],['¿Cuántos números suele repetir un sorteo del anterior?',['2 o 3','Cerca de 8','Ninguno'],1,'Con 14 de 25, lo normal es compartir 7.84.'],['¿Qué cartón es más probable?',['1 al 14','Uno desordenado','Son iguales'],2,'Todas las combinaciones valen 1 en 4.457.400.'],['Un número salió 30 veces más que otro en 900 sorteos. ¿Hay sesgo?',['Sí, claro','No necesariamente','Imposible saberlo nunca'],1,'Diferencias así aparecen por puro azar.'],['Si haces 100 pruebas sobre datos al azar, ¿cuántas dan p<0.05?',['Ninguna','Cerca de 5','Cerca de 50'],1,'Por eso se corrige por pruebas múltiples.']];
let quiz={i:0,ok:0,msg:''};
tarjeta('juegos','Preguntas de intuición','intuicion','Cinco preguntas cortas.',(e)=>{if(quiz.i>=PREG.length){el(e,'p',`Terminaste: ${quiz.ok} de ${PREG.length}.`); const b=el(e,'button','Repetir','kn-btn'); b.onclick=()=>{quiz={i:0,ok:0,msg:''}; dash.draw('intuicion');}; return;}
  const [t,o,c,porque]=PREG[quiz.i]; el(e,'p',t); const g=el(e,'div',null,'kn-bar'); o.forEach((v,k)=>{const b=el(g,'button',v,'kn-btn'); b.type='button'; b.disabled=!!quiz.msg; b.onclick=()=>{if(k===c) quiz.ok++; quiz.msg=(k===c?'Correcto. ':'No. ')+porque; dash.draw('intuicion');};});
  if(quiz.msg){el(e,'p',quiz.msg); const n=el(e,'button','Siguiente','kn-btn'); n.onclick=()=>{quiz.i++; quiz.msg=''; dash.draw('intuicion');};}},{porTipo:false});
let paso=0;
tarjeta('juegos','Recorrido guiado','recorrido','Lo principal en cinco pasos, con tus datos.',(e,x)=>{const c=count(x), r=ranked(c), b=battery(x), g=x.filter(d=>d.w).length;
  const t=[['Lo que hay',`${x.length} sorteos de ${cat}, del ${x[0].f} al ${x.at(-1).f}.`],['Unos salen más que otros',`El ${r[0]} salió ${c[r[0]]} veces y el ${r[24]}, ${c[r[24]]}. Lo esperado es ${nf(x.length*P)}.`],['¿Es mucha diferencia?',`De ${b.length} pruebas, ${b.filter(d=>d.p<.05).length} bajan de p 0.05 y ${b.filter(d=>d.q<.05).length} resisten la corrección.`],['Los ganadores son raros',`${g} de ${x.length} sorteos tuvieron ganador. Acertar los 14 es 1 en 4.457.400.`],['Qué hacer con esto','Los datos sirven para entender el azar y controlar el gasto, no para elegir números ganadores.']];
  el(e,'h3',`${paso+1} de 5 · ${t[paso][0]}`); el(e,'p',t[paso][1]); const bar=el(e,'div',null,'kn-bar'); [['Anterior',-1],['Siguiente',1]].forEach(([n,d])=>{const q=el(bar,'button',n,'kn-btn'); q.type='button'; q.disabled=paso+d<0||paso+d>4; q.onclick=()=>{paso+=d; dash.draw('recorrido');};});});

/* ---------- aprender ---------- */
tarjeta('aprender','Arma tu propio Kino','armar','Cambia cuántos números hay y cuántos se sacan.',(e)=>{const n=Math.min(60,Math.max(5,Math.round(val('.kn-an',25)))), k=Math.min(n-1,Math.max(1,Math.round(val('.kn-ak',14)))); const t=C(n,k), h=j=>C(k,j)*C(n-k,k-j)/t;
  table(e,['Medida','Valor'],[['Combinaciones posibles',nf(t)],['Acertar todo',`1 en ${nf(t)}`],['Aciertos esperados',(k*k/n).toFixed(2)],['Acertar todo menos uno',h(k-1)?`1 en ${nf(1/h(k-1))}`:'imposible'],['Acertar todo menos dos',h(k-2)?`1 en ${nf(1/h(k-2))}`:'imposible']]);},{porTipo:false,controles:campo('kn-an','Números en la tómbola',25,'min="5" max="60"')+campo('kn-ak','Se sacan',14,'min="1" max="59"')});
tarjeta('aprender','Fórmulas a la vista','formulas','Las cuentas detrás de las cifras principales, con un ejemplo de tus datos.',(e,x)=>{const c=count(x), ex=x.length*P;
  table(e,['Cifra','Cálculo','Ejemplo'],[['Veces esperadas','sorteos × 14/25',`${x.length} × 0.56 = ${ex.toFixed(1)}`],['Desviación de un número','(veces − esperado) ÷ √(sorteos × 0.56 × 0.44)',`número 1: ${((c[1]-ex)/Math.sqrt(ex*(1-P))).toFixed(2)}`],['Chi cuadrado','Σ (veces − esperado)² ÷ esperado × 24/11',(d3.sum(N,i=>(c[i]-ex)**2/ex)*24/11).toFixed(1)],['Acertar k','C(14,k) × C(11,14−k) ÷ C(25,14)',`k=10: ${pct(prob(10),2)}`],['Corrección de Bonferroni','p × número de pruebas','0.01 × 104 = 1.04'],['Intervalo de un porcentaje','Wilson al 95%','ver «Intervalos de confianza»']]);});

/* ---------- la app: recordar, respaldar, instalar ---------- */
function guardarVista(){store.set('vista',[{cat,per,from,to,grp,tab,simple:$('.kn').classList.contains('kn-simple')}]);}
tarjeta('mios','Respaldar tus cartones','respaldo','Descarga cartones, bitácora e hipótesis en un archivo, o cárgalos en otro navegador.',(e)=>{const g=el(e,'div',null,'kn-bar'); const b=el(g,'button','Descargar respaldo','kn-btn'); b.type='button';
  b.onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(Object.fromEntries(['cartones','gastos','hip','tope'].map(k=>[k,store.get(k)])),null,1)],{type:'application/json'})); const a=document.createElement('a'); a.href=u; a.download='kino-respaldo.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(u),1000);};
  const l=el(g,'label','Cargar respaldo '); const f=el(l,'input'); f.type='file'; f.accept='.json,application/json'; const m=el(e,'p','','kn-sub');
  f.onchange=()=>f.files[0]&&f.files[0].text().then(t=>{const j=JSON.parse(t); const carton=c=>Array.isArray(c)&&c.length===14&&new Set(c).size===14&&c.every(v=>Number.isInteger(v)&&v>=1&&v<=25);
    const ok={cartones:carton,gastos:d=>d&&typeof d.f==='string'&&Number.isFinite(d.g)&&Number.isFinite(d.p),hip:h=>h&&typeof h.c==='string'&&Number.isInteger(h.n)&&Number.isInteger(h.s),tope:Number.isFinite};
    let n=0; Object.entries(ok).forEach(([k,v])=>{if(Array.isArray(j[k])){const nuevos=j[k].filter(v), prev=store.get(k), ya=new Set(prev.map(o=>JSON.stringify(o))); const add=nuevos.filter(o=>!ya.has(JSON.stringify(o))); n+=add.length; store.set(k,k==='tope'?nuevos.slice(0,1):prev.concat(add));}});
    m.textContent=`Se cargaron ${n} elementos.`; ['mios','bitacora','hipotesis','casi'].forEach(i=>dash.draw(i));}).catch(()=>m.textContent='Ese archivo no es un respaldo válido.');},{porTipo:false});

(function(){const v=store.get('vista')[0];
  document.querySelectorAll('.kn-tabbtn').forEach(b=>b.addEventListener('click',guardarVista));
  ['.kn-cat','.kn-per','.kn-from','.kn-to','.kn-grp','.kn-simple-t'].forEach(s=>{const n=$(s); if(n) n.addEventListener('change',()=>setTimeout(guardarVista,0));});
  if(!v) return; cat=v.cat||cat; per=v.per??per; from=v.from??null; to=v.to??null; grp=v.grp||grp;
  const pone=(s,x)=>{const n=$(s); if(n&&x!=null) n.value=x;}; pone('.kn-per',per); pone('.kn-grp',grp); if(from!=null) pone('.kn-from',new Date(from).toISOString().slice(0,10)); if(to!=null) pone('.kn-to',new Date(to).toISOString().slice(0,10));
  if(v.simple){$('.kn-simple-t').checked=true; $('.kn').classList.add('kn-simple');}
  const b=document.querySelector(`.kn-tabbtn[data-t="${v.tab}"]`); if(b) setTimeout(()=>b.click(),0);})();
const todas=[...document.querySelectorAll('.kn-tabbtn')]; todas.forEach(b=>b.addEventListener('click',()=>todas.forEach(o=>o.setAttribute('aria-pressed',o===b))));
if('serviceWorker' in navigator && location.protocol==='http:') navigator.serviceWorker.register('sw.js').catch(()=>{});
