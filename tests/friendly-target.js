// Friendlies are greyed out as attack targets and unlock with a double tap (mind control), from both sides.
const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900},hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(800);
 const ids=await p.evaluate(()=>{S.party=tpMake();S.combatants=[];S.round=1;S.turnId="";S.noauto=true;ui.tab="Encounter";save();render();document.querySelector('[data-a="encparty"]').click();
  const sb="Armor Class 11\nHit Points 59\nSTR 19 (+4) DEX 8 (-1) CON 16 (+3) INT 5 (-3) WIS 7 (-2) CHA 7 (-2)\nACTIONS\nGreatclub. Melee Weapon Attack: +6 to hit, reach 5 ft., one target. Hit: 13 (2d8 + 4) bludgeoning damage.";
  S.enemies.push({id:"e1",name:"Ogre",statblock:sb,npc:false},{id:"e2",name:"Ireena",statblock:sb,npc:true});
  S.combatants.push({id:"m1",kind:"mon",ref:"e1",name:"Ogre 1",init:"30",hp:"59",max:"59",ac:"11",conds:[]},{id:"m2",kind:"mon",ref:"e1",name:"Ogre 2",init:"29",hp:"59",max:"59",ac:"11",conds:[]},{id:"m3",kind:"mon",ref:"e1",name:"Ogre 3",init:"28",hp:"0",max:"59",ac:"11",conds:[]},{id:"n1",kind:"mon",ref:"e2",name:"Ireena",init:"27",hp:"30",max:"30",ac:"11",conds:[]});
  S.combatants.forEach((c,i)=>{if(!c.init)c.init=String(10+i)});save();render();
  const pcs=S.combatants.filter(c=>c.kind==="pc"&&tgMemb(c));const cast=pcs.find(c=>pcCast(tgMemb(c)).length);return{a:pcs[0].id,b:pcs.find(c=>c!==pcs[0]&&c!==cast).id,cast:cast.id,n:pcs.length}});
 console.log(JSON.stringify(ids));
 const dbl=async sel=>{const h=p.locator(sel);await h.tap();await h.tap()};
 const S1=await p.evaluate(({a})=>{document.querySelectorAll('#exhpop').forEach(x=>x.style.display='none');clHitOpen(a,0);return 1},ids);
 const clearPops=async()=>{await p.waitForTimeout(100);await p.evaluate(()=>{['exhpop','atkpop','cltoast','downpop'].forEach(i=>{const e=document.getElementById(i);if(e)e.style.display='none'})});await p.waitForTimeout(800)};/* closed windows fade out as copies */
 await clearPops();
 // party weapon attack
 const row='#hitov [data-ff="'+ids.b+'"]';
 ok(await p.locator('#hitov [data-ff]').count()===ids.n-1+1,'player attack: rest of the party and the NPC are greyed out');
 ok(await p.locator('#hitov input[data-id="m1"]').count()===1&&await p.locator('#hitov input[data-id="'+ids.b+'"]').count()===0,'player attack: enemies as before, friend not selectable');
 await p.locator(row).tap();await p.waitForTimeout(800);
 ok(await p.locator(row).count()===1,'one tap does not unlock');
 await p.locator(row).tap();await p.waitForTimeout(50);await p.locator('#hitov [data-ff="n1"]').tap();await p.waitForTimeout(700);
 ok(await p.locator('#hitov [data-ff]').count()===ids.n,'taps on two different friends do not unlock');
 if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'1.png'});
 await dbl(row);
 ok(await p.locator('#hitov input[data-id="'+ids.b+'"]:checked').count()===1,'double tap unlocks and selects the friend');
 if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'2.png'});
 const h0=await p.evaluate(id=>clTot(clCmb(id)),ids.b);
 await p.fill('#clhamt','3');await p.click('#hitov [data-clc="ht-go"]');
 ok(await p.evaluate(id=>clTot(clCmb(id)),ids.b)===h0-3||h0<3,'damage is taken off the friend');
 await clearPops();
 await p.evaluate(a=>clHitOpen(a,0),ids.a);await clearPops();
 ok(await p.locator(row).count()===1,'next attack starts greyed out again');await p.evaluate(()=>clHide('hitov'));
 // enemy attack
 await clearPops();await p.evaluate(()=>tgOpen('m1',0));await p.waitForTimeout(700);await clearPops();
 ok(await p.locator('#tgpop [data-ff]').count()===1&&await p.locator('#tgpop [data-ff="m2"]').count()===1,'enemy attack: the other live enemy is greyed out, defeated one left out');
 ok(await p.locator('#tgpop input[data-tg="sel"][data-id="n1"]').count()===1,'enemy attack: party and NPCs as before');
 await dbl('#tgpop [data-ff="m2"]');
 ok(await p.locator('#tgpop input[data-id="m2"]:checked').count()===1,'enemy attack: double tap unlocks and selects');
 if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'3.png'});
 await p.evaluate(()=>{window._r=Math.random;Math.random=()=>0.8});await p.click('#tgpop [data-tg="roll"]');await p.click('#tgpop [data-tg="apply"]');await p.evaluate(()=>{Math.random=window._r});
 ok(await p.evaluate(()=>+clCmb('m2').hp)<59,'enemy attack damages the other enemy');await clearPops();
 // friendly NPC attack
 await p.evaluate(()=>tgOpen('n1',0));
 ok(await p.locator('#tgpop input[data-id="m1"]').count()===1&&await p.locator('#tgpop input[data-id="'+ids.a+'"]').count()===1&&await p.locator('#tgpop [data-ff]').count()===0,'NPC attack: can pick either side');
 await p.evaluate(()=>tgCancel());await clearPops();
 // area attack: friends not ticked for you
 const ao=await p.evaluate(()=>{const at={kind:"sv",aoe:true,name:"Breath",ab:"dex",dc:12,half:true,parts:[{n:2,d:6,k:0,t:"fire"}]};tgOpen('m1',0,at);const a=Object.keys(ui.tg.sel);tgCancel();return a});
 ok(ao.indexOf('m2')<0&&ao.length>=ids.n,'enemy area attack: party ticked, enemies not');
 // party spells
 const pick=async n=>{await p.evaluate(({id,n})=>{clCastOpen(id);ui.cs.spk=spAll().find(x=>x.n===n).k;ui.cs.free=true;clCastDraw()},{id:ids.cast,n});await clearPops()};
 await pick('Sacred Flame');
 await dbl('#castov [data-ff="'+ids.b+'"]');
 ok(await p.locator('#castov input[data-id="'+ids.b+'"]:checked').count()===1&&await p.locator('#castov [data-ffsv]').count()===2,'damage spell: friend unlocks and the save result can be entered');
 if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'4.png'});
 const go=async()=>{const x=await p.evaluate(id=>clTot(clCmb(id)),ids.b);await p.fill('#clcamt','4');await p.click('#castov [data-clc="go"]');await clearPops();return x-await p.evaluate(id=>clTot(clCmb(id)),ids.b)};
 await p.click('#castov [data-ffsv="1"]');ok(await go()===0,'saved: no damage from Sacred Flame');
 await pick('Sacred Flame');await dbl('#castov [data-ff="'+ids.b+'"]');ok(await go()===4,'failed: full damage');
 await pick('Hold Person');await dbl('#castov [data-ff="'+ids.b+'"]');
 ok(await p.locator('#castov input[data-id="'+ids.b+'"]:checked').count()===1,'control spell: friend unlocks and is selected');
 await p.evaluate(()=>clHide('castov'));await clearPops();
 await pick('Cure Wounds');
 ok(await p.locator('#castov [data-ff]').count()===0&&await p.locator('#castov input[data-id="'+ids.b+'"]').count()===1,'healing: friends picked with one tap as before');
 await p.evaluate(()=>clHide('castov'));await clearPops();
 await pick('Bless');
 ok(await p.locator('#castov [data-ff]').count()===0,'buff: nothing greyed out');await p.evaluate(()=>clHide('castov'));await clearPops();
 // monster spell window
 await p.evaluate(()=>{const sp=spAll().find(x=>x.n==="Hold Person");ui.cn=[];cnPush({t:"ecast",cid:"m1",act:{name:"Hold Person",spk:sp.k,lvl:2,dc:13,ab:"wis",kind:"info"}})});await p.waitForTimeout(100);
 await dbl('#cnov [data-ff="m2"]');
 ok(await p.evaluate(()=>!!ui.cn[0].sel.m2),'monster spell: double tap unlocks and selects the other enemy');
 await p.click('#cnov [data-cn="ecgo"]');
 ok(await p.evaluate(()=>(ui.cn||[]).some(q=>q.t==="csapp"&&q.rows.some(r=>r.id==="m2"||r.cid==="m2"||(r.c&&r.c.id==="m2")))),'monster spell reaches the other enemy');
 ui_pet: {await p.evaluate(()=>{ui.cn=[];cnOv().style.display='none'});await clearPops();
  const pet=await p.evaluate(a=>{const r=S.party.find(m=>/ranger/i.test(m.className));r.petK='soph';r.petName='Sophaxis';document.querySelector('[data-a="encparty"]').click();const x=S.combatants.find(c=>c.pet);if(!x)return null;clHitOpen(a,0);const g=!!document.querySelector('#hitov [data-ff="'+x.id+'"]');clHide('hitov');clHitOpen(x.id,0);const h=!!document.querySelector('#hitov [data-ff="'+a+'"]');clHide('hitov');tgOpen('m1',0);const e=!!document.querySelector('#tgpop input[data-id="'+x.id+'"]');tgCancel();return{g,h,e}},ids.a);
  ok(pet&&pet.g&&pet.h&&pet.e,'Sophaxis counts as party: '+JSON.stringify(pet))}
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
