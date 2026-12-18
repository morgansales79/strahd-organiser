const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{var o={};S.party=tpMake();S.combatants=[];ui.tab="Encounter";save();render();document.querySelector('[data-a="encparty"]').click();
  var c=S.combatants.find(x=>/Druid/.test((tgMemb(x)||{}).className||"")),m=tgMemb(c);o.max=wsUseMax(m);
  m.wsUsed=0;wsChGo(c,"Wolf",11,13);o.first=c.wsOn&&m.wsUsed===1;var ask=document.getElementById("wsask");o.noAsk=!ask||ask.style.display==="none";
  c.wsOn=false;m.wsUsed=o.max;wsChGo(c,"Wolf",11,13);ask=document.getElementById("wsask");o.asked=ask&&ask.style.display!=="none"&&/No Wild Shapes left/.test(ask.innerHTML);o.notYet=!c.wsOn&&m.wsUsed===o.max;
  ask.querySelector('[data-wsk="no"]').click();o.cancel=!c.wsOn&&m.wsUsed===o.max&&ask.style.display==="none";
  wsChGo(c,"Wolf",11,13);ask.querySelector('[data-wsk="yes"]').click();c=clCmb(c.id);o.yes=c.wsOn&&tgMemb(c).wsUsed===o.max+1;
  c.wsOn=false;save();render();var bt=document.querySelector('[data-a="wson"][data-id="'+c.id+'"]');o.wsonBtn=!!bt;if(bt){bt.click();o.wsonAsk=ask.style.display!=="none"&&!clCmb(c.id).wsOn;ask.querySelector('[data-wsk="yes"]').click();o.wsonYes=clCmb(c.id).wsOn}
  return o});
 console.log(JSON.stringify(r));
 ok(r.first&&r.noAsk,'Wild Shape with uses left: no question');ok(r.asked&&r.notYet,'limit reached: asks before changing');ok(r.cancel,'Cancel leaves the druid as is');ok(r.yes,'Yes changes and counts the use');
 if(r.wsonBtn)ok(r.wsonAsk&&r.wsonYes,'encounter card Wild Shape button asks too');
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
