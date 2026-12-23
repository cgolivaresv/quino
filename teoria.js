/* ===== Teoría: la explicación completa, con las cifras calculadas sobre los datos cargados ===== */
pestana('teoria','Teoría');
const SD1=Math.sqrt(14*P*(1-P)*11/24);   // desviación de los aciertos en un sorteo
const parrafos=(e,l)=>l.forEach(t=>el(e,'p',t));
const lista=(e,l)=>{const u=el(e,'ul'); l.forEach(t=>el(u,'li',t));};
function capitulo(id,titulo,resumen,fn){ tarjeta('teoria',titulo,id,resumen,fn,{porTipo:false}); }
const soloKino=a=>a.filter(r=>r.c==='Kino');

capitulo('t-juego','1. El juego en números','Qué probabilidad tiene cada resultado.',e=>{
  parrafos(e,['De 25 números salen 14. Las combinaciones posibles son C(25,14) = 4.457.400, y en una tómbola justa todas tienen la misma probabilidad.',
    'La cantidad de aciertos de un cartón sigue una distribución hipergeométrica: P(k) = C(14,k) × C(11,14−k) ÷ C(25,14). El mínimo posible es 3.']);
  table(e,['Aciertos','Probabilidad','Aprox. 1 en'],d3.range(3,15).map(k=>[k,prob(k)<.001?(100*prob(k)).toPrecision(2)+'%':pct(prob(k),2),nf(1/prob(k))]));
  el(e,'p',`Promedio esperado: 14 × 14 ÷ 25 = 7,84 aciertos. Desviación en un sorteo: ${SD1.toFixed(2)}.`);});

capitulo('t-teorema','2. Por qué ningún método cambia la probabilidad','Es la idea central de todo el proyecto.',e=>{
  parrafos(e,['Supuesto: cada sorteo es justo e independiente de los anteriores.',
    'Toma cualquier regla que elija un cartón usando solo el pasado: tus números fijos, uno al azar, la tendencia o una red neuronal. En el momento del sorteo, el cartón ya está decidido. El sorteo no depende de él ni de la información usada para elegirlo.',
    'Entonces, sea cual sea el cartón, sus aciertos siguen la misma distribución del capítulo 1. Para cada número elegido, la probabilidad de salir es 0,56; al sumar 14 números, el promedio es 7,84. No depende de cuántos parámetros tenga el modelo.',
    'Lo que un modelo sí podría aprovechar es que el supuesto fuera falso: una bola o una máquina con sesgo. Por eso el resto del tablero son pruebas que buscan ese sesgo.']);});

capitulo('t-limite','3. Qué no está demostrado','No encontrar un sesgo no prueba que no exista.',e=>{const n=soloKino(rows()).length, m=(1.96+.84)*Math.sqrt(P*(1-P)/n);
  parrafos(e,['Los datos pueden contradecir el supuesto de independencia, pero no pueden demostrarlo.',
    `Con ${n} sorteos de Kino, un número aislado tendría que salir cerca de ${pct(P+m)} o ${pct(P-m)} de las veces (en vez de 56%) para detectarlo 8 de cada 10 veces. Un sesgo más pequeño podría pasar inadvertido, y corregir por 25 números lo hace aún más difícil de ver.`,
    'Los datos vienen de kinohistorico.cl, que no es el sitio oficial. Solo una muestra pequeña se contrastó con otra fuente (ver la pestaña Datos).']);});

capitulo('t-frec','4. Por qué unos números salen más que otros','La diferencia es normal aunque la tómbola sea justa.',e=>{const x=soloKino(rows()), c=count(x), r=ranked(c), sd=Math.sqrt(x.length*P*(1-P)), chi=d3.sum(N,i=>(c[i]-x.length*P)**2/(x.length*P))*24/11;
  parrafos(e,[`En ${x.length} sorteos, cada número debería salir ${nf(x.length*P)} veces, con una desviación típica de ${sd.toFixed(1)}. Con 25 números, es habitual que los extremos queden a 2 o más desviaciones.`,
    `Hoy el más repetido (${r[0]}) salió ${c[r[0]]} veces y el menos repetido (${r[24]}), ${c[r[24]]}.`,
    `Para probar los 25 a la vez se usa chi cuadrado. Como en un sorteo no se repiten números, hay que multiplicarlo por (25−1)÷(25−14) = 24/11 (Genest, Lockhart y Stephens). Valor actual: ${chi.toFixed(1)}; sería llamativo sobre 36,4.`,
    'Que un número lleve mucho sin salir no lo acerca a salir. Creer que «le toca» es la falacia del jugador.']);});

capitulo('t-multiples','5. Buscar mucho siempre encuentra algo','Pruebas múltiples.',e=>{const b=battery(soloKino(rows()));
  parrafos(e,['Un valor p menor que 0,05 ocurre 1 de cada 20 veces aunque no haya nada. Si se hacen 100 pruebas, lo normal es tener cerca de 5 alarmas falsas.',
    'Por eso se corrige. Bonferroni multiplica cada p por el número de pruebas. Benjamini–Hochberg controla la proporción esperada de falsos hallazgos y es menos estricto.',
    `En Kino: ${b.length} pruebas, ${b.filter(d=>d.p<.05).length} con p menor que 0,05 y ${b.filter(d=>d.q<.05).length} que resisten la corrección.`]);});

const VENTANAS=[5,10,20,30,50,100,200,300];
function tendencias(x){return cache('tend',()=>{const ini=300, m=x.map(r=>mascara(r.n));
  return VENTANAS.map(w=>{const c=new Array(26).fill(0); for(let i=ini-w;i<ini;i++) x[i].n.forEach(n=>c[n]++); let h=0,f=0;
    for(let i=ini;i<x.length;i++){const up=N.slice().sort((a,b)=>c[b]-c[a]||a-b).slice(0,14), down=N.slice().sort((a,b)=>c[a]-c[b]||a-b).slice(0,14); h+=bits(mascara(up)&m[i]); f+=bits(mascara(down)&m[i]); x[i].n.forEach(n=>c[n]++); x[i-w].n.forEach(n=>c[n]--);}
    return [w,h/(x.length-ini),f/(x.length-ini),x.length-ini];});});}
capitulo('t-tend','6. ¿Sirve seguir la tendencia?','Antes de cada sorteo se eligen los 14 más repetidos (calientes) o menos repetidos (fríos) de los sorteos anteriores, y se cuentan los aciertos.',e=>{const x=soloKino(rows()); if(x.length<400){nota(e,'Faltan sorteos.');return;}
  const t=tendencias(x), n=t[0][3], d=1.96*SD1/Math.sqrt(n);
  table(e,['Sorteos mirados','Calientes','Fríos'],t.map(f=>[f[0],f[1].toFixed(3),f[2].toFixed(3)]));
  el(e,'p',`Evaluado en ${n} sorteos. Al azar: 7,84, y cada cifra por separado se mueve normalmente entre ${(7.84-d).toFixed(3)} y ${(7.84+d).toFixed(3)}. Son 16 pruebas: que alguna quede en el borde es esperable.`);});

let experimentos=null;
fetch('data/experimentos.json').then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{experimentos=j||false; dash.draw('t-modelos');});
capitulo('t-modelos','7. Los modelos y la memorización','Qué se entrenó y qué pasó.',e=>{
  parrafos(e,['Se usó una regresión logística y redes neuronales. Para cada número reciben estadísticas calculadas solo con sorteos anteriores (frecuencias, atraso, últimos sorteos, parejas, otras categorías, día y mes) y aprenden a estimar si saldrá.',
    'La prueba justa es en el tiempo: se entrena con el pasado y se examina en sorteos posteriores que el modelo no vio.']);
  const j=experimentos; if(!j){nota(e,j===false?'No se pudo cargar data/experimentos.json.':'Cargando…');return;}
  table(e,['Parámetros','Aciertos en sorteos vistos','En sorteos nuevos'],j.redes.map(f=>[nf(f.parametros),f.vistos.toFixed(2),f.nuevos.toFixed(2)]));
  parrafos(e,[`Registro del ${j.fecha.split('-').reverse().join('-')}: entrenamiento con ${j.sorteos_entrenamiento} sorteos y examen en ${j.sorteos_examen}.`,
    'Con suficientes parámetros la red acierta 14 de 14 en lo que ya vio: lo memorizó. Se sabe que las redes grandes pueden memorizar incluso etiquetas puestas al azar (Zhang y otros, 2017). En sorteos nuevos se queda cerca de 7,84.',
    'Advertencia: los mismos sorteos de examen se miraron varias veces al probar distintos modelos. Si alguno hubiera destacado, habría que confirmarlo en sorteos futuros.']);});

capitulo('t-marcador','8. Cómo saber si algo funciona de verdad','El marcador anota cada propuesta antes del sorteo.',e=>{
  const filas=[.5,.25,.1].map(v=>{const n=Math.ceil(((1.96+.84)*SD1/v)**2); return [`+${String(v).replace('.',',')} aciertos`,nf(n),(n/156).toFixed(1)];});
  table(e,['Ventaja real a detectar','Sorteos necesarios','Años (3 por semana)'],filas);
  parrafos(e,['Cálculo para detectar la ventaja 8 de cada 10 veces, con 5% de falsas alarmas y una sola estrategia frente a 7,84. Con varias estrategias o una ventaja menor, se necesitan más.',
    'Con pocos sorteos, quien va ganando lo hace casi siempre por suerte.']);});

capitulo('t-tuyos','9. Tus números','Los 14 guardados en data/mis_numeros.txt, jugados en todo el historial de Kino.',e=>{const mios=misNumeros; if(!mios){nota(e,mios===false?'No hay data/mis_numeros.txt.':'Cargando…');return;}
  const x=soloKino(rows()), m=mascara(mios), h=x.map(r=>bits(mascara(r.n)&m)), d10=h.filter(v=>v>=10).length;
  table(e,['Medida','Tus números','Esperado al azar'],[['Aciertos promedio',media(h).toFixed(2),'7.84'],['Veces con 10 o más',d10,(x.length*alMenos(10)).toFixed(0)],['Mejor resultado',d3.max(h),'—']]);
  el(e,'p',`${mios.join(' · ')}. Su pasado no cambia su probabilidad en el próximo sorteo.`);});
let misNumeros=null;
fetch('data/mis_numeros.txt',{cache:'no-store'}).then(r=>r.ok?r.text():'').catch(()=>'').then(t=>{const v=t.trim().split(/\s+/).map(Number); misNumeros=v.length===14?v:false; dash.draw('t-tuyos');});

capitulo('t-practica','10. Qué hacer con esto','Lo que sí depende de ti.',e=>lista(e,[
  'El gasto: cuántos cartones y cada cuánto. Fija un tope.',
  'Cuántos cartones distintos juegas: sube la probabilidad en la misma proporción que sube el costo.',
  'Con quién podrías compartir un premio: una combinación que mucha gente juega se reparte entre más personas. No cambia la probabilidad de ganar.',
  'Ningún resultado de este tablero es una razón para apostar más.']));

capitulo('t-refs','11. Referencias','Lecturas para revisar los métodos.',e=>{const u=el(e,'ul'); [
  ['Genest, C., Lockhart, R. A. y Stephens, M. A. (2002). χ² and the lottery. The Statistician, 51, 243–257.','https://www.sfu.ca/~lockhart/Research/Papers/GenestLockhartStephensJRSSD02.pdf'],
  ['Benjamini, Y. y Hochberg, Y. (1995). Controlling the false discovery rate. J. R. Statist. Soc. B, 57, 289–300.','https://doi.org/10.1111/j.2517-6161.1995.tb02031.x'],
  ['Zhang, C., Bengio, S., Hardt, M., Recht, B. y Vinyals, O. (2017). Understanding deep learning requires rethinking generalization. ICLR.','https://arxiv.org/abs/1611.03530']
].forEach(([t,h])=>{const a=el(el(u,'li'),'a',t); a.href=h; a.target='_blank'; a.rel='noopener';});});

(function(){const todas=[...document.querySelectorAll('.kn-tabbtn')]; todas.forEach(b=>b.addEventListener('click',()=>{todas.forEach(o=>o.setAttribute('aria-pressed',o===b)); guardarVista();}));})();
