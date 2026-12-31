// v1.809: poisonous mushrooms show as plain "Wild mushrooms" on the phones; the DM keeps the real item.
const {chromium}=require('playwright');const path=require('path');const FB=require(path.join(__dirname,'fb-mock.js'));
const ROOT=path.resolve(__dirname,'..');const CODE='mushroomcode1234';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const store={};const b=await chromium.launch();
 const dmCtx=await b.newContext({viewport:{width:1280,height:900}});await dmCtx.route(/firebasedatabase\.app/,FB(store));
 const phCtx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await phCtx.route(/firebasedatabase\.app/,FB(store));
 const dm=await dmCtx.newPage(),ph=await phCtx.newPage();const errs=[];[dm,ph].forEach(p=>p.on('pageerror',e=>errs.push(e.message)));
 await dm.goto('file://'+ROOT+'/index.html');await dm.waitForTimeout(1200);
 const nm=await dm.evaluate((code)=>{S.pu={code:code,lock:false};S.party=tpMake().slice(0,2);S.craft.cook=true;var a=S.party[0];a.inv=[];invAdd(a,"Wild mushrooms (poisonous)",1);invAdd(S.party[1],"Wild mushrooms",2);save();return a.name},CODE);
 await dm.evaluate(()=>insTick());await dm.waitForTimeout(800);
 const js=JSON.stringify(store.parties[CODE]);
 ok(!/poison/i.test(js),'nothing about poison reaches the database');
 const node=Object.values(store.parties[CODE].inv).find(n=>n.x&&n.x.n===nm);const row=Object.values(node.it)[0];
 const safe=Object.values(Object.values(store.parties[CODE].inv).find(n=>n.x&&n.x.n!==nm&&n.it).it)[0];
 ok(row.n==='Wild mushrooms'&&JSON.stringify(row.cu)===JSON.stringify(safe.cu),'phone row looks exactly like safe wild mushrooms');
 await dm.evaluate(()=>insTick());await dm.waitForTimeout(500);
 ok(await dm.evaluate(()=>S.party[0].inv.some(r=>r.n==="Wild mushrooms (poisonous)")),'second sync: DM keeps the poisonous item (no rename loop)');
 await ph.goto('file://'+ROOT+'/companion.html?c='+CODE);await ph.evaluate((n)=>{localStorage.setItem('pu-name',n);localStorage.setItem('pu-sec','inv')},nm);await ph.reload();await ph.waitForTimeout(2500);
 const txt=await ph.evaluate(()=>document.body.innerText);ok(/Wild mushrooms/.test(txt)&&!/poison/i.test(txt),'phone shows Wild mushrooms, no hint');
 await ph.locator('.ivr',{hasText:'Wild mushrooms'}).first().locator('[data-iv="inc"]').click();await ph.waitForTimeout(1800);
 await dm.evaluate(()=>insTick());await dm.waitForTimeout(800);
 const after=await dm.evaluate(()=>S.party[0].inv.map(r=>r.n+'×'+r.q).join());
 ok(after==='Wild mushrooms (poisonous)×2','phone +1 lands on the DM as 2 poisonous mushrooms ('+after+')');
 const db=JSON.parse(JSON.stringify(store.parties[CODE])),cj=db.craft?JSON.parse(db.craft.j):{};delete db.craft;delete cj.r;/* recipe texts mention poison (Antitoxin and so on), the rest must not */
 ok(!/poison/i.test(JSON.stringify([db,cj]))&&!/mushrooms \(/i.test(JSON.stringify(store.parties[CODE])),'still nothing about the poisonous mushroom in the database');
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
