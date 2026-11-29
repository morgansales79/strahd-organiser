// Rations, water and raw meat live in inventories; survival screen, loot and butchery use them
const {chromium}=require('playwright');const path=require('path');const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(1200);
 const r=await p.evaluate(()=>{var o={};S.party=[];tpMake().slice(0,2).forEach(m=>S.party.push(m));var a=S.party[0],c=S.party[1];
  S.surv={on:true,food:true,water:true,sleep:true,rat:6,raw:3,wat:4,sk:6,mig:true,al:{},rb:[{n:3,t:absH()}]};var Sv=sv();
  o.mig={rat:Sv.rat,raw:Sv.raw,wat:Sv.wat,sk:Sv.sk,a:[supMem(a,'rat'),supMem(a,'raw'),supMem(a,'sk')],c:[supMem(c,'rat'),supMem(c,'raw'),supMem(c,'sk')]};
  survEat(a,'food');o.eat={rat:Sv.rat,a:supMem(a,'rat'),c:supMem(c,'rat')};
  survEat(a,'food',true);o.half=Sv.rat;
  survEat(c,'water');o.drink={wat:Sv.wat,c:supMem(c,'wat'),a:supMem(a,'wat')};
  Sv.wat=Sv.sk;o.fill=[Sv.wat,Sv.sk];
  rawAdd(4);o.raw=[Sv.raw,supMem(a,'raw'),supMem(c,'raw')];
  var before=Sv.rat;var cooked=supCook(3);o.cook=[cooked,Sv.raw,Sv.rat-before];
  // limit
  c.str=1;var rb=supMem(c,'rat');supGive('rat',4,'test');o.limit=[supMem(c,'rat')-rb,SUP_LAST];c.str=10;
  // json
  o.json=JSON.stringify(S.surv);save();return o});
 console.log(JSON.stringify(r,null,1));
 ok(r.mig.rat===6&&r.mig.raw===3&&r.mig.sk===6&&r.mig.wat===4,'legacy totals moved into inventories');ok(r.mig.a[0]===3&&r.mig.c[0]===3,'rations split evenly');ok(r.mig.a[1]===2&&r.mig.c[1]===1||r.mig.a[1]===1&&r.mig.c[1]===2,'raw meat split evenly');
 ok(r.eat.rat===5&&r.eat.a===2&&r.eat.c===3,'a ration is eaten from the eater\'s own inventory first');ok(r.half===4.5,'half ration');
 ok(r.drink.wat===2&&r.drink.c<=1,'drinking takes the drinker\'s own full skins first');ok(r.fill[0]===6&&r.fill[1]===6,'fill all skins refills in place');
 ok(r.raw[0]===7&&Math.abs(r.raw[1]-r.raw[2])<=1,'butchered meat shared evenly');ok(r.cook[0]===3&&r.cook[1]===4&&r.cook[2]===3,'cooking converts raw meat to rations');
 ok(r.limit[0]===0,'someone at the carrying limit gets none ('+r.limit[1]+')');ok(!/"rat"/.test(r.json)&&/"linked":true/.test(r.json),'inventory-backed numbers are not duplicated in the save');
 await p.waitForTimeout(1500);await p.reload();await p.waitForTimeout(1500);
 const r2=await p.evaluate(()=>{var Sv=sv();return{rat:Sv.rat,raw:Sv.raw,sk:Sv.sk,wat:Sv.wat}});console.log(r2);ok(r2.sk===6&&r2.wat===6&&r2.rat>0,'survives a reload');
 // loot
 const L=await p.evaluate(()=>{var a=S.party[0],c=S.party[1];var R={src:'Loot',creatures:[],skip:[],lines:[{kind:'item',name:'Arrows',val:0.05,qty:7,note:'Ammunition',on:true},{kind:'item',name:'Rations (1 day)',val:0.5,qty:3,note:'Food',on:true},{kind:'item',name:'Ring of protection',val:300,qty:1,note:'Magic item, Rare (attunement) (table C)',on:true,magic:1},{kind:'item',name:'Ruby',val:50,qty:1,note:'Gemstone',on:true}]};
  ui.lt={res:R,msg:''};var r1=ltAddAll(R,'lt');var msg=ui.lt.msg;var rb=supGet('rat');R.lines[2].dest=c.id;R.lines[0].dest=a.id;R.lines[3].on=false;var ra=ltAddAll(R,'lt');
  return{r1:r1,msg:msg,ra:ra,ammo:amCount(a,'arrows'),rat:supGet('rat')-rb,ring:invOf(c).some(x=>x.n==='Ring of protection'),msg2:ui.lt.msg}});
 console.log(JSON.stringify(L));ok(L.r1===false&&/Ring of protection/.test(L.msg),'loot asks which inventory before adding');ok(L.ra===true&&L.ammo===7+0&&L.ring,'ammo and magic item went to the chosen inventories ('+L.msg2+')');ok(L.rat===3,'looted rations shared out');
 console.log('errors:',errs.length?errs:'none');ok(errs.length===0,'no page errors');console.log(fails?fails+' FAILURES':'ALL PASSED');await b.close();process.exit(fails?1:0)})();
