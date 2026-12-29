
'use strict';
let lang='es';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tr=(a,b)=>lang==='es'?a:b,fmt=n=>String(n).padStart(2,'0');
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
