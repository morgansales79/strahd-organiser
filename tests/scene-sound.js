const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
// Madam Eva's Tent scene sound at Tser Pool Encampment (1.816)
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(800);
 const r=await p.evaluate(async()=>{var o={},L=S.locations.find(x=>x.name==="Tser Pool Encampment");
  L.notes="<z=17>Tser Pool Encampment</z>\nRead aloud: The camp is noisy with song.\n\n<z=15>Madam Eva’s Tent</z>\nRead aloud: Inside the tent an old woman waits.";
  L.audio={id:"camp1",name:"Camp"};L.audioE={id:"eva1",name:"Eva"};SS.loc="Tser Pool Encampment";AE.force=null;AE.cur=undefined;audTick();
  o.start=audWant().id;
  // card row
  ui.tab="Locations";ui.edit=true;render();o.row=/Madam Eva's Tent sound/.test(document.body.innerHTML)&&!!document.querySelector('[data-aud="pick"][data-loc="e:Tser Pool Encampment"]');
  ui.edit=false;render();
  // voice clip 1 (camp) does not switch, clip 2 (tent) does
  var ran=[];voFile=function(){return{file:{id:"f"}}};voRun=function(k){ran.push(k)};
  voPlay("Tser Pool Encampment|1");o.afterCamp=audWant().id;voStop(true);
  voPlay("Tser Pool Encampment|2");o.afterTent=audWant().id;o.cur=AE.cur;o.ran=ran.length;voStop(true);
  // back button in panel
  var pn=document.getElementById("audpanel");pn.style.display="block";audUI();o.back=!!pn.querySelector('[data-aud="unsc"]');pn.querySelector('[data-aud="unsc"]').click();o.afterBack=audWant().id;pn.style.display="none";
  // heading tap toggles
  render();var fb=document.querySelector('[data-a="locfull"][data-loc="Tser Pool Encampment"]');if(fb)fb.click();var h=document.querySelector('#nzov [data-sca="Tser Pool Encampment"]');o.head=!!h;if(h){h.click();o.tap1=audWant().id;h.click();o.tap2=audWant().id;h.click()}
  // leaving the location clears it
  SS.loc="Vallaki";o.left=audWant()?audWant().id:null;SS.loc="Tser Pool Encampment";o.back2=audWant().id;
  // other locations have no third row
  o.only=S.locations.filter(l=>scAud(l.name)).length;
  // survives save/load
  o.keep=norm(JSON.parse(JSON.stringify(S))).locations.find(x=>x.name==="Tser Pool Encampment").audioE;
  return o});
 console.log(JSON.stringify(r));
 ok(r.start==="camp1","camp sound plays at Tser Pool");ok(r.row,"Madam Eva's Tent sound row on the card in edit mode");
 ok(r.afterCamp==="camp1","camp voice clip keeps camp sound");ok(r.afterTent==="eva1"&&r.cur==="eva1"&&r.ran===2,"tent voice clip switches to Eva sound");
 ok(r.back&&r.afterBack==="camp1","Back to camp sound button");ok(r.head&&r.tap1==="eva1"&&r.tap2==="camp1","tapping the heading toggles");
 ok(r.left!=="eva1"&&r.back2==="camp1","leaving clears the Eva sound");ok(r.only===1,"only Tser Pool has the slot");
 ok(r.keep&&r.keep.id==="eva1","audioE saved");ok(!errs.length,"no page errors "+errs.join(" | "));
 await b.close();process.exit(fails?1:0)})();
