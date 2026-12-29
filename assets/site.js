
'use strict';
let lang='es';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tr=(a,b)=>lang==='es'?a:b,fmt=n=>String(n).padStart(2,'0');
function focusPlate(n){
 const d=$('#detail'),f=$('.translation:not([hidden]) .edPlate');
 if(!f)return;
 const plate=document.createElement('div'),cap=f.querySelector('figcaption').cloneNode(true);
 plate.className='plate';plate.append(...[...f.querySelector('.viewPlate').childNodes].map(x=>x.cloneNode(true)));cap.querySelector('button')?.remove();const fig=d.querySelector('figure');fig.replaceChildren(plate,cap);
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
 if(updateURL){const u=new URL(location.href);u.searchParams.set('lang',lang);if(/-(es|en)$/.test(u.hash))u.hash=u.hash.replace(/-(es|en)$/, '-'+lang);history.replaceState(null,'',u)}
}
const explicit=new URLSearchParams(location.search).get('lang');
let stored='es';try{stored=localStorage.getItem('jcd-book-language')||'es'}catch(e){}
applyLanguage(explicit==='es'||explicit==='en'?explicit:stored,false);
document.querySelectorAll('#languages button').forEach(b=>b.onclick=()=>applyLanguage(b.dataset.lang));
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
document.querySelectorAll('.catalogue-filter').forEach(input=>input.addEventListener('input',()=>{
 const root=input.closest('.catalogue'),q=normalize(input.value.trim()),items=[...root.querySelectorAll('.article-link')];let count=0;
 items.forEach(el=>{el.hidden=!normalize(el.dataset.search).includes(q);if(!el.hidden)count++});
 root.querySelectorAll('.chapter-group').forEach(el=>{el.hidden=!el.querySelector('.article-link:not([hidden])')});
 root.querySelector('.catalogue-count').textContent=count+' '+tr('publicaciones','publications');
}));
function scrollCatalogue(){if(location.hash==='#catalogue')document.querySelector('.translation:not([hidden]) .catalogue')?.scrollIntoView()}
window.addEventListener('hashchange',scrollCatalogue);scrollCatalogue();

/* Full-book PDF: gather the cover, index and every article in the current language, then print. */
async function buildBook(progress=()=>{}){
 const prefix=document.body.dataset.prefix||'',base=new URL(prefix||'./',location.href),paths=['index.html',...BOOK_CHAPTERS.flatMap(c=>c.items.map(a=>a.path))];
 const views=Array(paths.length);let next=0,done=0;
 const worker=async()=>{while(next<paths.length){
   const i=next++,r=await fetch(new URL(paths[i],base));
   if(!r.ok)throw new Error(paths[i]+': '+r.status);
   const view=new DOMParser().parseFromString(await r.text(),'text/html').querySelector('.translation[data-language="'+lang+'"]');
   if(!view)throw new Error(paths[i]);
   view.hidden=false;views[i]=document.adoptNode(view);progress(++done,paths.length);
 }};
 await Promise.all(Array.from({length:8},worker));
 views.forEach((v,i)=>v.querySelectorAll('img[src]').forEach(m=>{m.src=new URL(m.getAttribute('src'),new URL(paths[i],base)).href}));
 views.forEach((v,i)=>v.querySelectorAll('image[href]').forEach(m=>m.setAttribute('href',new URL(m.getAttribute('href'),new URL(paths[i],base)).href)));
 // Links between articles become jumps inside the PDF; the rest become absolute.
 const ids=new Map(paths.map((p,i)=>[new URL(p,base).pathname,views[i].querySelector('.sheet')?.id]));
 views.forEach((v,i)=>v.querySelectorAll('a[href]').forEach(a=>{
   const href=a.getAttribute('href');if(href.startsWith('#'))return;
   const u=new URL(href,new URL(paths[i],base)),id=u.origin===location.origin&&ids.get(u.pathname);
   a.setAttribute('href',id?'#'+id:u.href);
 }));
 if(!document.querySelector('link[href*="magazine.css"]'))await new Promise((ok,ko)=>{
   const l=document.createElement('link');l.rel='stylesheet';l.href=new URL('assets/magazine.css'+new URL(document.querySelector('link[href*="style.css"]').href).search,base).href;l.onload=ok;l.onerror=ko;document.head.append(l);
 });
 const book=document.createElement('div');book.id='book-print';book.lang=lang;book.append(...views);
 // First in the body, so in-PDF links resolve here and not to the hidden page behind.
 document.body.prepend(book);document.body.classList.add('print-book');
 await Promise.all([...book.querySelectorAll('img')].map(m=>m.decode().catch(()=>{throw new Error(m.src)})));
 await Promise.all([...new Set([...book.querySelectorAll('image[href]')].map(m=>m.getAttribute('href')))].map(u=>{const m=new Image();m.src=u;return m.decode().catch(()=>{throw new Error(u)})}));
 return book;
}
async function printBook(button){
 if(button.disabled)return;
 const label=button.querySelector('span'),title=document.title;
 button.disabled=true;
 try{
   const book=await buildBook((n,total)=>{label.textContent=tr('Preparando ','Preparing ')+n+'/'+total});
   document.title='Research Illustrated - Javier Conde ('+lang.toUpperCase()+')';
   window.addEventListener('afterprint',()=>{book.remove();document.body.classList.remove('print-book');document.title=title},{once:true});
   window.print();
 }catch(e){
   console.error(e);
   alert(location.protocol==='file:'
     ?tr('El PDF completo solo se puede generar desde la web publicada o un servidor local, no abriendo el archivo directamente.','The full PDF needs the published site or a local server; it cannot be built from a file opened directly.')
     :tr('No se han podido cargar todos los artículos. Inténtalo de nuevo.','Some articles could not be loaded. Please try again.'));
 }finally{button.disabled=false;label.textContent=label.dataset[lang]}
}
