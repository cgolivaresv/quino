/* Lee data/kino.csv y entrega a app.js la interfaz `dash` que usa. */
(function(){
  const dibujos={}; let estado={status:'loading',data:[]};
  const pintar=n=>document.querySelectorAll(`[data-draw="${n}"]`).forEach(e=>{if(e.closest('[hidden]')) return; try{dibujos[n](e);}catch(x){console.error(n,x);}});
  window.dash={colors:['#3b6fd4','#d9822b'],data:()=>estado,draw(n,f){if(f) dibujos[n]=f; if(dibujos[n]) pintar(n);}};
  fetch('data/kino.csv',{cache:'no-store'})
    .then(r=>{if(!r.ok) throw new Error(r.status); return r.text();})
    .then(t=>{const [cab,...filas]=t.replace(/^\uFEFF/,'').trim().split(/\r?\n/).map(l=>l.split(';'));
      estado={status:'ok',data:filas.map(f=>Object.fromEntries(cab.map((c,i)=>[c,f[i]])))};})
    .catch(e=>{console.error(e); estado={status:'error',data:[]};})
    .finally(()=>Object.keys(dibujos).forEach(pintar));
})();
