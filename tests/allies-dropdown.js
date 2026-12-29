// Allies group in the encounter drop-downs: right numbers, party's side, one copy each, planner.
const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(800);
 await p.evaluate(()=>{S.party=tpMake();S.combatants=[];S.noauto=true;ui.atk=true;ui.tab="Encounter";save();render()});
 const L=await p.evaluate(()=>[...document.querySelectorAll('#encsel optgroup[label^="Allies"] option')].map(o=>o.textContent));console.log(L.join('\n'));
 ok(L.length===28&&await p.evaluate(()=>ALLYS.every(a=>allyEn(a[0])||allyMake(a))),'all 28 allies have a statblock');
 ok(await p.evaluate(()=>S.enemies.every(e=>e.name!=="Ireena Kolyana")&&ALLYS.filter(a=>a[1]).every(a=>{const m=allyMake(a);return actList({name:"x",statblock:m.statblock}).length>0&&/AC \d+.*HP \d+/.test(m.quick)&&/HP \d+/.test(m.statblock)})),'each one has attacks, AC and HP');
 console.log(await p.evaluate(()=>ALLYS.filter(a=>a[1]).map(a=>[a[0],actList({name:'x',statblock:allyMake(a).statblock}).map(tgLabel).join()]).filter(x=>!x[1]).join()));
 ok(L.some(x=>/^Ireena Kolyana \(AC 15.*HP 14/.test(x))&&L.some(x=>/^Parriwimple \(AC 14, HP 112/.test(x))&&L.some(x=>/^Ismark Kolyanovich \(AC 17.*HP 58/.test(x)),'Ireena, Ismark and Parriwimple have the book\'s numbers');
 ok(await p.evaluate(()=>[...document.querySelectorAll('#encsel optgroup:not([label^="Allies"]) option')].every(o=>!/^(Ezmerelda|Rictavio|Pidlwick)/.test(o.textContent))),'nobody is listed twice');
 await p.fill('.addp .selq','iree');ok(/Ireena/.test(await p.innerText('#encsel')),'search finds her');
 await p.click('#encqty');
 const c=()=>p.evaluate(()=>S.combatants.map(c=>[c.name,c.hp,c.max,c.ac,!!c.ally,sideParty(c)].join()).join(';'));
 ok(await c()==='Ireena Kolyana,14,14,15,true,true','one tap adds Ireena on the party\'s side '+await c());
 ok(await p.locator('#encsel option[value="ally:Ireena Kolyana"]').count()===0&&await p.locator('.cb .pill:has-text("Ally")').count()===1,'marked Ally and no longer offered');
 // an ordinary hostile creature still asks how many
 await p.fill('.addp .selq','wolf');await p.selectOption('#encsel',await p.evaluate(()=>S.enemies.find(e=>e.name==="Wolf").id));await p.click('#encqty');await p.click('#encqov [data-v="2"]');
 const t=await p.evaluate(()=>{const i=S.combatants.find(c=>c.ally),w=S.combatants.filter(c=>/^Wolf/.test(c.name));return{n:w.length,foes:foesOf(i).length,tg:tgTargets(w[0].id).includes(i),xp:/Enemies 100 XP/.test(encDiff().tip)}});
 ok(t.n===2&&t.foes===2&&t.tg&&t.xp,'wolves are her enemies, can target her, and only they count '+JSON.stringify(t));
 // hostile statblock used as an ally
 const h=await p.evaluate(()=>{const e=allyAdd("Arrigal");e.npc=false;addEnemies(e,1,true);const c=S.combatants.find(c=>c.name==="Arrigal");const a=sideParty(c);addEnemies(e,1);const d=S.combatants[S.combatants.length-1];const r=[a,sideParty(d)];S.combatants=S.combatants.filter(x=>x.ref!==e.id);e.npc=true;return r});
 ok(h.join()==='true,false','the same NPC can also be added as an enemy '+h);
 await p.evaluate(()=>{const c=S.combatants.find(c=>c.ally);c.hp="0";save();render()});await p.waitForTimeout(300);
 ok(await p.evaluate(()=>!crS().dead[S.combatants.find(c=>c.ally).id])&&await p.locator('.cb .pill.dn:has-text("Down")').count()===1,'an ally at 0 HP is Down, not harvestable');ok(/Ireena Kolyana is down/.test(await p.innerText('#downpop')),'popup says she is down, not defeated');await p.click('#downpop [data-dp]');await p.waitForTimeout(700);
 // planner
 await p.evaluate(()=>{const c=S.combatants.find(c=>c.ally);c.hp="14";render()});await p.click('[data-a="essave"]');
 await p.selectOption('#esov select','ally:Ismark Kolyanovich');await p.click('#esov [data-a="esadd"]');
 ok(await p.locator('#esov .g2 > :first-child .pill:has-text("Ally")').count()===2,'plan keeps Ireena and takes Ismark as allies');
 const pl=await p.evaluate(()=>{const n=norm(JSON.parse(JSON.stringify(S)));return[n.encSets[0].items.filter(i=>i.ally).length,n.combatants.filter(c=>c.ally).length]});ok(pl.join()==='2,1','ally marks survive saving '+pl);
 await p.evaluate(()=>{S.combatants=[]});await p.click('#esov [data-a="esload"]');const r=await c();
 ok(/Ireena Kolyana,14,14,15,true,true/.test(r)&&/Ismark Kolyanovich,58,58,17,true,true/.test(r)&&/Wolf 2,11,11,13,false,false/.test(r),'loading the plan puts everyone on the right side '+r);
 await p.evaluate(()=>{S.enemies.push({id:"cu",name:"Old Friend",npc:true,location:"",quick:"AC 12, HP 20",statblock:"AC 12 | HP 20",notes:""});render()});
 ok(await p.locator('#encsel optgroup[label^="Allies"] option[value="ally:Old Friend"]').count()===1,'your own NPC statblocks are listed');
 if(process.env.SHOT)await p.screenshot({path:process.env.SHOT});
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(1)});
