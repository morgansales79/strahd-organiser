const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(1000);
 const r=await p.evaluate(()=>{var o={};S.party=tpMake().slice(0,3);var m=S.party[0],m2=S.party[1];m.wis="14";m.int="10";m.level="3";m.sheet="Tool proficiencies: Alchemist's supplies, Cook's utensils";S.craft.alch=true;S.craft.cook=true;
  o.prof=JSON.stringify(crProf(m));
  invAdd(m,"Vital reagent (Common)",1);invAdd(m2,"Vital reagent (Common)",1);m.inv.filter(x=>x.n==="Vital reagent (Common)")[0].t=absH()-30;m2.inv[m2.inv.length-1].t=absH()-60;
  invAdd(m,"Vial",2);
  ui.tab="Crafting";ui.crT="brew";var K=crK();K.kind="alch";K.rec="Potion of Healing";K.who=m.id;K.ref=[];render();
  var plan=crPlan(crSetup("alch",K).reqs,1,null);o.oldest=plan[0].take.map(t=>t.h.id===m2.id?"m2":"m").join();o.short=plan[0].short;
  CRX.a_begin();var R=K.run;o.began=!!R;o.vit=invHolders().reduce((a,h)=>a+invOf(h).filter(x=>x.n==="Vital reagent (Common)").reduce((b,x)=>b+x.q,0),0);
  K.tot="9";K.d20="5";CRX.stageDo(false);o.fail=R.log[0];
  K.tot="20";K.d20="15";CRX.stageDo(false);o.done=R.done;o.out=R.out&&R.out.items[0].n;
  R.dest=m.id;CRX.a_runadd();var row=m.inv.filter(x=>x.n.toLowerCase()==="potion of healing")[0];o.pot=row&&row.x>absH()+8000;
  CRX.a_use({dataset:{h:m.id,id:row.id}});o.heal=ui.crU.heal>=4&&ui.crU.heal<=10;var cur0=pcCur(m);m.maxHp="30";m.curHp="5";CRX.a_applyheal();o.healed=pcCur(m)>5;
  // mishap
  invAdd(m,"Vital reagent (Common)",2);K.rec="Potion of Healing";K.run=null;CRX.a_begin();K.tot="1";K.d20="1";CRX.stageDo(false);o.mish=/Mishap/.test(K.run.log[0]);
  // cooking
  invAdd(m,"Wolf meat",1);invAdd(m,"Produce (Common)",1);K.run=null;K.kind="cook";K.rec="Hunter's Stew";K.ref=[];K.batch=1;ui.crT="cook";K.who=m.id;render();
  CRX.a_begin();o.cb=!!K.run;K.tot="20";K.d20="12";CRX.stageDo(false);o.cdone=K.run.done;var V=K.run.out.serve;o.serve=V&&V.people;V.sv=[m.id,m2.id];CRX.a_serve();
  o.buf=S.craft.buf.filter(x=>x.cid===m.id).map(x=>x.n).join();o.fed=m.fedAt===absH();
  // treat
  invAdd(m,"Produce (Common)",2);K.run=null;K.rec="Road Biscuits";K.kind="cook";K.who=m.id;render();CRX.a_begin();K.tot="20";K.d20="12";CRX.stageDo(false);K.run.dest=m.id;CRX.a_runadd();var bi=m.inv.filter(x=>x.n==="Road Biscuits")[0];o.bisc=bi&&bi.q;
  // salt
  invAdd(m,"Wolf meat",6);invAdd(m,"Salt",1);ui.crT="prep";ui.crP={salt:{id:m.inv.filter(x=>x.n==="Wolf meat")[0].id,n:6,m:"salt"},res:[]};render();CRX.a_cure();o.salted=m.inv.some(x=>x.n==="Salted wolf meat"&&x.q===6);o.saltGone=!m.inv.some(x=>x.n==="Salt");
  // distil
  invAdd(m,"Vital reagent (Common)",3);K.run=null;K.kind="alch";K.rec="Holy quintessence (Common)";K.ref=[];K.who=m.id;ui.crT="brew";render();CRX.a_begin();o.db=!!K.run;K.tot="30";K.d20="12";CRX.stageDo(false);K.tot="30";K.d20="12";CRX.stageDo(false);o.dd=K.run.done&&K.run.out.items[0].n;
  ui.crT="stock";render();o.stock=document.getElementById("main").innerText.length>10;
  return o});
 console.log(JSON.stringify(r));
 ok(/"alch":1/.test(r.prof)&&/"cook":1/.test(r.prof),'tools read from sheet');ok(/^m2/.test(r.oldest)&&r.short===0,'oldest reagent used first (other inventory)');ok(r.began&&r.vit===0,'brew consumes ingredients');ok(/failed by/.test(r.fail),'low roll fails');ok(r.done&&r.out==="Potion of Healing",'finish');ok(r.pot,'potion has year expiry');ok(r.heal&&r.healed,'use potion and apply healing');ok(r.mish,'nat 1 mishap');
 ok(r.cb&&r.cdone&&r.serve===6,'cook stew serves 6');ok(/Well Fed: Hunter's Stew/.test(r.buf)&&r.fed,'well fed buff and food');ok(r.bisc===6,'road biscuits x6');ok(r.salted&&r.saltGone,'salting converts and uses salt');ok(r.db&&/Holy quintessence \(Common\)/.test(r.dd),'distil holy quintessence');ok(r.stock,'stock draws');
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
