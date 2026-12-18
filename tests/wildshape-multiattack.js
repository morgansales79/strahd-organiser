const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(800);
 for(const noauto of [false,true]){
 const r=await p.evaluate((noauto)=>{var o={};S.party=tpMake();S.combatants=[];S.noauto=noauto;ui.tab="Encounter";save();render();document.querySelector('[data-a="encparty"]').click();
  S.combatants.push({id:"m1",kind:"mon",name:"Ogre",init:"1",hp:"59",max:"59",ac:"11",conds:[]});S.combatants.forEach((c,i)=>{if(!c.init)c.init=String(10+i)});
  var c=S.combatants.find(x=>/Druid/.test((tgMemb(x)||{}).className||""));c.init="40";c.wsOn=true;c.wsName="Brown Bear";c.wsHp="34";c.wsMax="34";c.wsAc="11";save();render();advanceTurn();o.turn=S.turnId===c.id;
  var en=wsEnOf(c),ml=multiLim(en);o.N=ml.N;o.lim=JSON.stringify(ml.lim);o.atks=clAtks(c).map(x=>x.n);
  var btn=()=>[...document.querySelectorAll('[data-cl="hit"][data-id="'+c.id+'"]')].map(b=>b.textContent+(b.disabled?':off':':on'));o.b0=btn();
  function hit(i){clHitOpen(c.id,i);ui.ht.amt="5";ui.ht.tgt="m1";clHitGo()}
  var bi=o.atks.findIndex(x=>/bite/i.test(x)),ci=o.atks.findIndex(x=>/claw/i.test(x));
  hit(bi);o.b1=btn();o.t1=S.turnId===c.id;if(S.turnId===c.id){hit(ci);o.b2=btn();o.t2=S.turnId===c.id}return o},noauto);
 console.log(JSON.stringify(r));
 ok(r.turn&&r.N===2,'brown bear has Multiattack 2');
 ok(r.b0.every(x=>/:on$/.test(x)),'all attacks available at the start of the turn');
 ok(r.b1.some(x=>/Bite.*:off/i.test(x))&&r.b1.some(x=>/Claw.*:on/i.test(x)),'after the bite, Bite is greyed out and Claws still on ('+(noauto?'auto-end off':'auto-end on')+')');
 if(noauto)ok(r.b2&&r.b2.every(x=>/:off$/.test(x)),'after bite and claws every attack is greyed out');
 else ok(!r.t2||r.b2.every(x=>/:off$/.test(x)),'with auto-end on: turn moves on, or (bonus action left) every attack is greyed out');}
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
