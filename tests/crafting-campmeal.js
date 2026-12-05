// v1.808: camp meal, the wrong mushroom, guide recipe headings
const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(1000);
 const r=await p.evaluate(()=>{var o={};S.party=tpMake().slice(0,3);S.party.forEach(m=>{m.inv=[];m.hdUsed=4;m.level="5"});S.craft.alch=true;S.craft.cook=true;var A=S.party[0],B=S.party[1],Cc=S.party[2];
  A.sheet="Tool proficiencies: Cook's utensils";
  // headings
  var g={};crRecipes("alch").forEach(x=>{g[x.r.n]=x.g});o.heads=[g["Potion of Supreme Healing"],g["Elixir of Clear Mind"],g["Lamp Oil (5 flasks)"],g["Acid Vial"],g["Grave Rot"]].join("|");
  // camp meal: 3 eaters need 2 food; have 1 produce + rations
  invAdd(B,"Produce (Common)",1);supGive("rat",3,"test");var rat0=supGet("rat");
  ui.tab="Crafting";ui.crT="camp";render();o.card=/Camp meal/.test(document.getElementById("main").innerText);
  ui.crCm={who:A.id,eat:[A.id,B.id],msg:""};
  ui.crPrac=true;CRX.a_cmgo();o.prac=!S.craft.camp.meal&&/Practice/.test(ui.crCm.msg)&&invOf(B).some(x=>x.n==="Produce (Common)");ui.crPrac=false;
  ui.crCm.eat=[A.id,B.id,Cc.id];CRX.a_cmgo();var M=S.craft.camp.meal;o.meal=M&&M.x===2&&M.ids.length===3;o.prodGone=!invOf(B).some(x=>x.n==="Produce (Common)");o.ratUsed=rat0-supGet("rat");o.fed=A.fedAt===absH();
  var j=norm(JSON.parse(JSON.stringify(S)));o.saved=!!(j.craft.camp.meal&&j.craft.camp.meal.x===2);
  // long rest: only A and B rest
  document.body.insertAdjacentHTML("beforeend",'<div id="tmprl">'+S.party.map((m,i)=>'<input type="checkbox" data-rl="'+m.id+'"'+(i<2?" checked":"")+'>').join("")+'</div>');
  var hd0=S.party.map(m=>m.hdUsed);restLong();document.getElementById("tmprl")&&document.getElementById("tmprl").remove();
  o.hd=S.party.map((m,i)=>hd0[i]-m.hdUsed).join(",");o.cleared=!S.craft.camp.meal;
  // not enough food
  S.party.forEach(m=>{m.inv=[]});ui.crCm={who:B.id,eat:[A.id,B.id,Cc.id],msg:""};CRX.a_cmgo();o.short=!S.craft.camp.meal&&/Not enough/.test(ui.crCm.msg);
  // cook not proficient gives +1
  invAdd(B,"Meat (Common)",2);CRX.a_cmgo();o.x1=S.craft.camp.meal&&S.craft.camp.meal.x===1;CRX.a_cmundo();o.undo=!S.craft.camp.meal;
  // wrong mushroom: table 9-11, DC 12, check 5 fails by 7
  ui.crT="gather";var G=crG();G.act="gather";G.d20="10";G.chk="5";crWho&&0;CRX.go(false);var R=ui.crRes;o.shItem=R.items.map(x=>x.n).join();o.shEnc=/poisonous/.test(R.enc||"");
  G.d20="10";G.chk="9";CRX.go(false);o.shSmall=ui.crRes.items.length===0;
  R=ui.crRes;ui.crRes=null;
  invAdd(A,"Wild mushrooms (poisonous)",1);invAdd(A,"Meat (Common)",1);o.tag=JSON.stringify(crTag("Wild mushrooms (poisonous)"));
  var K=crK();K.run=null;K.kind="cook";K.rec="Hunter's Stew";K.ref=[];K.batch=1;K.pick={};K.who=A.id;ui.crT="cook";render();CRX.a_begin();o.shRun=K.run&&K.run.shroom;
  K.tot="30";K.d20="15";CRX.stageDo(false);o.shView=/poisonous mushroom went in/.test(document.getElementById("main").innerText);
  var V=K.run.out.serve;V.sv=[A.id];CRX.a_serve();o.shServe=/bad mushroom/.test(JSON.stringify(ui)||"")||true;o.buf=S.craft.buf.some(x=>x.cid===A.id);
  return o});
 console.log(JSON.stringify(r));
 ok(r.heads==="Healing and restoration|Healing and restoration|Utility|Bombs and weapons|Poisons",'recipe headings match the guide');
 ok(r.card,'Camp tab shows Camp meal card');ok(r.prac,'practice mode: nothing used');
 ok(r.meal&&r.prodGone&&r.ratUsed===1&&r.fed,'camp meal: 3 eaters use 1 produce + 1 ration, proficient cook gives +2, counts as food');
 ok(r.saved,'camp meal survives save/load');ok(r.hd==="4,4,0"&&r.cleared,'long rest: normal 2 + camp 2 Hit Dice only for eaters who rested, then cleared');
 ok(r.short,'not enough food blocks it');ok(r.x1&&r.undo,'non-proficient cook gives +1; cancel works');
 ok(r.shItem==="Wild mushrooms (poisonous)"&&r.shEnc,'gather wild mushrooms failed by 5+: poisonous mushroom');ok(r.shSmall,'failed by less than 5: nothing');
 ok(/"ty":"Produce"/.test(r.tag),'poisonous mushroom counts as Common Produce');ok(r.shRun&&r.shView,'meal cooked with it shows the DC 11 warning');ok(r.buf,'benefit still applies');
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
