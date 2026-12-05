// v1.810: brewing or cooking ticked "During a long rest" counts towards light activity on the Camp tab
const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(1000);
 const r=await p.evaluate(()=>{var o={};S.party=tpMake().slice(0,2);var m=S.party[0];m.sheet="Tool proficiencies: Alchemist's supplies";S.craft.alch=true;S.craft.cook=true;
  invAdd(m,"Vital reagent (Fine)",4);invAdd(m,"Vial",2);ui.tab="Crafting";ui.crT="brew";var K=crK();K.kind="alch";K.rec="Potion of Greater Healing";K.who=m.id;K.ref=[];render();
  var cb=document.querySelector('[data-crk="atCamp"]');o.box=!!cb;cb.click();o.k=K.atCamp;
  CRX.a_begin();K.tot="30";K.d20="15";CRX.stageDo(false);K.tot="30";K.d20="15";CRX.stageDo(false);CRX.a_runclk();o.act=S.craft.camp.act[m.id];
  ui.crT="camp";render();o.txt=/light activity 2 of 2 h/.test(document.getElementById("main").innerText);
  K.run=null;ui.crT="brew";render();document.querySelector('[data-crk="atCamp"]').click();CRX.a_begin();K.tot="30";K.d20="15";CRX.stageDo(false);K.tot="30";K.d20="15";CRX.stageDo(false);CRX.a_runclk();o.act2=S.craft.camp.act[m.id];
  return o});
 console.log(JSON.stringify(r));
 ok(r.box&&r.k,'tick box on the recipe screen');ok(r.act===2&&r.txt,'2-stage brew at camp counts 2 hours of light activity');ok(r.act2===2,'unticked: daytime brewing does not count');
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
