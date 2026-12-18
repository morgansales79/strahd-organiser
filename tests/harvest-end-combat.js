// End of combat -> Harvest (crafting on) / Butcher (crafting off), with real clicks: the screen opens in front,
// awards items, and returns to the End of combat screen.
const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const SHOT=process.argv[2]||'';
async function setup(p,craft){await p.evaluate((craft)=>{S.party=tpMake().slice(0,3);S.craft.alch=craft;S.craft.cook=craft;S.combatants=[];ui.tab="Encounter";
 var mk=(n,sb)=>{var e={id:uid(),name:n,statblock:sb};S.enemies.push(e);return e};
 var wolf=mk("Wolf","Medium beast, unaligned\nAC 13 | HP 11 (2d8 + 2) | Speed 40 ft.\nSTR 12 (+1) DEX 15 (+2) CON 12 (+1) INT 3 (-4) WIS 12 (+1) CHA 6 (-2)\nChallenge 1/4 (50 XP)");
 var zom=mk("Zombie","Medium undead, neutral evil\nAC 8 | HP 22 (3d8 + 9) | Speed 20 ft.\nSTR 13 (+1) DEX 6 (-2) CON 16 (+3) INT 3 (-4) WIS 6 (-2) CHA 5 (-3)\nChallenge 1/4 (50 XP)");
 save();render();document.querySelector('[data-a="encparty"]').click();
 [wolf,wolf,zom].forEach((e,i)=>S.combatants.push({id:uid(),kind:"mon",ref:e.id,name:e.name+" "+(i+1),init:String(5+i),hp:"0",max:"11",ac:"13",dex:"2",conds:[]}));S.combatants.forEach((c,i)=>{if(!c.init)c.init=String(10+i)});S.party.forEach(m=>m.inv=[]);save();render();advanceTurn()},craft);
 await p.waitForTimeout(500);if(await p.$('#downpop [data-dp]:visible'))await p.click('#downpop [data-dp]');await p.waitForTimeout(600)}
const top=p=>p.evaluate(()=>{var el=document.elementFromPoint(640,450);var o=el&&el.closest('body > [id]');return o?o.id:'none'});
const invAll=p=>p.evaluate(()=>{var n={};S.party.forEach(m=>(m.inv||[]).forEach(r=>{n[r.n]=(n[r.n]||0)+(+r.q||0)}));return n});
(async()=>{const b=await chromium.launch();const errs=[];
 // crafting on
 {const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(800);
  await setup(p,true);
  ok(await p.evaluate(()=>/Harvest/.test(document.querySelector('.enctb [data-lt="butch"]').textContent)),'crafting on: toolbar says Harvest');
  await p.click('[data-cl="end"]');await p.waitForTimeout(600);ok(await top(p)==='clov','End of combat screen shows');
  ok(await p.evaluate(()=>!document.querySelector('#clov [data-lt="butch"]')&&!!document.querySelector('#clov [data-cr="hvov"]')),'End of combat offers Harvest, not Butcher');
  await p.click('#clov [data-cr="hvov"]');await p.waitForTimeout(700);ok(await top(p)==='crhvov','Harvest opens in front of End of combat');
  if(SHOT)await p.screenshot({path:SHOT+'/hv-open.png'});
  const n0=await invAll(p);
  const hv=await p.$$eval('#crhvov [data-cr="hva"]',x=>x.length);ok(hv===3,'3 bodies to harvest (2 wolves, 1 zombie): '+hv);
  for(let i=0;i<hv;i++){await p.click('#crhvov [data-cr="hva"] >> nth=0');await p.waitForTimeout(600);
   const pop=await p.evaluate(()=>{var e=document.getElementById('crhvres');return e&&getComputedStyle(e).display!=='none'?e.innerText:''});ok(await top(p)==='crhvres'&&/Harvest results/.test(pop),'results popup '+(i+1)+' shows in front: '+pop.split('\n').slice(0,3).join(' / '));
   if(i===0&&SHOT)await p.screenshot({path:SHOT+'/hv-res.png'});
   const clk0=await p.evaluate(()=>absH());ok(/Time taken: 10 minutes/.test(pop)&&/Move the clock on by 10 minutes/.test(pop),'popup says how long it took, with the clock toggle');
   if(i===1){await p.click('#crhvres input[data-crhc]');}
   const inv0=JSON.stringify(await invAll(p)),pend=/Add to inventory and close/.test(pop);await p.click('#crhvres [data-cr="hvresok"]');await p.waitForTimeout(600);
   ok(await top(p)==='crhvov','OK returns to the harvest screen');const dh=Math.round((await p.evaluate(()=>absH())-clk0)*60);ok(i>=1?dh===0:dh===10,'clock moved '+dh+' min'+(i>=1?' (toggled off, remembered while the harvest screen is open)':''));if(pend)ok(JSON.stringify(await invAll(p))!==inv0,'OK adds the harvested items');
   const r=await p.evaluate(()=>{var b=document.querySelector('#crhvov .clbox'),c=b.querySelector('.card');return{scroll:b.scrollTop,first:c&&c.innerText.slice(0,60)}});ok(r.scroll===0&&/harvested/.test(r.first),'result '+(i+1)+' shows at the top: '+r.first.split('\n')[0]);}
  if(SHOT)await p.screenshot({path:SHOT+'/hv-done.png'});
  ok(await p.evaluate(()=>/3 of 3 harvested/.test(document.getElementById('crhvov').innerText)),'progress shows 3 of 3');
  await p.click('#crhvov [data-cr="hvclose"]');await p.waitForTimeout(700);ok(await top(p)==='clov','closing returns to the End of combat screen');
  const n1=await invAll(p),gained=Object.keys(n1).filter(k=>(n1[k]||0)>(n0[k]||0));console.log('   gained',JSON.stringify(gained));
  const lines=await p.evaluate(()=>0);ok(gained.every(k=>!/\d meat/.test(k)),'meat is named after the creature, not the numbered combatant ('+gained.join(', ')+')');
  // every successful line was added
  ok(await p.evaluate(()=>!ui.crH.res||ui.crH.res.added||!ui.crH.res.lines.some(x=>x.n)),'last harvest was added to inventory');
  await p.close()}
 // crafting off
 {const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(800);
  await setup(p,false);
  await p.click('[data-cl="end"]');await p.waitForTimeout(600);
  ok(await p.evaluate(()=>!!document.querySelector('#clov [data-lt="butch"]')&&!document.querySelector('#clov [data-cr="hvov"]')),'crafting off: End of combat offers Butcher only');
  await p.click('#clov [data-lt="butch"]');await p.waitForTimeout(700);ok(await top(p)==='butov','Butcher opens in front of End of combat');
  ok(await p.evaluate(()=>!/reagent|quintessence/i.test(document.getElementById('butov').innerText)),'butcher screen has no crafting items');
  const sup0=await p.evaluate(()=>(S.btlog||[]).length);
  await p.click('#butov [data-lt="bmode"][data-v="meat"]');await p.waitForTimeout(300);
  await p.fill('#butov input[data-lti="btot"]','15');await p.press('#butov input[data-lti="btot"]','Tab');await p.waitForTimeout(400);
  if(SHOT)await p.screenshot({path:SHOT+'/bt-open.png'});
  const addOn=await p.evaluate(()=>{var b=document.querySelector('#butov [data-lt="badd"]');return b&&!b.disabled});ok(addOn,'Add to supplies becomes available after the check total');
  if(addOn){await p.click('#butov [data-lt="badd"]');await p.waitForTimeout(600);if(SHOT)await p.screenshot({path:SHOT+'/bt-res.png'});
   const sup1=await p.evaluate(()=>({n:(S.btlog||[]).length,msg:(ui.bt||{}).msg||'',txt:document.getElementById('butov').innerText.slice(0,300)}));console.log('   ',JSON.stringify(sup1));ok(sup1.n>sup0,'butchering is recorded and adds meat/hides');
   const fin=await p.$('#butov [data-lt="bdone"]:visible')||await p.$('#butov [data-lt="bclose"]:visible');if(fin){await fin.click();await p.waitForTimeout(700)}
   ok(await top(p)==='clov','finishing returns to the End of combat screen')}
  await p.close()}
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
