// Every recipe in the Barovian Alchemy and Barovian Cooking field guides:
// 1) app data matches the guides (ingredients, stages, DC), 2) every recipe can be brewed/cooked end to end,
// consuming exactly its ingredients and container and producing its output.
const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
// From the field guide PDFs (Dec 2026). "q grade type" ; stages ; DC
const GUIDE_ALCH={
 "Potion of Healing":["2 Common Vital",1,12],"Potion of Greater Healing":["2 Fine Vital",2,15],
 "Potion of Superior Healing":["2 Rare Vital, 1 Common Holy",4,18],"Potion of Supreme Healing":["2 Exquisite Vital, 1 Fine Holy",6,21],
 "Antitoxin":["1 Common Vital, 1 Common Baneful",1,11],"Restful Draught":["1 Common Vital",1,11],
 "Elixir of Clear Mind":["1 Fine Vital, 1 Fine Volatile",2,15],"Garlic Posset":["1 Fine Vital, 1 Common Grave",2,14],
 "Alchemist's Fire":["2 Common Volatile",1,12],"Acid Vial":["1 Common Volatile, 1 Common Baneful",1,12],
 "Mistcloud Flask":["1 Common Volatile, 1 Common Grave",1,12],"Sanctified Flask":["1 Common Holy",1,13],
 "Sunflash Bomb":["1 Fine Volatile, 1 Common Holy",2,15],"Frostbite Flask":["1 Fine Volatile, 1 Common Wild",2,15],
 "Basic Poison":["1 Common Baneful",1,12],"Wolfsbane Oil":["1 Fine Baneful",2,15],"Serpent Venom":["1 Rare Baneful",3,17],
 "Grave Rot":["1 Fine Baneful, 1 Fine Grave",2,16],"Lamp Oil":["1 Common Volatile",1,10],"Smelling Salts":["1 Common Volatile",1,11],
 "Gravelight Candle":["1 Common Grave",1,13],"Preserving Salts":["1 Common Grave",1,11]};
const GUIDE_CONT={"Potion of Healing":"Vial","Potion of Greater Healing":"Vial","Potion of Superior Healing":"Crystal vial","Potion of Supreme Healing":"Crystal vial","Antitoxin":"Vial","Restful Draught":"Vial","Elixir of Clear Mind":"Vial","Garlic Posset":"Vial","Alchemist's Fire":"Flask","Acid Vial":"Vial","Mistcloud Flask":"Flask","Sanctified Flask":"Vial","Sunflash Bomb":"Flask","Frostbite Flask":"Flask","Basic Poison":"Vial","Wolfsbane Oil":"Vial","Serpent Venom":"Vial","Grave Rot":"Vial","Smelling Salts":"Vial","Gravelight Candle":"Candle"};
const GUIDE_COOK={
 "Hunter's Stew":["1 Common Meat, 1 Common Produce",1,10],"Black Bread and Dripping":["2 Common Produce",1,10],
 "Garlic and Onion Broth":["1 Common Produce, 2 Common Herbs",1,11],"Fisherman's Supper":["2 Common Fish, 1 Common Herbs",1,11],
 "Barley and Mushroom Pottage":["2 Common Produce, 1 Common Herbs",1,11],"Wolf-hunter's Breakfast":["1 Common Meat, 1 Common Produce, 1 Common Herbs",1,12],
 "Mountain Goulash":["2 Common Meat, 1 Common Herbs",2,12],"Venison Pie":["1 Fine Meat, 1 Common Produce, 1 Common Herbs",2,13],
 "Boar Roast with Apples":["2 Fine Meat, 1 Common Produce",2,14],"Monster Steak":["1 Rare Meat, 1 Common Herbs",2,15],
 "Hearth Feast":["1 Fine Meat, 1 Fine Produce, 2 Common Produce, 1 Common Herbs",3,15],
 "Wolf trophy meal":["2 Common Meat, 1 Common Herbs",1,12],"Mountain goat trophy meal":["2 Common Meat, 1 Common Herbs",1,12],
 "Dire wolf trophy meal":["2 Common Meat, 1 Common Herbs",2,13],"Wild boar trophy meal":["2 Common Meat, 1 Common Herbs",2,14],
 "Giant spider trophy meal":["2 Common Meat, 1 Common Herbs",2,14],"Phase spider trophy meal":["1 Rare Meat, 1 Fine Herbs",2,16],
 "Road Biscuits":["2 Common Produce",1,10,6],"Hunter's Jerky":["2 Common Meat, 1 Common Herbs",2,11,6],
 "Vallaki Honey Cakes":["1 Fine Produce, 1 Common Produce",1,13,4],"Ravenmint Chew":["2 Common Herbs",1,12,4],
 "Garlic Twists":["1 Common Produce, 2 Common Herbs",1,11,4],"Vistani Flatbread":["2 Common Produce",1,10,10],
 "Spiced Cider":["2 Common Produce, 1 Common Herbs",1,10],"Mulled Wine":["2 Common Produce, 1 Common Herbs",1,11],
 "Dwarven Stout":["2 Common Produce, 1 Common Herbs",2,12],"Nightwatch Tea":["1 Common Herbs, 1 Common Produce",1,10],
 "Ravenmint Tea":["2 Common Herbs",1,11],"Hearthroot Tonic":["1 Fine Herbs",1,14]};
const norm=s=>s.split(', ').sort().join(', ');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(1000);
 const data=await p.evaluate(()=>({alch:CFD.alch.map(r=>({n:r.n,i:r.i.map(x=>x[2]+' '+x[1]+' '+x[0]).join(', '),st:r.st,dc:r.dc,c:r.c,mk:r.mk})),cook:CFD.cook.map(r=>({n:r.n,i:r.i.map(x=>x[2]+' '+x[1]+' '+x[0]).join(', '),st:r.st,dc:r.dc,mk:r.mk,rat:r.rat}))}));
 // --- 1. data vs guide
 const appA={};data.alch.forEach(r=>appA[r.n.replace(/ \(5 flasks\)$/,'')]=r);
 Object.keys(GUIDE_ALCH).forEach(n=>{const g=GUIDE_ALCH[n],a=appA[n];if(!a)return ok(false,'alchemy recipe missing: '+n);
  ok(norm(a.i)===norm(g[0])&&a.st===g[1]&&a.dc===g[2]&&(a.c||'')===(GUIDE_CONT[n]||''),'alchemy matches guide: '+n+(norm(a.i)===norm(g[0])?'':' ['+a.i+' vs '+g[0]+']')+(a.st===g[1]&&a.dc===g[2]?'':' [st/dc '+a.st+'/'+a.dc+']'))});
 Object.keys(appA).forEach(n=>{if(!GUIDE_ALCH[n])ok(false,'alchemy recipe in app but not in guide: '+n)});
 const appC={};data.cook.forEach(r=>appC[r.n]=r);
 Object.keys(GUIDE_COOK).forEach(n=>{const g=GUIDE_COOK[n],a=appC[n];if(!a)return ok(false,'cooking recipe missing: '+n);
  ok(norm(a.i)===norm(g[0])&&a.st===g[1]&&a.dc===g[2]&&(g[3]==null||a.mk===g[3]),'cooking matches guide: '+n+(norm(a.i)===norm(g[0])?'':' ['+a.i+' vs '+g[0]+']'))});
 Object.keys(appC).forEach(n=>{if(!GUIDE_COOK[n]&&!appC[n].rat)ok(false,'cooking recipe in app but not in guide: '+n)});
 // --- 2. brew / cook every recipe end to end
 const res=await p.evaluate(()=>{var out=[];S.party=tpMake().slice(0,2);var m=S.party[0];m.wis="14";m.int="14";m.level="5";
  m.sheet="Tool proficiencies: Alchemist's supplies, Cook's utensils, Brewer's supplies, Herbalism kit";S.craft.alch=true;S.craft.cook=true;S.stash=[];
  var Q={Arcane:1,Holy:1,Wild:1};
  function ingName(x){var ty=x[0],g=x[1],src=x[3];if(Q[ty])return ty+" quintessence ("+g+")";if(/Vital|Volatile|Baneful|Grave/.test(ty))return ty+" reagent ("+g+")";
   if(src){var s=src[0].toUpperCase()+src.slice(1)+" meat";return g==="Common"?s:s+" ("+g+")"}return ty+" ("+g+")"}
  function count(){return invHolders().reduce(function(a,h){return a+invOf(h).reduce(function(b,r){return b+(r.q||1)},0)},0)}
  [["alch",crRecipes("alch")],["cook",crRecipes("cook")]].forEach(function(kr){var kind=kr[0];kr[1].forEach(function(o){var r=o.r,row={kind:kind,n:r.n,g:o.g};try{
   S.party.forEach(function(x){x.inv=[]});S.craft.buf=[];
   r.i.forEach(function(x){invAdd(m,ingName(x),x[2])});if(kind==="alch"&&r.c)invAdd(m,r.c,1);row.before=count();
   var K=crK();K.run=null;K.kind=kind;K.rec=r.n;K.ref=[];K.batch=1;K.pick={};K.who=m.id;K.steady=false;K.asst=false;K.lab=false;K.kit="";ui.crT=kind==="alch"?"brew":"cook";ui.tab="Crafting";render();
   var st=crSetup(kind,K);row.prof=st&&st.prof;row.dis=st&&st.dis;
   CRX.a_begin();row.began=!!K.run;row.left=count();if(!K.run){out.push(row);return}
   row.noCont=K.run.noContainer;var g=0;while(!K.run.done&&!K.run.ruined&&g++<10){K.tot="40";K.d20="15";CRX.stageDo(false)}
   row.done=K.run.done;row.stages=g;var O=K.run.out||{};row.serve=O.serve&&O.serve.people;row.items=(O.items||[]).map(function(i){return i.q+"x "+i.n}).join("; ");
   if(O.items&&O.items.length){K.run.dest=m.id;CRX.a_runadd();row.added=count()}
   if(O.serve){O.serve.sv=[m.id];CRX.a_serve();row.buf=S.craft.buf.filter(function(x){return x.cid===m.id}).map(function(x){return x.n}).join(",")}
   row.html=document.getElementById("main").innerText.length;
  }catch(e){row.err=String(e&&e.stack||e)}out.push(row)})});return out});
 res.forEach(r=>{const label=r.kind+' '+r.g+': '+r.n;
  if(r.err)return ok(false,label+' threw '+r.err);
  const good=r.began&&r.left===0&&r.done&&!r.noCont&&r.prof&&!r.dis&&(r.items||r.serve||r.buf);
  ok(good,label+' -> '+(r.items||(r.serve?'serves '+r.serve:'')||r.buf||'nothing')+(good?'':' '+JSON.stringify(r)))});
 const alchN=res.filter(r=>r.kind==='alch').length,cookN=res.filter(r=>r.kind==='cook').length;console.log('brewed',alchN,'alchemy entries (incl. distilling), cooked',cookN);
 ok(alchN===22+12&&cookN===29,'recipe lists: 22 alchemy + 12 distil, 29 cooking (Trail rations kept on Prep tab)');
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
