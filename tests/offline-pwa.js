// Offline install check: serve the folder over http, let the service workers install, go offline, reload.
// Both the DM app and the phone app must still open and work, with data kept.
const {chromium}=require('playwright');const path=require('path');const http=require('http');const fs=require('fs');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const TYPES={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.wasm':'application/wasm'};
(async()=>{const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,u);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
 const port=srv.address().port,base='http://127.0.0.1:'+port+'/';
 const b=await chromium.launch();const ctx=await b.newContext();await ctx.route(/firebasedatabase|googleapis|google\.com|gstatic/,r=>r.abort());
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(base+'index.html');await p.waitForTimeout(1500);
 const sw=await p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return !!r.active});ok(sw,'DM service worker installed');
 await p.evaluate(()=>{S.party=tpMake().slice(0,2);S.party[0].name="Offline Hero";save()});await p.waitForTimeout(800);
 const v=await p.evaluate(()=>APPLABEL);
 await p.waitForTimeout(4000); // let the precache finish (OCR files too)
 await ctx.setOffline(true);await p.reload();await p.waitForTimeout(1500);
 const off=await p.evaluate(()=>({name:S.party[0]&&S.party[0].name,v:APPLABEL,nav:document.getElementById('nav').innerText.length,tabs:[...document.querySelectorAll('#nav [data-t]')].length})).catch(e=>({err:e.message}));
 ok(off.name==="Offline Hero"&&off.v===v&&off.tabs>10,'DM app opens offline with data kept (v'+off.v+')');
 const tabsOk=await p.evaluate(()=>{var bad=[];[...document.querySelectorAll('#nav [data-t]')].map(b=>b.dataset.t).forEach(t=>{try{ui.tab=t;render();if(document.getElementById('main').innerText.length<5)bad.push(t)}catch(e){bad.push(t+': '+e.message)}});return bad});
 ok(tabsOk.length===0,'every DM tab opens offline '+tabsOk.join(','));
 const ocr=await p.evaluate(async()=>{const c=await caches.open((await caches.keys()).find(k=>/strahd-organiser-v/.test(k)));return (await c.keys()).map(r=>r.url.split('/').slice(-2).join('/'))});
 ok(ocr.some(u=>/eng\.traineddata/.test(u))&&ocr.some(u=>/pdf\.worker/.test(u)),'scanner and PDF files cached for offline use');
 await ctx.setOffline(false);
 const ph=await ctx.newPage();ph.on('pageerror',e=>errs.push('phone: '+e.message));
 await ph.goto(base+'companion.html?c=offlinetest123456');await ph.waitForTimeout(2500);
 await ctx.setOffline(true);await ph.reload();await ph.waitForTimeout(1500);
 const pt=await ph.evaluate(()=>document.body.innerText.length).catch(()=>0);ok(pt>20,'phone app opens offline');
 ok(errs.length===0,'no page errors '+errs.join('|'));
 console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();srv.close();process.exit(fails?1:0)})();
