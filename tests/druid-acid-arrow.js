/* Melf's Acid Arrow on the druid list (v1.835): dashboard filter, picker, phone picker, phone -> dashboard sync. */
const {chromium}=require('playwright');const path=require('path');const assert=require('assert');
const FB=require(path.join(__dirname,'fb-mock.js'));
const ROOT=path.resolve(__dirname,'..');const CODE='testcode12345678';const N="Melf's Acid Arrow",K='s:'+N;
(async()=>{const store={};const b=await chromium.launch();const errs=[];
 const c1=await b.newContext({viewport:{width:1280,height:900}}),c2=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 for(const c of [c1,c2])await c.route(/firebasedatabase\.app/,FB(store));
 const dm=await c1.newPage(),ph=await c2.newPage();[dm,ph].forEach(p=>p.on('pageerror',e=>errs.push(e.message)));
 await dm.goto('file://'+ROOT+'/index.html');await dm.waitForTimeout(1200);
 await dm.evaluate(code=>{S.pu={code:code,lock:false};S.party=[];tpMake().forEach(m=>S.party.push(m));
  const d=S.party.find(m=>m.id==='tp-druid');d.className='Druid (Circle of the Moon)';d.pr=[];
  save();render()},CODE);
 await dm.waitForTimeout(1500);await dm.reload();await dm.waitForTimeout(1200);
 // Spells tab, class filter Druid
 const row=await dm.evaluate(()=>{ui.tab='Spells';ui.spTab='';spS().cl='Druid';spS().q='acid arrow';const d=document.createElement('div');d.innerHTML=spListHtml();return d.innerText});
 assert(row.includes(N)&&/Circle of the Land \(swamp\)/.test(row),row);
 // dashboard picker, real clicks; a non-swamp druid is not blocked
 await dm.evaluate(()=>{ui.tab='Party';render();pkOpen('tp-druid')});await dm.fill('#pkq','acid arrow');
 const tile=dm.locator('#pkl .pkt');assert.equal(await tile.count(),1);assert(/swamp/.test(await tile.innerText()));
 await tile.locator('.pkn span').first().click();
 assert(await dm.evaluate(k=>S.party.find(m=>m.id==='tp-druid').pr.includes(k),K));
 await tile.locator('.pkn span').first().click();
 assert(!await dm.evaluate(k=>S.party.find(m=>m.id==='tp-druid').pr.includes(k),K));
 await dm.locator('[data-pk="done"]').click();
 // level gate: spell level 2 needs druid 3; clerics do not get it
 const g=await dm.evaluate(k=>{const has=(cls,lv)=>{const m=JSON.parse(JSON.stringify(S.party.find(x=>x.id==='tp-druid')));m.className=cls;m.level=lv;m.kn=[];m.pr=[];return pkSource(m,pcSpC(m)).some(s=>s.k===k)};return[has('Druid',2),has('Druid',3),has('Cleric',5)]},K);
 assert.deepEqual(g,[false,true,false]);
 await dm.evaluate(()=>spsTick());await dm.waitForTimeout(700);
 // phone: pick it, then the dashboard receives it
 await ph.goto('file://'+ROOT+'/companion.html?c='+CODE);await ph.evaluate(()=>{localStorage.setItem('pu-name','Test Druid 8');localStorage.setItem('pu-sec','spells')});await ph.reload();await ph.waitForTimeout(2200);
 await ph.click('[data-sp="pick"]');await ph.waitForTimeout(300);
 await ph.fill('#pkq','acid arrow');await ph.waitForTimeout(200);
 const r=ph.locator('#pkb [data-k="'+K+'"]');assert(await r.count()>0,'not in phone picker');
 assert(/Circle of the Land \(swamp\)/.test(await ph.locator('#pkb').innerText()));
 if(process.env.SHOT){await r.first().scrollIntoViewIfNeeded();await ph.screenshot({path:process.env.SHOT})}
 await ph.locator('#pkb [data-k="'+K+'"]:not([data-sp="tg"])').first().click();await ph.waitForTimeout(1500);
 assert(JSON.stringify(store.parties[CODE].spells['tp-druid'].pr||'').includes('Acid Arrow'),'phone did not send');
 await dm.evaluate(()=>spsTick());await dm.waitForTimeout(800);
 assert(await dm.evaluate(k=>S.party.find(m=>m.id==='tp-druid').pr.includes(k),K),'dashboard rejected it');
 assert.deepEqual(errs,[]);console.log('PASS druid-acid-arrow');await b.close()})().catch(e=>{console.error('FAIL',e);process.exit(1)});
