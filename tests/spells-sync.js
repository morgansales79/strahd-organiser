// End-to-end test: organiser <-> phone spell sync against an in-memory Firebase
const {chromium}=require('playwright');const path=require('path');
const FB=require('/tmp/claude-0/-home-claude/461bb31e-6f97-5088-9ef8-2c851f765933/scratchpad/fb.js');
const ROOT=path.resolve(__dirname,'..');const CODE='testcode12345678';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const store={};const b=await chromium.launch();
 const dmCtx=await b.newContext({viewport:{width:1280,height:900}});await dmCtx.route(/firebasedatabase\.app/,FB(store));
 const phCtx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});await phCtx.route(/firebasedatabase\.app/,FB(store));
 const dm=await dmCtx.newPage(),ph=await phCtx.newPage();const errs=[];
 [dm,ph].forEach((p,i)=>{p.on('pageerror',e=>errs.push((i?'phone':'dm')+' pageerror: '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push((i?'phone':'dm')+' console: '+m.text())})});
 await dm.goto('file://'+ROOT+'/index.html');await dm.waitForTimeout(1200);
 const names=await dm.evaluate((code)=>{S.pu={code:code,lock:false};S.party=[];tpMake().forEach(m=>S.party.push(m));save();render();return S.party.map(m=>m.name+' | '+m.className+' | '+m.level+' | '+m.id)},CODE);
 console.log('party:',names);
 await dm.evaluate(()=>spsTick());await dm.waitForTimeout(800);
 const sp=store.parties&&store.parties[CODE]&&store.parties[CODE].spells;console.log('published nodes:',sp?Object.keys(sp):null);
 const first=sp&&Object.keys(sp).map(k=>[k,sp[k].info&&sp[k].info.n,sp[k].info&&sp[k].info.cls,sp[k].pr&&JSON.stringify(sp[k].pr)]);console.log(first);
 const wiz=Object.keys(sp).find(k=>sp[k].info.n==='Test Wizard 8');console.log('wizard info:',JSON.stringify(sp[wiz].info).slice(0,700));
 // phone
 await ph.goto('file://'+ROOT+'/companion.html?c='+CODE);await ph.evaluate(()=>{localStorage.setItem('pu-name','Test Wizard 8');localStorage.setItem('pu-sec','spells')});await ph.reload();await ph.waitForTimeout(2500);
 await ph.screenshot({path:'/tmp/claude-0/-home-claude/461bb31e-6f97-5088-9ef8-2c851f765933/scratchpad/ph_mine.png'});
 console.log('phone text:',(await ph.locator('#sp-main').innerText()).slice(0,600).replace(/\n/g,' | '));
 // open picker
 await ph.click('[data-sp="pick"]');await ph.waitForTimeout(400);
 await ph.screenshot({path:'/tmp/claude-0/-home-claude/461bb31e-6f97-5088-9ef8-2c851f765933/scratchpad/ph_pick.png'});
 const tiles=await ph.$$('[data-sp="tick"]');console.log('picker tiles:',tiles.length);
 await tiles[0].click();await sleep(100);const t2=await ph.$$('[data-sp="tick"]');await t2[1].click();await sleep(1500);
 console.log('remote pr after phone:',JSON.stringify(store.parties[CODE].spells[wiz].pr));
 await dm.evaluate(()=>spsTick());await dm.waitForTimeout(800);
 console.log('DM wizard pr:',await dm.evaluate((id)=>JSON.stringify(S.party.find(m=>m.id===id).pr),wiz));
 // DM changes, phone sees it
 await dm.evaluate((id)=>{var m=S.party.find(x=>x.id===id);m.pr=m.pr.slice(0,1);save()},wiz);await dm.evaluate(()=>spsTick());await dm.waitForTimeout(800);
 console.log('remote pr after DM:',JSON.stringify(store.parties[CODE].spells[wiz].pr));
 await ph.click('[data-sp="done"]');await ph.evaluate(()=>{});await sleep(300);await ph.reload();await ph.waitForTimeout(2200);
 console.log('phone prepared header:',(await ph.locator('.spcard h3').nth(1).innerText()).replace(/\n/g,' '));
 console.log('ERRORS:',errs);
 await b.close()})().catch(e=>{console.error('FAIL',e);process.exit(1)});
