// Fits every article to whole A4 pages: picks the text size (--f) of each article and the
// line spacing (--lh) of each page, moving paragraphs across the page break when it helps, and stores both in the HTML.
// Usage: node --experimental-websocket tools/fit-pages.mjs [papers/a.html ...]   (needs Node 20.10+ and Google Chrome)
import {spawn} from 'node:child_process';
import {readFileSync,writeFileSync,mkdtempSync,rmSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const chrome=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const files=(process.argv.length>2?process.argv.slice(2):readdirSync('papers').filter(f=>f.endsWith('.html')).map(f=>'papers/'+f)).filter(f=>readFileSync(f,'utf8').includes('class="pg'));
const dir=mkdtempSync(join(tmpdir(),'fit-')),proc=spawn(chrome,['--headless=new','--disable-gpu','--allow-file-access-from-files','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:['ignore','ignore','pipe']});
const port=await new Promise(ok=>{let b='';proc.stderr.on('data',d=>{b+=d;const m=b.match(/127\.0\.0\.1:(\d+)/);if(m)ok(m[1])})});
const inPage=`(async()=>{await document.fonts.ready;document.querySelectorAll('.play').forEach(p=>{p.classList.remove('on');[...p.children].forEach(c=>c.matches('.tag')||c.remove())});const SAFE=6*96/25.4,out=[];
 document.querySelectorAll('.translation').forEach(v=>{v.hidden=false;const s=v.querySelector('.sheet');let P=[...s.querySelectorAll('.pg')];
  const H=parseFloat(getComputedStyle(P[0]).height),h=p=>{p.style.height='auto';const r=p.getBoundingClientRect().height;p.style.height='';return r};
  // Move one paragraph (with its heading) across the page break: forward to page b, or back to page a.
  const flow=()=>{const d=document.createElement('div');d.className='flow';return d};
  const fwd=(a,b)=>{let f=a.lastElementChild;if(f.matches('.edPlate'))f=f.previousElementSibling;if(!f.matches('.flow')||f.children.length<2&&a.querySelectorAll('.flow').length<2)return false;let t=b.firstElementChild;const l=f.lastElementChild;
   if(!t.matches('.flow'))b.prepend(t=flow());t.prepend(l);if(f.lastElementChild?.matches('h2'))t.prepend(f.lastElementChild);if(!f.children.length)f.remove();return true};
  const back=(a,b)=>{const f=b.firstElementChild;if(!f.matches('.flow'))return false;let t=a.lastElementChild;if(!t.matches('.flow'))a.append(t=flow());if(f.firstElementChild.matches('h2'))t.append(f.firstElementChild);t.append(f.firstElementChild);if(!f.children.length)f.remove();return true};
  const fit=()=>{P=[...s.querySelectorAll('.pg')];P.forEach(p=>p.style.setProperty('--lh',1.4));let f=12.2;for(;f>9.2;f-=.1){s.style.setProperty('--f',f.toFixed(1)+'pt');if(P.every(p=>h(p)<=H-SAFE))break}
   const pages=P.map(p=>{let l=1.4;for(let t=1.42;t<=1.74;t+=.02){p.style.setProperty('--lh',t.toFixed(2));if(h(p)>H-SAFE)break;l=t}p.style.setProperty('--lh',l.toFixed(2));return{lh:l.toFixed(2),fill:h(p)/H}});
   return{f:f.toFixed(1),pages,score:+f-pages.reduce((x,p)=>x+Math.max(0,.965-p.fill)*60,0)}};
  let best={...fit(),html:P.map(p=>p.outerHTML)};const orig=best.html,put=x=>{s.querySelectorAll('.pg').forEach((p,i)=>p.outerHTML=x[i]);P=[...s.querySelectorAll('.pg')]};
  for(let b=0;b<P.length-1;b++)for(const go of[fwd,back]){put(best.html);const from=best.html;for(let k=0;k<6&&go(P[b],P[b+1]);k++){const r=fit();if(r.score>best.score+.05)best={...r,html:P.map(p=>p.outerHTML)}}}
  out.push({lang:v.dataset.language,...best,moved:best.html!==orig});v.hidden=true});return JSON.stringify(out)})()`;
async function fit(file){
 const t=await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:'PUT'})).json(),ws=new WebSocket(t.webSocketDebuggerUrl);
 await new Promise(ok=>ws.onopen=ok);let id=0;const wait=new Map(),events=new Map();
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){wait.get(m.id)(m.result||m.error)}else events.get(m.method)?.()};
 const cmd=(method,params={})=>new Promise(ok=>{wait.set(++id,ok);ws.send(JSON.stringify({id,method,params}))});
 await cmd('Page.enable');await cmd('Emulation.setEmulatedMedia',{media:'print'});
 await cmd('Emulation.setDeviceMetricsOverride',{width:Math.round(180*96/25.4),height:1050,deviceScaleFactor:1,mobile:false});
 const loaded=new Promise(ok=>events.set('Page.loadEventFired',ok));await cmd('Page.navigate',{url:pathToFileURL(resolve(file)).href});await loaded;
 const r=await cmd('Runtime.evaluate',{expression:inPage,awaitPromise:true,returnByValue:true});ws.close();await fetch(`http://127.0.0.1:${port}/json/close/${t.id}`);
 if(!r.result?.value)throw new Error(file+' '+JSON.stringify(r));
 let html=readFileSync(file,'utf8');
 for(const v of JSON.parse(r.result.value)){
  const a=html.indexOf(`data-language="${v.lang}"`),n=html.indexOf('data-language="',a+20),b=n<0?html.length:n;let part=html.slice(a,b),i=0;
  part=part.replace(/(<section class="sheet[^>]*style="[^"]*?)(?:;--f:[^;"]*)?"/,(m,x)=>`${x};--f:${v.f}pt"`);
  if(v.moved){const x=part.indexOf('<div class="pg"'),y=part.indexOf('</section><nav class="page-navigation');part=part.slice(0,x)+v.html.join('')+part.slice(y)}
  part=part.replace(/<div class="pg"(?: style="[^"]*")?>/g,()=>`<div class="pg" style="--lh:${v.pages[i++].lh}">`);
  html=html.slice(0,a)+part+html.slice(b);
  const bad=v.f<9.5||v.pages.some(p=>p.fill<.84||p.fill>1);
  console.log(bad?'REVISAR':'ok     ',file.slice(7,-5),v.lang,v.f+'pt',v.pages.map(p=>p.lh+' '+Math.round(p.fill*100)+'%').join(' | '));
 }
 writeFileSync(file,html);
}
try{let i=0;await Promise.all(Array.from({length:4},async()=>{while(i<files.length)await fit(files[i++])}))}
finally{proc.kill();await new Promise(ok=>proc.on('exit',ok));rmSync(dir,{recursive:true,force:true,maxRetries:5})}
