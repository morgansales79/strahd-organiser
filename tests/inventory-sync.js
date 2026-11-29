// End-to-end test: organiser <-> phone inventory sync against an in-memory Firebase
const {chromium}=require('playwright');const path=require('path');
const FB=require('/tmp/claude-0/-home-claude/461bb31e-6f97-5088-9ef8-2c851f765933/scratchpad/fb.js');
const ROOT=path.resolve(__dirname,'..');const CODE='testcode12345678';const SHOT='/tmp/claude-0/-home-claude/461bb31e-6f97-5088-9ef8-2c851f765933/scratchpad/';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const store={};const b=await chromium.launch();
 const dmCtx=await b.newContext({viewport:{width:1280,height:900}});await dmCtx.route(/firebasedatabase\.app/,FB(store));
 const phCtx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});await phCtx.route(/firebasedatabase\.app/,FB(store));
 const dm=await dmCtx.newPage(),ph=await phCtx.newPage();const errs=[];
 [dm,ph].forEach((p,i)=>{p.on('pageerror',e=>errs.push((i?'phone':'dm')+' pageerror: '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push((i?'phone':'dm')+' console: '+m.text())})});
 ph.on('dialog',d=>d.accept());
 await dm.goto('file://'+ROOT+'/index.html');await dm.waitForTimeout(1200);
 const names=await dm.evaluate((code)=>{S.pu={code:code,lock:false};S.party=[];tpMake().slice(0,2).forEach(m=>S.party.push(m));var a=S.party[0];invAdd(a,"Dagger",2);invAdd(a,"Rope, hempen (50 feet)",1);invAdd(a,"Longsword",1);var it=eqFind("Longsword");eqPkSet(a,invSlotFor(a,it),"Longsword");save();render();return S.party.map(m=>m.name)},CODE);
 console.log('party',names);
 await dm.evaluate(()=>insTick());await dm.waitForTimeout(600);
 const inv=store.parties[CODE].inv;const keys=Object.keys(inv);ok(keys.length===2,'two characters published');
 const k0=keys.find(k=>inv[k].x.n===names[0]);ok(Object.keys(inv[k0].it).length===3,'3 items published for '+names[0]);
 ok(Object.keys(inv[k0].x.eq).length===1,'equipped longsword published');
 await dm.evaluate(()=>insTick());await dm.waitForTimeout(400);
 ok(Object.keys(store.parties[CODE].inv[k0].it).length===3,'second tick changes nothing');
 // phone
 await ph.goto('file://'+ROOT+'/companion.html?c='+CODE);await ph.evaluate((n)=>{localStorage.setItem('pu-name',n);localStorage.setItem('pu-sec','inv')},names[0]);await ph.reload();await ph.waitForTimeout(2500);
 let txt=await ph.locator('#inv-main').innerText();console.log(txt.slice(0,300).replace(/\n/g,' | '));
 ok(/Dagger/.test(txt)&&/Longsword/.test(txt),'phone lists the items');
 ok(await ph.locator('[data-iv="eqt"]:checked').count()===1,'longsword shows equipped');
 await ph.screenshot({path:SHOT+'iv_carried.png'});
 // qty inc on dagger
 const dagRow=ph.locator('.ivr',{hasText:'Dagger'}).first();await dagRow.locator('[data-iv="inc"]').click();await sleep(1200);
 ok(Object.values(store.parties[CODE].inv[k0].it).some(r=>r.n==='Dagger'&&r.q===3),'dagger qty 3 in database');
 // note
 const nt=ph.locator('.ivr',{hasText:'Dagger'}).first().locator('.ivnote');await nt.fill('Sam\'s spare');await nt.blur();await sleep(1200);
 ok(Object.values(store.parties[CODE].inv[k0].it).some(r=>r.n==='Dagger'&&r.note==="Sam's spare"),'note saved');
 // add item via Add tab
 await ph.click('[data-iv="tab"][data-v="add"]');await ph.fill('#ivq','shortbow');await sleep(300);await ph.locator('.ivr',{has:ph.locator('b',{hasText:/^Shortbow$/})}).locator('[data-iv="add"]').click();await sleep(1200);
 ok(Object.values(store.parties[CODE].inv[k0].it).some(r=>/Shortbow/i.test(r.n)),'shortbow added');
 await ph.screenshot({path:SHOT+'iv_add.png'});
 // custom item
 await ph.fill('#ivq','');await ph.click('[data-iv="custom"]');await ph.fill('[data-ivf="n"]','Sunblade Pendant');await ph.fill('[data-ivf="pr"]','Glows warmly near undead.');await ph.click('[data-iv="fsave"]');await sleep(1200);
 ok(Object.values(store.parties[CODE].inv[k0].it).some(r=>r.n==='Sunblade Pendant'&&r.cu),'custom item stored with definition');
 // info
 await ph.locator('[data-iv="info"]').first().click();await ph.waitForTimeout(300);await ph.screenshot({path:SHOT+'iv_info.png'});ok(/Look it up/.test(await ph.locator('#ivov').innerText()),'info panel opens');await ph.click('[data-iv="ox"]');
 // equip a dagger via toggle
 await ph.fill('#ivq','');await ph.click('[data-iv="tab"][data-v="carried"]');await sleep(200);
 await ph.locator('.ivr',{hasText:'Dagger'}).first().locator('[data-iv="eqt"]').check();await sleep(1200);
 ok(!!(store.parties[CODE].inv[k0].rq),'equip request written');
 // DM pulls
 await dm.evaluate(()=>insTick());await dm.waitForTimeout(800);
 const dmState=await dm.evaluate(()=>{var m=S.party[0];return{inv:invOf(m).map(r=>r.n+' x'+r.q+(r.note?' ['+r.note+']':'')),eq:invSlotNames(m),log:m.invlog.slice(0,8).map(x=>x.x),custom:S.items.map(i=>i.n)}});console.log(JSON.stringify(dmState,null,1));
 ok(dmState.inv.some(x=>/^Dagger x3 \[Sam's spare\]/.test(x)),'DM has dagger x3 with note');
 ok(dmState.inv.some(x=>/Shortbow/.test(x)),'DM has shortbow');
 ok(dmState.custom.indexOf('Sunblade Pendant')>-1,'DM created custom item definition');
 ok(dmState.eq.indexOf('Dagger')>-1,'DM equipped dagger from phone request');
 ok(dmState.log.some(x=>/phone/.test(x)),'log entries tagged phone');
 ok(!store.parties[CODE].inv[k0].rq,'request cleared');
 ok(dmState.inv.length===5,'no duplicate rows ('+dmState.inv.length+')');
 // DM edits, phone sees
 await dm.evaluate(()=>{var m=S.party[0],r=invOf(m).filter(x=>x.n==='Longsword')[0];r.q=2;save()});await dm.evaluate(()=>insTick());await dm.waitForTimeout(600);
 await ph.evaluate(()=>{});await sleep(4500);txt=await ph.locator('#inv-main').innerText();ok(/Longsword/.test(txt),'phone refreshed');
 const q=await ph.locator('.ivr',{hasText:'Longsword'}).first().locator('[data-ivqty]').inputValue();ok(q==='2','phone sees DM qty change ('+q+')');
 // move to other character
 await ph.locator('.ivr',{hasText:'Rope'}).first().locator('[data-iv="mv"]').click();await ph.waitForTimeout(300);await ph.screenshot({path:SHOT+'iv_move.png'});await ph.click('[data-iv="mvgo"]');await sleep(1500);
 const other=Object.keys(store.parties[CODE].inv).find(k=>k!==k0);ok(Object.values(store.parties[CODE].inv[other].it||{}).some(r=>/Rope/.test(r.n)),'rope moved to second character');
 ok(!Object.values(store.parties[CODE].inv[k0].it).some(r=>/Rope/.test(r.n)),'rope gone from first character');
 await dm.evaluate(()=>insTick());await dm.waitForTimeout(800);
 const mv=await dm.evaluate(()=>S.party.map(m=>invOf(m).map(r=>r.n).join(',')));console.log(mv);ok(/Rope/.test(mv[1])&&!/Rope/.test(mv[0]),'DM sees the move');
 // view another character on phone, delete item
 await ph.selectOption('#ivwho',other);await sleep(400);await ph.locator('.ivr',{hasText:'Rope'}).first().locator('[data-iv="del"]').click();await sleep(1200);
 await dm.evaluate(()=>insTick());await dm.waitForTimeout(800);
 ok(await dm.evaluate(()=>!invOf(S.party[1]).some(r=>/Rope/.test(r.n))),'DM sees removal of rope from the other character');
 // unequip longsword on phone, no slot message path: equip 4th weapon
 await dm.evaluate(()=>insTick());
 console.log('errors:',errs.length?errs:'none');ok(errs.length===0,'no page errors');
 console.log(fails?fails+' FAILURES':'ALL PASSED');await b.close();process.exit(fails?1:0)})();
