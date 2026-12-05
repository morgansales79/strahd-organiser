// Modes audit: Testing mode must not reach the phones (Firebase) or the real game; crafting toggles one at a time;
// Practice and Harvest inside Testing mode leave the real game untouched.
const {chromium}=require('playwright');const path=require('path');const FB=require(path.join(__dirname,'fb-mock.js'));
const ROOT=path.resolve(__dirname,'..');const CODE='testcode12345678';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const store={};const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900}});
 const writes=[];const fb=FB(store);await ctx.route(/firebasedatabase\.app/,r=>{const q=r.request();if(q.method()!=='GET')writes.push(q.method()+' '+new URL(q.url()).pathname.replace('/parties/'+CODE,''));return fb(r)});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(1000);
 // --- crafting toggles one at a time
 const tg=await p.evaluate(()=>{var o={};S.party=tpMake().slice(0,2);var nav=()=>document.getElementById("nav").innerText;
  S.craft.alch=true;S.craft.cook=false;ui.tab="Crafting";render();o.aTab=/Crafting/.test(nav());o.aRec=crRecipes("alch").length;o.aMain=document.getElementById("main").innerText;o.aHasCook=/Cook/.test(o.aMain);
  S.craft.alch=false;S.craft.cook=true;ui.tab="Crafting";render();o.cTab=/Crafting/.test(nav());o.cRec=crRecipes("cook").length;o.cMain=document.getElementById("main").innerText;o.cHasBrew=/\bBrew\b/.test(o.cMain);
  S.craft.alch=false;S.craft.cook=false;render();o.offTab=/Crafting/.test(nav());o.tabAfter=ui.tab;return o});
 ok(tg.aTab&&tg.aRec>0,'alchemy only: Crafting tab with alchemy recipes');ok(tg.cTab&&tg.cRec>0,'cooking only: Crafting tab with cooking recipes');ok(!tg.offTab&&tg.tabAfter==="Dashboard",'both off: tab hidden, back to Dashboard');
 console.log('alch-only screen:',tg.aMain.slice(0,160).replace(/\n/g,' | '));console.log('cook-only screen:',tg.cMain.slice(0,160).replace(/\n/g,' | '));
 // --- set up the real game with a party purse code, publish once
 await p.evaluate((code)=>{S.pu={code:code,lock:false};S.craft.alch=true;S.craft.cook=true;var m=S.party[0];m.inv=[];invAdd(m,"Dagger",1);save();render()},CODE);
 await p.evaluate(()=>Promise.all([insTick(),spsTick()]));await sleep(1500);
 const realInv=JSON.stringify(store.parties&&store.parties[CODE]&&store.parties[CODE].inv||null);
 ok(writes.length>0,'normal mode publishes to the phones ('+writes.length+' writes)');
 const realSave=await p.evaluate(()=>localStorage.getItem(KEY));
 // --- enter Testing mode and do everything that could reach the phones
 writes.length=0;
 const t=await p.evaluate(()=>{var o={};o.en0=S.enemies.length;tmEnter();o.on=TSM.on;var m=S.party[0];
  invAdd(m,"Longsword",1);m.name="TEST RENAMED";save();
  try{ltAddAll({lines:[{on:true,kind:"coin",d:{gp:"7"},note:"test loot"},{on:true,kind:"item",name:"Test gem",qty:"1",val:"10",dest:"T"}],src:"Testing mode loot"},false);o.loot=true}catch(e){o.loot="threw "+e.message}
  try{PUA.add({k:"coin",d:{gp:3},note:"direct test"})}catch(e){}
  try{insTick();spsTick();puRoster()}catch(e){o.err=e.message}
  try{restLong()}catch(e){}
  o.queue=(PUA.P.queue||[]).length;return o});
 await sleep(5000);
 ok(t.on,'testing mode on');
 const tmWrites=writes.slice();console.log('Firebase writes during Testing mode:',JSON.stringify(tmWrites));
 ok(!tmWrites.some(w=>/\/inv\//.test(w)),'Testing mode: no inventory sent to phones');
 ok(!tmWrites.some(w=>/\/spells|\/sp\//.test(w)),'Testing mode: no spells sent to phones');
 ok(!tmWrites.some(w=>/\/log\//.test(w)),'Testing mode: loot/coin NOT written to the party treasure log');
 ok(!tmWrites.some(w=>/\/roster/.test(w)),'Testing mode: party roster NOT sent to phones');
 const logNow=JSON.stringify(store.parties&&store.parties[CODE]&&store.parties[CODE].log||{});
 ok(!/Testing mode loot|direct test|Test gem/.test(logNow),'phones cannot see test loot in the treasure log');
 // --- Practice + harvest + cooking inside Testing mode
 const pr=await p.evaluate(()=>{var o={};var m=S.party[0];m.sheet="Tool proficiencies: Alchemist's supplies, Cook's utensils";
  var e={id:uid(),name:"Wolf",statblock:"Medium beast, unaligned\nAC 13 | HP 11\nSTR 12 (+1) DEX 15 (+2) CON 12 (+1) INT 3 (-4) WIS 12 (+1) CHA 6 (-2)\nChallenge 1/4 (50 XP)",hp:"11"};S.enemies.push(e);
  var c={id:uid(),kind:"mon",ref:e.id,name:"Wolf",hp:"0",max:"11",init:"",dex:"",ac:""};S.combatants.push(c);crSweep();ui.tab="Crafting";ui.crT="harvest";render();
  ui.crH={rec:{},man:{n:"",type:"beast",size:"medium",cr:"0"}};ui.crH.rec[c.id]={meat:"20",reg:"30",rt:""};CRX.hvDo(c.id,false);CRX.a_hvadd2();o.meat=invOf(m).some(x=>x.n==="Wolf meat");
  ui.crPrac=true;var K=crK();K.run=null;K.kind="alch";K.rec="Potion of Superior Healing";K.ref=[];K.who=m.id;ui.crT="brew";render();CRX.a_begin();o.pracBegan=!!K.run;
  while(K.run&&!K.run.done&&!K.run.ruined){K.tot="40";K.d20="15";CRX.stageDo(false)}o.pracDone=K.run&&K.run.done;ui.crPrac=false;
  K.run=null;K.kind="cook";K.rec="Hunter's Stew";invAdd(m,"Produce (Common)",1);ui.crT="cook";render();CRX.a_begin();o.cook=!!K.run;K.tot="30";K.d20="15";CRX.stageDo(false);var V=K.run.out&&K.run.out.serve;if(V){V.sv=[m.id];CRX.a_serve()}
  o.buf=S.craft.buf.length;return o});
 ok(pr.meat,'harvest in Testing mode adds wolf meat to the copy');ok(pr.pracBegan&&pr.pracDone,'Practice brew in Testing mode (no ingredients) completes');ok(pr.cook&&pr.buf>0,'cooking in Testing mode gives Well Fed on the copy');
 await sleep(800);
 ok(await p.evaluate(()=>localStorage.getItem(KEY))===realSave,'real save untouched during all of that');
 // --- exit and check
 writes.length=0;
 const ex=await p.evaluate(()=>{tmLeave();var m=S.party[0];return{on:TSM.on,name:m.name,inv:invOf(m).map(x=>x.n).join(","),buf:S.craft.buf.length,en:S.enemies.length,queue:(PUA.P.queue||[]).length,log:JSON.stringify(PUA.P.log||{})}});
 ok(!ex.on&&ex.name!=="TEST RENAMED"&&ex.inv==="Dagger"&&ex.buf===0&&ex.en===t.en0,'exit: real party, inventory, buffs and enemies as before');
 ok(!/Testing mode loot|direct test|Test gem/.test(ex.log)&&ex.queue===0,'exit: no test loot left in the purse log or send queue');
 await p.evaluate(()=>Promise.all([insTick(),spsTick()]));await sleep(1500);
 ok(JSON.stringify(store.parties[CODE].inv)===realInv,'after exit the phones still show the real inventory');
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
