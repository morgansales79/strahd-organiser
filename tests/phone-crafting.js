// v1.837: the phone app's Crafting tab: recipes, Cooking / Alchemy / Have ingredients toggles, and the party's ingredients
const {chromium}=require('playwright');const path=require('path');const FB=require(path.join(__dirname,'fb-mock.js'));
const ROOT=path.resolve(__dirname,'..');const CODE='craftcode1234567';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const store={};const b=await chromium.launch();
 const dmCtx=await b.newContext({viewport:{width:1280,height:900}});await dmCtx.route(/firebasedatabase\.app/,FB(store));
 const phCtx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});await phCtx.route(/firebasedatabase\.app/,FB(store));
 const dm=await dmCtx.newPage(),ph=await phCtx.newPage();const errs=[];[dm,ph].forEach(p=>p.on('pageerror',e=>errs.push(e.message)));
 await dm.goto('file://'+ROOT+'/index.html');await dm.waitForTimeout(1200);
 const nm=await dm.evaluate(code=>{ctHoldSet(true);S.pu={code:code,lock:false};S.day=3;S.hour=14;S.craft.alch=S.craft.cook=true;S.party=tpMake().slice(0,2);var a=S.party[0],z=S.party[1];a.inv=[];z.inv=[];S.stash=[];S.craft.prof={};[a,z].forEach(m=>['alch','herb','cook','brew','mess'].forEach(k=>crPset(m.id,k,0)));crPset(z.id,'cook',1);
  invAdd(a,'Wolf meat',2);invAdd(a,'Ravenmint',1);invAdd(z,'Ravenmint',1);invAdd(z,'Hearthroot',2);invAdd(z,'Wild mushrooms (poisonous)',1);invAdd(a,"Hunter's Jerky",3,'',{x:absH()+20});invAdd(a,'Vial',1);a.inv.push({id:'rope1',n:'Rope, hempen (50 feet)',q:1,note:''});save();return a.name},CODE);
 const push=async()=>{await dm.evaluate(async()=>{while(INS.busy||PCF.busy||PHC.busy)await new Promise(r=>setTimeout(r,50));await phClkTick();await insTick();await phCrfTick()});await ph.waitForTimeout(5500)};
 await dm.evaluate(async()=>{await phClkTick();await insTick();await phCrfTick()});
 const raw=JSON.stringify(store.parties[CODE].craft);ok(raw.length<30000&&!/poison(ous)?\)/i.test(raw),'recipes sent ('+raw.length+' characters), poisonous mushroom not given away');
 await ph.goto('file://'+ROOT+'/companion.html?c='+CODE);await ph.evaluate(n=>localStorage.setItem('pu-name',n),nm);await ph.reload();await ph.waitForTimeout(1500);
 await ph.locator('[data-sec="craft"]').click();await ph.waitForTimeout(2000);
 const names=()=>ph.locator('#crf-main .sph b').allInnerTexts(),tog=k=>ph.locator('[data-cff="'+k+'"]');
 // what the DM's own planner says can be made
 const want=()=>dm.evaluate(()=>{var out=[];['alch','cook'].forEach(k=>crRecipes(k).forEach(o=>{if(crPlan(o.r.i,1,null).some(p=>p.short>0))return;if(k==='alch'&&o.r.i.some(x=>x[1]!=='Common')&&!S.party.some(m=>{var p=crProf(m);return p.alch||(o.r.hedge&&p.herb)}))return;out.push(o.r.n)}));if(invHolders().some(h=>invOf(h).some(r=>(crTag(r.n)||{}).ty==='Meat')))out.push('Trail rations');return out.sort()});
 const same=async m=>{const g=(await names()).sort(),w=await want();ok(w.length>0&&JSON.stringify(g)===JSON.stringify(w),m+' ('+g.length+'): '+g.join(', ')+(JSON.stringify(g)===JSON.stringify(w)?'':' WANTED '+w.join(', ')))};
 const total=await dm.evaluate(()=>crRecipes('alch').length+crRecipes('cook').length+1);
 ok((await names()).length===total,'all '+total+' recipes listed');
 ok(await tog('a').isChecked()&&await tog('c').isChecked()&&!await tog('h').isChecked(),'Cooking and Alchemy start on, Have ingredients off');
 if(process.env.SHOT)await ph.screenshot({path:process.env.SHOT+'-all.png'});
 await tog('h').click();await same('Have ingredients matches the DM app');
 ok(!(await names()).includes('Potion of Greater Healing'),'Fine brew hidden when nobody has the tools');
 await ph.locator('.sph',{hasText:'Potion of Healing'}).click();const det=await ph.locator('.spr',{hasText:'Potion of Healing'}).innerText();ok(/2 × Common Vital reagent/.test(det)&&(det.match(/1 × Ravenmint/g)||[]).length===2&&/the party has one/.test(det),'details add up across two characters');
 if(process.env.SHOT)await ph.screenshot({path:process.env.SHOT+'-have.png'});
 await tog('a').click();let n=await names();ok(n.includes('Trail rations')&&!n.includes('Potion of Healing'),'Alchemy off leaves cooking: '+n.join(', '));
 await tog('a').click();await tog('c').click();n=await names();ok(n.includes('Potion of Healing')&&!n.includes('Trail rations'),'Cooking off leaves alchemy: '+n.join(', '));
 await tog('a').click();ok(/Turn on Cooking or Alchemy/.test(await ph.locator('#crf-main').innerText()),'both off explains itself');await tog('a').click();await tog('c').click();
 // a change on the phone counts at once, before the DM app has seen it
 await dm.evaluate(()=>{INS.busy=true});await ph.locator('[data-sec="inv"]').click();await ph.locator('.ivr',{hasText:'Ravenmint'}).locator('[data-iv="del"]').waitFor();ph.once('dialog',d=>d.accept());await ph.locator('.ivr',{hasText:'Ravenmint'}).locator('[data-iv="del"]').click();await ph.locator('[data-sec="craft"]').click();
 ok(!(await names()).includes('Potion of Healing'),'removing a Ravenmint on the phone drops Potion of Healing');await dm.evaluate(()=>{INS.busy=false});
 // new tools and ingredients on the DM side arrive by themselves
 await dm.evaluate(()=>{crPset(S.party[1].id,'alch',1);invAdd(S.party[1],'Gravemoss',2);save()});await push();await same('after new tools and Gravemoss');ok((await names()).includes('Potion of Greater Healing'),'Fine brew appears with tools');
 await ph.locator('[data-cf="tab"][data-v="ing"]').click();const t=await ph.locator('#crf-main').innerText();ok(/Gravemoss × 2/.test(t)&&/Wild mushrooms × 1/.test(t)&&!/poisonous/i.test(t)&&/Hunter's Jerky × 3/.test(t)&&/20 h left/.test(t)&&!/Rope/.test(t),'ingredients tab lists crafting items only, with timers');
 if(process.env.SHOT)await ph.screenshot({path:process.env.SHOT+'-ing.png'});
 await ph.locator('[data-cf="info"]').first().click();ok(await ph.locator('.ivbox').isVisible(),'i button opens the item');await ph.locator('[data-iv="ox"]').click();
 await ph.reload();await ph.waitForTimeout(2500);ok(await ph.locator('[data-cff="c"]').isChecked()&&/Gravemoss/.test(await ph.locator('#crf-main').innerText()),'tab and toggles remembered');await ph.locator('[data-cf="tab"][data-v="rec"]').click();ok(await tog('h').isChecked(),'Have ingredients remembered');
 // testing mode sends nothing; turning crafting off reaches the phone
 const v0=store.parties[CODE].craft.v;await dm.evaluate(async()=>{tmEnter();invAdd(S.party[0],'Black salts',5);await phCrfTick()});ok(store.parties[CODE].craft.v===v0,'testing mode sends nothing');await dm.evaluate(()=>tmLeave());
 await dm.evaluate(()=>{S.craft.alch=false;save()});await push();ok(await tog('a').count()===0&&await tog('c').count()===1,'only Cooking offered when Alchemy is off');
 await dm.evaluate(()=>{S.craft.cook=false;save()});await push();ok(/turned off/.test(await ph.locator('#crf-main').innerText()),'crafting off explained');
 await dm.evaluate(()=>{S.craft.alch=S.craft.cook=true;save()});await push();
 await phCtx.unroute(/firebasedatabase\.app/);await phCtx.route(/firebasedatabase\.app/,r=>r.abort());await ph.reload();await ph.waitForTimeout(1500);if(await tog('h').isChecked())await tog('h').click();ok((await names()).length===total,'recipes still readable offline');
 for(const w of [390,320]){await ph.setViewportSize({width:w,height:844});ok(await ph.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no sideways scroll at '+w)}
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
