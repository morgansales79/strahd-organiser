const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
// Prepared encounter: Forest Clearing, Vasili and the wolves (1.829)
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const N='Forest Clearing: Vasili and the wolves';
 await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(800);
 ok(await p.evaluate(n=>S.encSets.filter(x=>x.name===n).length,N)===1,'offered once in a fresh game');
 const o=await p.evaluate(n=>{var o={},old=JSON.parse(JSON.stringify(S));delete old.esSeedV;old.encSets=[{id:'mine',name:'My plan',notes:'',items:[]}];var keep=S;S=norm(old);fceSeed();fceSeed();o.names=S.encSets.map(x=>x.name);
  o.wolves=S.enemies.filter(e=>e.name==='Wolf').length;S.encSets=S.encSets.filter(x=>x.name!==n);S=norm(JSON.parse(JSON.stringify(S)));fceSeed();o.del=S.encSets.length;S=keep;return o},N);
 ok(o.names.length===2&&o.names.includes('My plan')&&o.names.includes(N),'an older save gains it once and keeps its own plans');ok(o.wolves===1,'uses the existing Wolf statblock');ok(o.del===1,'stays deleted');
 await p.evaluate(()=>{S.combatants=[];ui.tab='Encounter';render()});await p.click('[data-a="estog"]');await p.waitForTimeout(400);
 const id=await p.evaluate(n=>S.encSets.find(x=>x.name===n).id,N);if(process.env.SHOT)await p.screenshot({path:process.env.SHOT});
 await p.click('[data-a="esload"][data-id="'+id+'"]');await p.waitForTimeout(500);
 const c=await p.evaluate(()=>S.combatants.map(c=>({n:c.name,hp:c.hp,ac:c.ac,ally:!!allyC(c)})));console.log(JSON.stringify(c));
 ok(c.filter(x=>/^Wolf \d$/.test(x.n)&&x.hp==='11'&&x.ac==='13'&&!x.ally).length===6,'six wolves load as enemies');
 ok(c.filter(x=>/Vasili/.test(x.n)&&x.ally&&+x.hp>0).length===1&&c.length===7,'Vasili loads once, on the party side');
 ok(!errs.length,'no page errors '+errs.join(' | '));await b.close();process.exit(fails?1:0)})();
