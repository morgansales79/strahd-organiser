// Google sync never swaps a newer game for an older one without asking (v1.836)
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');const http=require('http');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{
 const srv=http.createServer((q,r)=>{if(q.url!=='/'){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':'text/html'});fs.createReadStream(ROOT+'/index.html').pipe(r)});await new Promise(r=>srv.listen(0,r));const URL0='http://localhost:'+srv.address().port+'/';
 const b=await chromium.launch(),errs=[];const drive={rev:0,file:null};
 const dev=async()=>{const c=await b.newContext({viewport:{width:1280,height:900},acceptDownloads:true});
  await c.route(/^https:/,r=>{const u=r.request().url(),m=r.request().method();const J=o=>r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)});
   if(/upload\/drive/.test(u)){const t=r.request().postData();drive.file=JSON.parse(m==='PATCH'?t:t.split('\r\n\r\n')[2].split('\r\n--')[0]);return J({id:'F'})}
   if(/spaces=appDataFolder/.test(u))return J({files:drive.file?[{id:'F'}]:[]});if(/files\/F\?alt=media/.test(u))return J(drive.file);return r.abort()});
  return c};
 const open=async c=>{const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL0);await p.waitForTimeout(1200);await p.evaluate(()=>{window.google={accounts:{oauth2:{}}};GC.tok='t';GC.exp=Date.now()+9e6;ctHoldSet(true)});return p};
 const set=(p,d,extra)=>p.evaluate(([d,x])=>{S.day=d;S.hour=8;if(x)S.quests=x;save()},[d,extra||null]).then(()=>p.waitForTimeout(400));
 const day=p=>p.evaluate(()=>S.day),stored=p=>p.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).day),list=p=>p.evaluate(()=>svAll());
 // Google
 const A=await open(await dev()),B=await open(await dev());const sync=q=>q.evaluate(()=>syncDevice());
 await set(A,5);await sync(A);await B.evaluate(()=>gsetDirty(false));await B.evaluate(()=>{S.day=1;S.hour=0});await sync(B);ok(await day(B)===5,'second device loads the newer game');
 await set(A,9);await sync(A);await set(B,5);ok(await sync(B)==='conflict'&&await day(B)===5,'both changed: asks');
 await A.evaluate(()=>{GC.conf=null});await B.evaluate(()=>{GC.conf=null;const r=gcfg().lastRev;return drvPush('F',r+5)});
 await A.evaluate(()=>gsetDirty(false));ok(await sync(A)==='conflict'&&await day(A)===9,'an older game in Google does not silently replace a newer one');
 await A.evaluate(()=>{GC.open=true;gsDraw()});ok(/This device: Day 9.*further on[\s\S]*Google: Day 5/.test(await A.innerText('#gsov')),'the choice shows both game times');
 await A.evaluate(()=>{GC.conf=null});await A.evaluate(()=>drvPush('F',50));await set(A,2);ok(await sync(A)==='conflict'&&drive.file.data.day===9,'an older game does not silently overwrite a newer one in Google');
 await A.evaluate(()=>{document.querySelector('[data-gs="usegoogle"]')||gsDraw()});await A.locator('[data-gs="usegoogle"]').click();await A.waitForTimeout(500);ok(await day(A)===9&&(await list(A)).some(x=>x.day===2),'using Google keeps this device in Auto-saves');
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();srv.close();process.exit(fails?1:0)})();
