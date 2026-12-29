// Auto-saves every 15 minutes, restore, storage-full warning, and two windows (v1.836)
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
 const c1=await dev(),p=await open(c1);
 await p.evaluate(()=>{S.party=tpMake().slice(0,2)});await set(p,3);
 ok((await list(p)).length===1,'first auto-save made on opening');
 await p.evaluate(()=>{SV.at=Date.now()-899000;svTick()});await p.waitForTimeout(300);ok((await list(p)).length===1,'none before 15 minutes');
 await p.evaluate(()=>{SV.at=Date.now()-901000;svTick()});await p.waitForTimeout(400);let L=await list(p);ok(L.length===2&&L[0].day===3&&L[0].k==='Auto-save','saved after 15 minutes');
 await p.evaluate(()=>{SV.at=Date.now()-901000;svTick()});await p.waitForTimeout(300);ok((await list(p)).length===2,'nothing changed, no duplicate');
 await set(p,6);await p.reload();await p.waitForTimeout(1200);ok(await day(p)===6,'normal reload keeps the game');
 // restore with real clicks
 await p.evaluate(()=>{ui.tab='Dashboard';render()});await p.click('[data-sv="list"]');await p.waitForTimeout(400);if(process.env.SHOT)await p.screenshot({path:process.env.SHOT});
 const row=p.locator('#svov [data-sv="rest"]').first();await row.click();await p.waitForTimeout(300);ok(await day(p)===6,'one tap does not restore');
 const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#svov [data-sv="file"]').first().click()]);ok(JSON.parse(fs.readFileSync(await dl.path(),'utf8')).day===3,'auto-save downloads as a backup file');
 await p.locator('#svov [data-sv="rest"]').first().click();await p.waitForTimeout(900);
 ok(await day(p)===3&&await stored(p)===3,'second tap restores and saves');L=await list(p);ok(L[0].k==='Before restoring an auto-save'&&L[0].day===6,'the replaced game is kept first');
 // testing mode and pruning
 let n=(await list(p)).length;await p.evaluate(()=>{tmEnter();S.day=99;SV.at=0;svTick()});await p.waitForTimeout(300);ok((await list(p)).length===n,'testing mode is not auto-saved');await p.evaluate(()=>tmLeave());
 await p.evaluate(async()=>{for(let i=0;i<55;i++){S.day=100+i;await svStore('Auto-save')}});L=await list(p);ok(L.length>=48&&L.length<=49&&L[0].day===154,'old auto-saves pruned ('+L.length+')');
 // and two windows
 await set(p,10);const w=await open(c1);await w.evaluate(()=>{document.hasFocus=()=>false});await set(p,12);await w.waitForTimeout(300);ok(await day(w)===12,'the other window picks up the newer game');
 await w.evaluate(()=>{SV.raw='stale';S.day=1;save()});await w.waitForTimeout(500);ok(await stored(p)===12&&await day(w)===12,'a stale window cannot overwrite the game');await w.close();
 // storage full
 await p.evaluate(()=>{for(const k of [100000,1000,10])try{for(let i=0;;i++)localStorage.setItem('f'+k+'_'+i,'x'.repeat(k))}catch(e){}});
 await set(p,20,await p.evaluate(()=>S.quests.concat([{id:'big',name:'y'.repeat(200000)}])));await p.waitForTimeout(500);
 ok(await stored(p)===12&&await p.locator('#svbad').isVisible(),'storage full: a warning is shown');L=await list(p);ok(L[0].day===20,'storage full: the game still goes into Auto-saves');
 await p.evaluate(()=>{Object.keys(localStorage).filter(k=>/^f\d/.test(k)).forEach(k=>localStorage.removeItem(k));save()});await p.waitForTimeout(500);ok(await stored(p)===20&&await p.locator('#svbad').count()===0,'warning goes once saving works');
 // old set-aside copies move over
 await p.evaluate(()=>localStorage.setItem('cos-conflict-local',JSON.stringify({day:77,hour:1,party:[]})));await p.reload();await p.waitForTimeout(1500);
 ok((await list(p)).some(x=>x.day===77)&&await p.evaluate(()=>localStorage.getItem('cos-conflict-local'))===null,'copy set aside by an older version is moved to Auto-saves');
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();srv.close();process.exit(fails?1:0)})();
