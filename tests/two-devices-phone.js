// What the players' phone data can and cannot change when an old copy of the game is opened (v1.836)
const {chromium}=require('playwright');const path=require('path');const FB=require(path.join(__dirname,'fb-mock.js'));
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const store={},b=await chromium.launch(),errs=[];
 const open=async()=>{const c=await b.newContext();await c.route(/firebasedatabase\.app/,FB(store));const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(900);await p.evaluate(()=>{ctHoldSet(true);INS.at=SPS.at=Date.now()+9e9});return p};
 const [desk,tab]=await Promise.all([open(),open()]);const tick=p=>p.evaluate(()=>insTick().then(()=>spsTick()));
 const game=await desk.evaluate(()=>{S.pu={code:'testcode12345678'};S.party=tpMake().slice(0,1);S.day=3;S.party[0].inv=[];S.party[0].notes='old';invAdd(S.party[0],'Torch',5);save();return JSON.stringify(S)});
 await tick(desk);const load=(p,g)=>p.evaluate(g=>{S=norm(JSON.parse(g));spInit();save()},g);await load(tab,game);await tick(tab);
 const q=p=>p.evaluate(()=>{const r=invOf(S.party[0]).filter(x=>x.n==='Torch')[0];return[S.day,S.party[0].notes,r?r.q:0]});
 await desk.evaluate(()=>{S.day=8;S.party[0].notes='new';invOf(S.party[0]).filter(x=>x.n==='Torch')[0].q=2;save()});await tick(desk);const newer=await desk.evaluate(()=>JSON.stringify(S));
 await tick(tab);let t=await q(tab);console.log('old copy opened later:',t);ok(t[0]===3&&t[1]==='old','phone data never moves the day or character sheet');ok(t[2]===2,'an old copy opened later takes the current inventory');
 await load(tab,game);await tick(tab);await tick(desk);let d=await q(desk);console.log('newer device after the other went back:',d);ok(d[0]===8&&d[1]==='new','the newer game keeps its day and character sheet');
 console.log('INFO  known: an old copy put back on one device sends its old inventory to the others: '+d[2]+' (was 2)');
 await load(desk,newer);await tick(desk);await tick(tab);ok((await q(desk))[2]===2&&(await q(tab))[2]===2,'restoring the newer game puts its inventory back everywhere');
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
