const {chromium}=require('playwright');const path=require('path');
const FB=require('/tmp/claude-0/-home-claude/461bb31e-6f97-5088-9ef8-2c851f765933/scratchpad/fb.js');
const ROOT=path.resolve(__dirname,'..');const CODE='testcode12345678';const SC='/tmp/claude-0/-home-claude/461bb31e-6f97-5088-9ef8-2c851f765933/scratchpad/';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const store={};const b=await chromium.launch();
 const dmCtx=await b.newContext({viewport:{width:1280,height:900}});await dmCtx.route(/firebasedatabase\.app/,FB(store));
 const phCtx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 let mode='ok';await phCtx.route(/firebasedatabase\.app/,async r=>{if(mode==='deny'&&/spells/.test(r.request().url()))return r.fulfill({status:401,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:JSON.stringify({error:'Permission denied'})});if(mode==='off')return r.abort();return FB(store)(r)});
 const dm=await dmCtx.newPage(),ph=await phCtx.newPage();const errs=[];
 [dm,ph].forEach((p,i)=>{p.on('pageerror',e=>errs.push((i?'phone':'dm')+' pageerror: '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|Failed to load resource/.test(m.text()))errs.push((i?'phone':'dm')+' console: '+m.text())})});
 await dm.goto('file://'+ROOT+'/index.html');await dm.waitForTimeout(1200);
 await dm.evaluate((code)=>{S.pu={code:code,lock:false};S.party=[];tpMake().forEach(m=>S.party.push(m));save();render()},CODE);
 await dm.evaluate(()=>spsTick());await dm.waitForTimeout(600);
 const open=async(name,sec)=>{await ph.goto('file://'+ROOT+'/companion.html?c='+CODE);await ph.evaluate(([n,s])=>{localStorage.setItem('pu-name',n);localStorage.setItem('pu-sec',s);localStorage.removeItem('pu-sp-pend')},[name,sec]);await ph.reload();await ph.waitForTimeout(2200)};
 // rogue: non-caster
 await open('Test Rogue 8','spells');console.log('ROGUE:',(await ph.locator('#sp-main').innerText()).slice(0,300).replace(/\n/g,' | '));
 // ranger: known caster
 await open('Test Ranger 8','spells');console.log('RANGER:',(await ph.locator('#sp-main').innerText()).slice(0,900).replace(/\n/g,' | '));
 await ph.screenshot({path:SC+'ph_ranger.png',fullPage:true});
 // lock
 await dm.evaluate(()=>{S.pu.lock=true;save();SPS.ok=0;return spsTick()});await dm.waitForTimeout(700);
 await open('Test Druid 8','spells');console.log('LOCKED druid btn disabled:',await ph.locator('[data-sp="pick"]').isDisabled(),'|',(await ph.locator('.spwarn').innerText()).slice(0,120));
 await dm.evaluate(()=>{S.pu.lock=false;save();return spsTick()});await dm.waitForTimeout(700);
 // library
 await open('Test Druid 8','spells');await ph.click('[data-sp="sec"][data-v="lib"]');await ph.waitForTimeout(300);
 console.log('LIB count:',(await ph.locator('#splist .pumute').first().innerText()));
 await ph.fill('#splq','fireball');await ph.waitForTimeout(200);console.log('LIB fireball:',(await ph.locator('#splist').innerText()).slice(0,200).replace(/\n/g,' | '));
 await ph.locator('#splist .sph').first().click();await ph.waitForTimeout(200);
 console.log('LIB expanded:',(await ph.locator('#splist .spb').first().innerText()).slice(0,420).replace(/\n/g,' | '));
 await ph.screenshot({path:SC+'ph_lib.png'});
 await ph.fill('#splq','');await ph.selectOption('#splc','Druid');await ph.selectOption('#spll','2');await ph.check('#splcc');await ph.waitForTimeout(200);
 console.log('LIB druid L2 conc:',(await ph.locator('#splist .pumute').first().innerText()));
 // druid picker: any druid spell up to L4
 await ph.click('[data-sp="sec"][data-v="mine"]');await ph.click('[data-sp="pick"]');await ph.waitForTimeout(300);
 const tk=await ph.$$('[data-sp="tick"]');console.log('druid picker tiles',tk.length);
 await ph.fill('#pkq','call lightning');await ph.waitForTimeout(200);await ph.locator('#pkb .sph').first().click();await ph.waitForTimeout(200);
 console.log('picker desc:',(await ph.locator('#pkb .spb').first().innerText()).slice(0,260).replace(/\n/g,' | '));
 await ph.screenshot({path:SC+'ph_pick2.png'});
 // full list: try to exceed limit
 await ph.fill('#pkq','');await ph.waitForTimeout(150);
 let added=0;for(let i=0;i<60;i++){const t=ph.locator('[data-sp="tick"]:not(.on)').first();if(!(await t.count()))break;await t.click();added++;await sleep(20);if((await ph.locator('#pkm').innerText()).includes('only prepare'))break}
 console.log('tried adding',added,'| msg:',await ph.locator('#pkm').innerText(),'| count',await ph.locator('#pkc').innerText());
 // offline
 mode='off';await ph.locator('[data-sp="tick"].on').first().click();await sleep(1500);console.log('OFFLINE status:',await ph.evaluate(()=>document.getElementById('spst')&&document.getElementById('spst').textContent),'| pend stored:',await ph.evaluate(()=>!!localStorage.getItem('pu-sp-pend')));
 mode='ok';await ph.click('[data-sp="done"]');await sleep(1500);console.log('after reconnect pend stored:',await ph.evaluate(()=>localStorage.getItem('pu-sp-pend')),'| remote count',(store.parties[CODE].spells['tp-druid'].pr.l||[]).length);
 // denied
 mode='deny';await ph.reload();await ph.waitForTimeout(2200);console.log('DENIED:',(await ph.locator('#sp-main').innerText()).slice(0,260).replace(/\n/g,' | '));
 mode='ok';
 console.log('ERRORS:',errs);await b.close()})().catch(e=>{console.error('FAIL',e);process.exit(1)});
