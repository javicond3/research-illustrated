
'use strict';
let lang='es';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tr=(a,b)=>lang==='es'?a:b,loc=x=>lang==='es'?x[0]:x[1],fmt=n=>String(n).padStart(2,'0');
const number=(n,d=1)=>Number(n).toLocaleString(lang==='es'?'es-ES':'en-GB',{maximumFractionDigits:d});
function barRows(items,scale){return '<div class="chart">'+items.map((o,i)=>'<div class="barrow"><span>'+esc(loc(o.label))+'</span><div class="bartrack" aria-hidden="true"><div class="barfill '+(o.dash?'dash':i%2?'alt':'')+'" style="width:'+Math.max(0,Math.min(100,o.v/scale*100))+'%"></div></div><span class="barvalue">'+esc(loc(o.value))+'</span></div>').join('')+'</div>'}
function updateLab(lab){let k=lab.dataset.lab,get=key=>lab.querySelector('[data-key="'+key+'"]'),num=key=>Number(get(key)?.value),out=(key,s)=>{let o=lab.querySelector('[data-out="'+key+'"]');if(o)o.textContent=s},viz=lab.querySelector('.lab-viz');if(!viz)return;
 if(k==='rtt'||k==='leo'){
  let d=num('distance'),ratio=k==='leo'?num('ratio'):1,silica=2*d/200000*1000,free=2*d*ratio/300000*1000,m=Math.max(silica,free)*1.12;
  out('distance',number(d,0)+' km');if(k==='leo')out('ratio',number(ratio,1)+'×');
  const a=tr('Fibra de sílice','Silica fiber'),b=k==='rtt'?tr('Fibra hueca (ideal)','Hollow-core (ideal)'):tr('Trayecto radio (ideal)','Radio path (ideal)');
  viz.innerHTML=barRows([{label:[a,a],v:silica,value:[number(silica)+' ms',number(silica)+' ms']},{label:[b,b],v:free,value:[number(free)+' ms',number(free)+' ms']}],m)+'<p class="lab-result">'+tr('RTT de propagación = 2 · distancia / velocidad. No incluye colas ni procesamiento.','Propagation RTT = 2 × distance / speed. Excludes queueing and processing.')+'</p>';
 }
 if(k==='ari'){
  let m=num('margin'),scores=[.12,.31,.47,.53,.74,.92],fallback=scores.filter(s=>Math.abs(s-.5)<m+1e-8).length;out('margin',number(m,3));viz.innerHTML='<div class="sample-flow">'+scores.map(s=>'<span class="sample-token '+(Math.abs(s-.5)<m+1e-8?'refine':'')+'">'+number(s,2)+'</span>').join('')+'</div><p class="lab-result">'+tr('Recalcular con precisión completa: ','Recompute at full precision: ')+fallback+'/'+scores.length+' · '+tr('en ámbar · umbral 0,5','in amber · threshold 0.5')+'</p>';
 }
 if(k==='topk'){
  let n=num('k'),words=tr(['rápido','veloz','ágil','ligero','vivaz','expedito'],['quick','fast','swift','rapid','brisk','expeditious']),probs=[42,24,14,9,7,4];out('k',n);viz.innerHTML='<div class="chart">'+words.map((w,i)=>'<div class="barrow"><span style="'+(i>=n?'text-decoration:line-through;color:#818c82':'')+'">'+esc(w)+'</span><div class="bartrack"><div class="barfill '+(i>=n?'dash':'')+'" style="width:'+probs[i]+'%;opacity:'+(i>=n?.4:1)+'"></div></div><span class="barvalue">'+probs[i]+'%</span></div>').join('')+'</div><div class="lab-result">'+tr('Candidatos accesibles: ','Reachable candidates: ')+n+'/'+words.length+' · '+tr('Las barras muestran probabilidades previas al filtro.','Bars show probabilities before filtering.')+'</div>';
 }
 if(k==='letters'){
  let word=get('word').value,letter=get('letter').value.toLowerCase(),arr=Array.from(word),n=arr.filter(x=>x.toLowerCase()===letter).length;viz.innerHTML='<div class="letters-vis">'+arr.map(x=>'<span class="lettercell '+(x.toLowerCase()===letter?'hit':'')+'">'+esc(x)+'</span>').join('')+'</div><p class="lab-result">'+esc(tr('Número exacto de apariciones: ','Exact occurrence count: '))+n+'</p>';
 }
 if(k==='float'){
  let exp=num('exponent'),a=Math.fround(10**exp),f=Math.fround,x=f(f(a+(-a))+1),y=f(a+f((-a)+1));out('exponent','10^'+exp);viz.innerHTML='<div class="metric-grid"><div class="metric"><b>'+number(x)+'</b><span>(a + (−a)) + 1</span></div><div class="metric"><b>'+number(y)+'</b><span>a + ((−a) + 1)</span></div></div><p class="lab-result">'+tr('Aritmética de precisión simple (float32). Mismos operandos, diferente orden.','Single-precision arithmetic (float32). Same operands, different ordering.')+'</p>';
 }
 if(k==='clock'){
  let t=num('minutes'),h=Math.floor(t/60)%12,m=t%60;out('minutes',t);const ticks=Array.from({length:12},(_,i)=>'<path d="M55 8v7" transform="rotate('+i*30+' 55 55)"/>').join('');viz.innerHTML='<div class="experiment"><div><div class="lab-result">'+tr('Hora: ','Time: ')+fmt(h||12)+':'+fmt(m)+'</div><p class="evidence-note">'+tr('La aguja corta avanza 30° por hora; la larga, 6° por minuto.','The short hand moves 30° per hour; the long hand moves 6° per minute.')+'</p></div><svg class="clock-demo" viewBox="0 0 110 110" fill="none" stroke="#1c2d2d" stroke-width="2.3" stroke-linecap="round"><circle cx="55" cy="55" r="50" fill="#d9f3e7"/>'+ticks+'<path d="M55 55V26" stroke-width="5" transform="rotate('+(t/60*30)+' 55 55)"/><path d="M55 55V13" stroke="#086f64" stroke-width="3" transform="rotate('+(m*6)+' 55 55)"/><circle cx="55" cy="55" r="4" fill="#1c2d2d"/></svg></div>';
 }
 if(k==='gauge'){let a=num('amplitude');out('amplitude',a+'°');viz.innerHTML='<div class="experiment"><div><p class="lab-result">'+tr('Lectura visual aproximada: posición central ± ','Illustrative reading: central position ± ')+a+'°</p><p class="evidence-note">'+tr('Una imagen aislada captura solo un instante de la trayectoria.','A single image captures only one instant in the trajectory.')+'</p></div><svg class="clock-demo" viewBox="0 0 110 110" fill="none" stroke="#1c2d2d" stroke-width="2.5" stroke-linecap="round"><path fill="#d9f3e7" d="M7 79A48 48 0 0 1 103 79Z"/><path d="M55 32v7m-39 17 7 4m71-4-7 4M55 79V33" transform="rotate('+(-a)+' 55 79)" stroke="#d6af60" stroke-width="2" stroke-dasharray="3 4"/><path d="M55 79V33" transform="rotate('+a+' 55 79)" stroke="#d6af60" stroke-width="2" stroke-dasharray="3 4"/><path d="M55 79V38" stroke="#086f64" stroke-width="4"/><circle cx="55" cy="79" r="4" fill="#1c2d2d"/></svg></div>'}
 if(k==='image'){
  let n=num('iteration');out('iteration',n);let scene=i=>'<svg width="100%" viewBox="0 0 124 77" stroke="#1c2d2d" stroke-width="1.5" stroke-linejoin="round"><rect x="1" y="1" width="122" height="75" rx="4" fill="#fffdf7"/><path fill="#d9f3e7" d="M3 73L32 '+(37+i*3)+' 51 '+(62-i*3)+' 75 '+(30+i*4)+' 121 73z"/><circle cx="'+(100-i*7)+'" cy="'+(15+i*3)+'" r="'+(8+i)+'" fill="#e3bd68"/><path fill="#fbf6ea" d="M'+(44+i*3)+' 72v-'+(24-i*2)+'l'+(21-i*2)+' -17 '+(21+i*2)+' 17v'+(24-i*2)+'z"/><path d="M58 72V58h10v14"/>'+(i?'<rect x="'+(12+i*9)+'" y="'+(7+i*2)+'" width="26" height="21" fill="none" stroke="#258d7d" stroke-dasharray="4 3"/>':'')+'</svg>';
  viz.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:390px"><div>'+scene(0)+'<div style="font-size:12px">'+tr('Original esquemático','Illustrative original')+'</div></div><div>'+scene(n)+'<div style="font-size:12px">'+tr('Iteración ','Iteration ')+n+'</div></div></div><p class="lab-result">'+tr('Transformaciones repetidas: pueden cambiar rasgos de contenido, no solo el aspecto.','Repeated transformations can change content features, not only appearance.')+'</p>';
 }
 if(k==='timeline'){
  let t=num('deadline'),hours=[52,38,7,19,3,22,9,1];out('deadline',t+' h');viz.innerHTML='<div class="mini-timeline">'+hours.map((h,i)=>'<i class="'+(h<t?'warning':'')+'" style="height:'+(h/55*100)+'%" title="'+h+' h"><span>'+number(h,0)+'</span></i>').join('')+'</div><p class="lab-result">'+tr('Entregas dentro de las últimas ','Submissions within the last ')+t+' h: '+hours.filter(h=>h<t).length+'/'+hours.length+' · '+tr('Secuencia simulada; altura = horas antes del plazo.','Simulated sequence; bar height = hours before deadline.')+'</p>';
 }
}

const sims={
15:[0,80,30,'Retardo ajeno a la propagación (ms)','Other delay (ms)',v=>[100*(10-20/3)/(10+v),tr('Ahorro total de RTT','Total RTT saved'),' %']],
16:[5000,10000,6500,'Trayecto de radio (km)','Radio path (km)',v=>[v/150,tr('RTT ideal por radio frente a 50 ms por fibra','Ideal radio RTT versus 50 ms by fibre'),' ms']],
18:[1,301,31,'Tokens de respuesta','Response tokens',v=>[2+(v-1)/50,tr('Tiempo de A (segundos). Tiempo de B','A time (seconds). B time')+' = '+(.3+(v-1)/30).toFixed(2)+' s · A',' s']],
20:[0,6,2,'Muestras recalculadas de seis','Recomputed samples out of six',v=>[12+10*v,tr('Coste frente a 60 unidades de referencia','Cost versus 60 reference units'),'']],
21:[3,10,7,'Exponente n para una secuencia de 2ⁿ bits','Exponent n for a stream of 2ⁿ bits',v=>[100/2**v,tr('Cambio por un bit en','One-bit change in')+' '+2**v+' bits',' %']],
32:[1,10,2,'Repeticiones de la oración','Sentence repetitions',v=>[600/(9*v),tr('Proporción de formas distintas','Type–token ratio'),' %']],
35:[2,30,10,'Respuestas generadas','Generated responses',v=>[v*(v-1)/2,tr('Pares para comparar','Pairs to compare'),'']],
38:[1,100,10,'Velocidad del enlace (Mbit/s)','Link speed (Mbit/s)',v=>[12/v,tr('Transmisión de 1.500 bytes','Transmission of 1,500 bytes'),' ms']],
39:[0,100,60,'Aciertos de 100 con confianza del 90 %','Correct out of 100 at 90% confidence',v=>[90-v,tr('Confianza menos acierto','Confidence minus accuracy'),tr(' puntos',' points')]],
79:[1,593,325,'Usuarios para 38.752 preguntas','Users sharing 38,752 questions',v=>[38752/v,tr('Media de preguntas por usuario','Mean questions per user'),'']]
};
function simResult(n,v){const [x,t,u]=sims[n][5](+v);return t+' = '+x.toLocaleString(lang,{maximumFractionDigits:3})+u}
function showNode(btn){const root=btn.closest('.arch');root.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));root.querySelector('output').textContent=btn.dataset.description}

function focusPlate(n){
 const d=$('#detail'),f=$('.translation:not([hidden]) .edPlate');
 if(!f)return;
 const svg=f.querySelector('svg').cloneNode(true),cap=f.querySelector('figcaption').cloneNode(true);
 cap.querySelector('button')?.remove();const fig=d.querySelector('figure');fig.replaceChildren(svg,cap);
 d.querySelector('button').textContent=tr('Cerrar','Close')+' ×';d.setAttribute('aria-label',tr('Figura ampliada','Enlarged figure'));d.showModal();fig.scrollLeft=0;
}

/* Shared, independently scrolling, thematic index. */
const normalizeText=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function renderBookNavigation(){
 const nav=$('#book-nav'), input=$('#side-filter'), prefix=document.body.dataset.prefix||'';
 if(!nav||!input||typeof BOOK_CHAPTERS==='undefined')return;
 const page=decodeURIComponent(location.pathname.split('/').pop()||'index.html'), home=document.querySelector('.side-home');
 const isCover=document.body.classList.contains('cover-mode');
 home.classList.toggle('active',isCover); if(isCover)home.setAttribute('aria-current','page');else home.removeAttribute('aria-current');
 input.placeholder=tr('Buscar publicaciones…','Search publications…');
 nav.setAttribute('aria-label',tr('Publicaciones por tema','Publications by theme'));
 // On article pages reveal the current publication; on the cover reveal the first theme.
 nav.innerHTML=BOOK_CHAPTERS.map((c,i)=>{
   const current=c.items.some(a=>a.path.split('/').pop()===page);
   return '<details class="side-block"'+(current||(isCover&&i===0)?' open':'')+'><summary><span>'+esc(c[lang])+'</span></summary><div class="side-links">'+
    c.items.map(a=>{
      const active=a.path.split('/').pop()===page,href=prefix+a.path+'?lang='+lang;
      return '<a href="'+esc(href)+'" class="side-paper'+(active?' active':'')+'"'+(active?' aria-current="page"':'')+' data-search="'+esc(a.search+' '+a.es+' '+a.en+' '+c.es+' '+c.en)+'"><span class="n">'+fmt(a.n)+'</span><span>'+esc(a[lang])+'</span></a>';
    }).join('')+'</div></details>';
 }).join('');
 const filter=()=>{
    const q=normalizeText(input.value.trim()), tokens=q.split(/\s+/).filter(Boolean);
    let count=0;
    nav.querySelectorAll('.side-block').forEach((group,i)=>{
      let groupCount=0;
      group.querySelectorAll('a').forEach(a=>{const show=tokens.every(t=>normalizeText(a.dataset.search).includes(t));a.hidden=!show;if(show){groupCount++;count++}});
      group.hidden=groupCount===0;
      if(q&&groupCount){if(!group.hasAttribute('data-was-open'))group.dataset.wasOpen=String(group.open);group.open=true}
      else if(!q&&group.hasAttribute('data-was-open')){group.open=group.dataset.wasOpen==='true';delete group.dataset.wasOpen}
    });
    $('.side-empty').hidden=count>0;
 };
 input.oninput=filter;filter();
 if(!input.value&& !isCover){
   const active=nav.querySelector('.active'), scroller=$('.side-sticky');
   if(active&&scroller&&matchMedia('(min-width: 801px)').matches)requestAnimationFrame(()=>{
    const a=active.getBoundingClientRect(),b=scroller.getBoundingClientRect();
    if(a.top<b.top||a.bottom>b.bottom)scroller.scrollTop+=a.top-b.top-100;
   });
 }
}
const menuButton=$('.menu-toggle'), sidebar=$('#book-sidebar');
if(menuButton&&sidebar){
 menuButton.addEventListener('click',()=>{const open=sidebar.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));});
 sidebar.addEventListener('click',e=>{if(e.target.closest('a')&&matchMedia('(max-width: 800px)').matches){sidebar.classList.remove('open');menuButton.setAttribute('aria-expanded','false')}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sidebar.classList.contains('open')){sidebar.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.focus()}});
}

function applyLanguage(next,updateURL=true){
 lang=next==='en'?'en':'es';document.documentElement.lang=lang;
 try{localStorage.setItem('jcd-book-language',lang)}catch(e){}
 document.querySelectorAll('.translation').forEach(el=>{el.hidden=el.dataset.language!==lang});
 document.querySelectorAll('#languages button').forEach(b=>{b.classList.toggle('active',b.dataset.lang===lang);b.setAttribute('aria-pressed',String(b.dataset.lang===lang))});
 document.querySelectorAll('[data-es][data-en]').forEach(x=>x.textContent=x.dataset[lang]);
 renderBookNavigation();
 document.querySelectorAll('a[data-local]').forEach(a=>{let u=new URL(a.getAttribute('href'),location.href);u.searchParams.set('lang',lang);a.href=u.href});
 document.querySelectorAll('.translation:not([hidden]) .lab').forEach(updateLab);
 if(updateURL){const u=new URL(location.href);u.searchParams.set('lang',lang);if(/-(es|en)$/.test(u.hash))u.hash=u.hash.replace(/-(es|en)$/, '-'+lang);history.replaceState(null,'',u)}
}
const explicit=new URLSearchParams(location.search).get('lang');
let stored='es';try{stored=localStorage.getItem('jcd-book-language')||'es'}catch(e){}
applyLanguage(explicit==='es'||explicit==='en'?explicit:stored,false);
document.querySelectorAll('#languages button').forEach(b=>b.onclick=()=>applyLanguage(b.dataset.lang));
document.querySelectorAll('.lab').forEach(lab=>lab.addEventListener('input',()=>{if(!lab.closest('.translation').hidden)updateLab(lab)}));
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
document.querySelectorAll('.catalogue-filter').forEach(input=>input.addEventListener('input',()=>{
 const root=input.closest('.catalogue'),q=normalize(input.value.trim()),items=[...root.querySelectorAll('.article-link')];let count=0;
 items.forEach(el=>{el.hidden=!normalize(el.dataset.search).includes(q);if(!el.hidden)count++});
 root.querySelectorAll('.chapter-group').forEach(el=>{el.hidden=!el.querySelector('.article-link:not([hidden])')});
 root.querySelector('.catalogue-count').textContent=count+' '+tr('publicaciones','publications');
}));
function scrollCatalogue(){if(location.hash==='#catalogue')document.querySelector('.translation:not([hidden]) .catalogue')?.scrollIntoView()}
window.addEventListener('hashchange',scrollCatalogue);scrollCatalogue();
window.addEventListener('beforeprint',()=>document.querySelectorAll('.translation:not([hidden]) .walk details:not(.ab):not([open])').forEach(e=>{e.dataset.auto='y';e.open=true}));
window.addEventListener('afterprint',()=>document.querySelectorAll('.walk [data-auto]').forEach(e=>{e.open=false;delete e.dataset.auto}));
