const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(800);
 await p.evaluate(()=>{S.party=tpMake();S.combatants=[];S.round=1;S.turnId="";S.noauto=true;ui.tab="Encounter";save();render();document.querySelector('[data-a="encparty"]').click();
  S.combatants.push({id:"m1",kind:"mon",name:"Ogre",init:"30",hp:"59",max:"59",ac:"11",conds:[]});S.combatants.forEach((c,i)=>{if(!c.init)c.init=String(10+i)});save();render()});
 const info=await p.evaluate(()=>S.combatants.map(c=>[c.id,c.name,c.kind,c.hp,(tgMemb(c)||{}).className]));console.log(JSON.stringify(info));
 const at={kind:"atk",name:"Greatclub",bonus:30,auto:true,parts:[{n:2,d:8,k:4,t:"bludgeoning"}]};
 // 1. cancel restores
 const r=await p.evaluate((at)=>{var o={};var pc=S.combatants.find(c=>c.kind==="pc");pc.wsOn=true;pc.wsHp="20";pc.wsMax="34";save();
  tgOpen("m1",0,at);var pop=document.getElementById("tgpop");o.wsShown=/beast 20\/34/.test(pop.innerHTML);o.cancelOnly=!!pop.querySelector('[data-tg="cancel"]')&&!pop.querySelector('[data-tg="apply"]')&&!pop.querySelector('[data-tg="close"]');
  ui.tg.sel={};ui.tg.sel[pc.id]=true;tgDraw();o.hp0=[pc.hp,pc.wsHp,pc.wsOn];o.log0=S.clog.length;
  pop.querySelector('[data-tg="roll"]').click();var pc1=clCmb(pc.id);o.hp1=[pc1.hp,pc1.wsHp,pc1.wsOn];o.both=!!pop.querySelector('[data-tg="apply"]')&&!!pop.querySelector('[data-tg="cancel"]');
  pop.click();o.backdropKeeps=pop.style.display!=="none";
  pop.querySelector('[data-tg="cancel"]').click();var pc2=clCmb(pc.id);o.hp2=[pc2.hp,pc2.wsHp,pc2.wsOn];o.closed=pop.style.display==="none"&&!ui.tg;o.log2=S.clog.length;
  // 2. apply shows summary
  tgOpen("m1",0,at);ui.tg.sel={};ui.tg.sel[pc.id]=true;tgDraw();pop.querySelector('[data-tg="roll"]').click();var dmg=tgDmg(ui.tg.res.rows[0],at).tot;o.dmg=dmg;
  pop.querySelector('[data-tg="apply"]').click();var ap=document.getElementById("atkpop");o.sum=ap&&ap.style.display!=="none"?ap.innerText:"";var pc3=clCmb(pc.id);o.hp3=[pc3.hp,pc3.wsHp,pc3.wsOn];o.name=pc.name;return o},at);
 console.log(JSON.stringify(r));
 ok(r.wsShown,'target list shows druid and beast HP');ok(r.cancelOnly,'before rolling: only Cancel');ok(r.both,'after rolling: Apply and Cancel');
 ok(r.backdropKeeps,'tapping outside after a roll does not close it');
 ok(JSON.stringify(r.hp2)===JSON.stringify(r.hp0)&&r.closed&&r.log2===r.log0,'Cancel undoes the damage and closes');
 ok(r.sum.indexOf(r.name)>-1&&r.sum.indexOf(r.dmg+' damage')>-1,'Apply shows who took how much damage');
 ok(JSON.stringify(r.hp3)!==JSON.stringify(r.hp0),'Apply keeps the damage');
 // 3. spell target limit (Bless)
 const s=await p.evaluate(()=>{var o={};document.getElementById("atkpop").style.display="none";var cl=S.combatants.find(c=>c.kind==="pc");if(!cl)return {none:1};
  clCastOpen(cl.id);var Cs=ui.cs;Cs.spk=spAll().find(x=>x.n==="Bless").k;Cs.free=true;clCastDraw();var ov=document.getElementById("castov");
  o.lbl=(ov.querySelector('.cllim')||{}).textContent;var boxes=[...ov.querySelectorAll('input[data-clc="tgt"]')];o.n=boxes.length;
  boxes.forEach(x=>{var bx=ov.querySelector('input[data-clc="tgt"][data-id="'+x.dataset.id+'"]');if(bx&&!bx.checked&&!bx.disabled){bx.checked=true;bx.dispatchEvent(new Event("change",{bubbles:true}))}});
  o.sel=Object.keys(ui.cs.sel).filter(k=>ui.cs.sel[k]).length;o.dis=ov.querySelectorAll('input[data-clc="tgt"]:disabled').length;
  var hp=spTgtMax(spAll().find(x=>x.n==="Hold Person"),3),hp2=spTgtMax(spAll().find(x=>x.n==="Hold Person"),2),bl2=spTgtMax(spAll().find(x=>x.n==="Bless"),2),mcw=spTgtMax(spAll().find(x=>x.n==="Mass Cure Wounds"),5),fb=spTgtMax(spAll().find(x=>x.n==="Fireball"),3);o.lims=[hp2,hp,bl2,mcw,fb];return o});
 console.log(JSON.stringify(s));
 ok(s.sel===3&&s.n>3?s.dis===s.n-3:s.sel<=3,'Bless: no more than 3 targets, the rest greyed out');
 ok(JSON.stringify(s.lims)==='[1,2,4,6,0]','target limits: Hold Person 1/2, Bless L2 4, Mass Cure 6, Fireball none');
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
