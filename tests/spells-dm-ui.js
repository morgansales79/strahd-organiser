const {chromium}=require('playwright');const path=require('path');
const FB=require('/tmp/claude-0/-home-claude/461bb31e-6f97-5088-9ef8-2c851f765933/scratchpad/fb.js');
const ROOT=path.resolve(__dirname,'..');const CODE='testcode12345678';const SC='/tmp/claude-0/-home-claude/461bb31e-6f97-5088-9ef8-2c851f765933/scratchpad/';
(async()=>{const store={};const b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1280,height:1000}});await ctx.route(/firebasedatabase\.app/,FB(store));
 const dm=await ctx.newPage();const errs=[];dm.on('pageerror',e=>errs.push(e.message));dm.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text()))errs.push(m.text())});
 await dm.goto('file://'+ROOT+'/index.html');await dm.waitForTimeout(1200);
 await dm.evaluate((code)=>{S.pu={code:code,lock:false,bk:{on:true,last:123,sig:"x",file:"f.txt"}};S.party=[];tpMake().forEach(m=>S.party.push(m));save();render()},CODE);
 await dm.waitForTimeout(1500);
 await dm.reload();await dm.waitForTimeout(1200);
 console.log('after reload pu:',await dm.evaluate(()=>JSON.stringify(S.pu)));
 // open treasure tab
 await dm.evaluate(()=>{ui.tab="Spells";ui.spTab="treasure";render()});await dm.waitForTimeout(2500);
 await dm.screenshot({path:SC+'dm_treasure.png'});
 console.log('card text:',(await dm.locator('text=Player spells').first().locator('xpath=..').innerText()).replace(/\n/g,' | ').slice(0,700));
 // toggle lock via the switch
 await dm.evaluate(()=>{var el=document.querySelector('[data-sps="lock"]');el.click()});await dm.waitForTimeout(1200);
 console.log('lock after switch:',await dm.evaluate(()=>S.pu.lock),'| remote lock:',store.parties[CODE].spells['tp-wizard'].info.lock);
 // long rest unlock
 await dm.evaluate(()=>{ui.tab="Party";render()});
 const rl=await dm.evaluate(()=>typeof restLong);console.log('restLong',rl);
 await dm.evaluate(()=>{try{restLong()}catch(e){window.__e=e.message}});await dm.waitForTimeout(1200);
 console.log('lock after long rest:',await dm.evaluate(()=>S.pu.lock),'| err:',await dm.evaluate(()=>window.__e||''),'| remote lock:',store.parties[CODE].spells['tp-wizard'].info.lock);
 // sandbox guard: no push from sandbox
 const before=JSON.stringify(store.parties[CODE].spells['tp-wizard']);
 await dm.evaluate(()=>{sbEnter();S.party[1].pr=["s:Magic Missile"];return spsTick()});await dm.waitForTimeout(800);
 console.log('sandbox push blocked:',JSON.stringify(store.parties[CODE].spells['tp-wizard'])===before);
 await dm.evaluate(()=>sbLeave());
 // party tab: caster card shows phone note after a phone change
 await dm.evaluate(()=>{ui.tab="Party";render()});
 store.parties[CODE].spells['tp-wizard'].pr={l:["s:Shield","s:Fireball"],v:9,t:Date.now(),w:"Test Wizard 8"};
 await dm.evaluate(()=>spsTick());await dm.waitForTimeout(900);
 console.log('wizard pr now:',await dm.evaluate(()=>JSON.stringify(S.party.find(m=>m.id==="tp-wizard").pr)));
 console.log('toast:',await dm.evaluate(()=>{var e=document.getElementById("cltoast");return e?e.textContent:""}));
 console.log('note in Party tab:',await dm.evaluate(()=>/Phone update/.test(document.body.innerText)));
 // remote exceeding limit and invalid keys
 store.parties[CODE].spells['tp-wizard'].pr={l:["s:Shield","s:Nope","s:Wish","s:Fireball","s:Fireball"],v:10,t:Date.now(),w:"x"};
 await dm.evaluate(()=>spsTick());await dm.waitForTimeout(800);
 console.log('validated:',await dm.evaluate(()=>JSON.stringify(S.party.find(m=>m.id==="tp-wizard").pr)));
 await dm.screenshot({path:SC+'dm_party.png'});
 console.log('ERRORS',errs);await b.close()})().catch(e=>{console.error('FAIL',e);process.exit(1)});
