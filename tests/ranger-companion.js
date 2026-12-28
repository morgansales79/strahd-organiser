const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(800);
 const R='tp-ranger',petBtn='[data-pet="add"][data-id="'+R+'"]';
 await p.evaluate(()=>{S.party=tpMake();S.combatants=[];S.party.find(m=>m.id==="tp-ranger").level="3";ui.tab="Party";ui.pedit=true;save();render();document.querySelectorAll("details").forEach(d=>d.open=true)});
 await p.click(petBtn);
 const st=()=>p.evaluate(()=>{const m=S.party.find(x=>x.id==="tp-ranger"),o=petCalc(m.petName),a=atkParse(o.sb)[0];return{ac:m.petAc,hp:m.petHp,cur:m.petCur,hit:a.bonus,avg:/Hit: (\d+)/.exec(o.sb)[1],k:a.parts[0].k,sk:/Skills (.*)/.exec(o.sb)[1],pp:/passive Perception (\d+)/.exec(o.sb)[1],dc:/DC (\d+) Strength/.exec(o.sb)[1],n:multiN({statblock:o.sb}),mg:o.mg}});
 let s=await st();console.log(JSON.stringify(s));
 ok(s.ac==='15'&&s.hp==='12'&&s.cur==='12'&&s.hit===6&&s.avg==='9'&&s.k===4&&s.sk==='Perception +5, Stealth +6'&&s.pp==='15'&&s.dc==='11'&&s.n===1,'level 3 matches the DM\'s statblock');
 // level typed on the sheet, companion hurt first
 await p.evaluate(()=>{S.party.find(m=>m.id==="tp-ranger").petCur="7";save();render();document.querySelectorAll("details").forEach(d=>d.open=true)});
 const lv='[data-k="party"][data-id="'+R+'"][data-f="level"]';await p.fill(lv,'5');await p.press(lv,'Tab');s=await st();
 ok(s.ac==='16'&&s.hp==='20'&&s.cur==='15'&&s.hit===7&&s.k===5,'level 5: AC 16, HP 20, bite +7, damage taken is kept');
 ok(/AC 16/.test(await p.innerText('[data-petbox="'+R+'"]')),'card updates as the level is changed');
 const tbl=await p.evaluate(()=>{const m=S.party.find(x=>x.id==="tp-ranger"),o=[];for(let l=1;l<=20;l++){m.level=String(l);const c=petCalc();o.push([l,c.ac,c.hp,c.hit,c.dmg,multiN({statblock:c.sb}),c.mg,/Share Spells/.test(c.sb),petReady(m)])}return o});
 ok(tbl.every(([l,ac,hp,hit,dmg,n,mg,ss,rd])=>{const L=Math.max(3,l),pb=Math.ceil(L/4)+1;return ac===13+pb&&hp===4*L&&hit===4+pb&&dmg===2+pb&&n===(L>=11?2:1)&&mg===(L>=7)&&ss===(L>=15)&&rd===(l>=3)}),'levels 1-20 follow the rules');
 const mc=await p.evaluate(()=>{const m=S.party.find(x=>x.id==="tp-ranger"),o={};m.className="Ranger 5 / Rogue 4";m.level="9";let c=petCalc();o.multi=[c.hp,c.ac];
  const r2=JSON.parse(JSON.stringify(m));r2.id="r2";r2.petK="";r2.petName="";r2.name="Second";r2.className="Ranger";r2.level="7";S.party.push(r2);petSync();c=petCalc();o.top=[c.who,c.hp,c.ac,m.petHp];S.party.pop();m.className="Ranger (Hunter)";m.level="8";petSync();m.petCur=m.petHp;return o});
 ok(mc.multi[0]===20&&mc.multi[1]===17,'multiclass: HP from ranger level, proficiency from character level');
 ok(mc.top[0]==='Second'&&mc.top[1]===28&&mc.top[2]===16&&mc.top[3]==='28','follows the highest-level ranger in the party');
 // encounter
 await p.evaluate(()=>{ui.tab="Encounter";ui.atk=true;S.noauto=true;S.party.find(x=>x.id==="tp-ranger").level="2";save();render()});await p.click('[data-a="encparty"]');
 ok(await p.evaluate(()=>S.combatants.length>0&&!S.combatants.some(c=>c.pet)),'below ranger level 3 he stays out of the fight');
 await p.evaluate(()=>{const m=S.party.find(x=>x.id==="tp-ranger");m.level="8";S.combatants=[];ui.initq=null;petSync();m.petCur=m.petHp;save();render()});await p.click('[data-a="encparty"]');await p.click('[data-a="encparty"]');
 ok(await p.evaluate(()=>S.combatants.filter(c=>c.pet).length===1),'Add entire party pressed twice adds him once');
 const q=await p.evaluate(()=>{const c=S.combatants.find(x=>x.pet);return{c:c&&[c.name,c.hp,c.max,c.ac],asked:(ui.initq||[]).includes(c&&c.id)}});
 ok(q.c&&q.c.join()==='Sophaxis,32,32,16'&&!q.asked,'joins the encounter, no separate initiative asked '+JSON.stringify(q));
 await p.evaluate(()=>{S.combatants.forEach((c,i)=>{if(!c.pet)c.init=String(5+i)});S.combatants.push({id:"w1",kind:"mon",name:"Dummy",init:"1",hp:"500",max:"500",ac:"1",conds:[]});ui.initq=null;save();render()});
 const o=await p.evaluate(()=>{const has=encOrder().has,i=has.findIndex(c=>c.pet),pet=has[i];S.turnId=pet.id;render();return{after:has[i-1].ref,id:pet.id,sv:[tgSvBon(pet,"str"),tgSvBon(pet,"dex"),tgSvBon(pet,"wis")],mg:actList(wsEnOf(pet))[0].magic}});
 ok(o.after===R,'acts right after the ranger');ok(o.sv.join()==='1,2,1'&&o.mg===true,'saves use the wolf\'s scores, bite is magical from level 7');
 await p.click('[data-a="atk"][data-id="'+o.id+'"]');const pop=await p.innerText('#tgpop');ok(/Bite \+7/.test(pop)&&/Pack Tactics/.test(pop),'attack button opens Bite +7 with Pack Tactics');
 await p.click('#tgpop [data-tg="roll"]');await p.click('#tgpop [data-tg="cancel"]');
 await p.click('[data-cl="hit"][data-id="'+o.id+'"]');const hv=await p.innerText('#hitov');ok(/2d4\+5/.test(hv),'Hit button offers 2d4+5');
 await p.evaluate(()=>{clHide("hitov");ui.ht=null});
 const d=await p.evaluate(id=>{const c=clCmb(id),m=petOf(c);dmgTo(c,10);save();render();const a=[c.hp,m.petCur];m.level="9";render();return a.concat([clCmb(id).hp,clCmb(id).max,clCmb(id).ac])},o.id);
 ok(d.join()==='22,22,26,36,17','damage carries to the Party tab, level up updates a running fight '+d);
 const n=await p.evaluate(()=>{const z=JSON.parse(JSON.stringify(S.party.find(x=>x.id==="tp-ranger")));return z.petK});ok(n==='soph','stored with the party');
 // sandbox auto-play
 const sb=await p.evaluate(()=>{ui.tab="Sandbox";sbEnter();render();S.party.find(x=>x.id==="tp-ranger").level="11";petSync();S.combatants=[];const rm=S.party.find(x=>x.id==="tp-ranger");const e=S.enemies[0];S.combatants=[{id:"pp",kind:"pc",ref:rm.id+"#pet",name:"Sophaxis",init:"5",hp:"44",max:"44",ac:"17",pet:true,conds:[]},{id:"mm",kind:"mon",ref:e.id,name:"Foe",init:"1",hp:"400",max:"400",ac:"1",conds:[]}];SBX.log=[];sbEns();sbPlay(clCmb("pp"));const t=JSON.stringify(SBX.log);sbLeave();return t});
 ok(/Bite|bite/.test(sb),'sandbox plays its turn '+sb.slice(0,160));
 // reload keeps it; then remove
 await p.evaluate(()=>{ui.tab="Party";save();saveUi();render()});await p.waitForTimeout(500);await p.reload();await p.waitForTimeout(800);
 ok(await p.evaluate(()=>S.party.find(x=>x.id==="tp-ranger").petK==="soph"),'kept after a reload');
 await p.evaluate(()=>{ui.tab="Party";render();document.querySelectorAll("details").forEach(d=>d.open=true)});
 if(process.env.SHOT)await (await p.$('[data-petbox]')).screenshot({path:process.env.SHOT});
 await p.click('[data-pet="del"]');await p.click('[data-pet="del"]');
 ok(await p.evaluate(()=>{const m=S.party.find(x=>x.id==="tp-ranger");return!m.petK&&!m.petName&&!!document.querySelector('[data-pet="add"]')&&!!document.querySelector('[data-f="petHp"]')}),'Remove returns the ordinary companion box');
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(1)});
