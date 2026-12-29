const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
// Forest Clearing map location (1.828)
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:900},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{var o={},N="Forest Clearing";
  o.list=S.locations.filter(l=>l.name===N).length;
  var old=JSON.parse(JSON.stringify(S));old.locations=old.locations.filter(l=>l.name!==N);var v=old.locations.find(l=>l.name==="Vallaki");v.notes="my own notes";
  var m=norm(old);o.mig=m.locations.filter(l=>l.name===N).length;o.kept=m.locations.find(l=>l.name==="Vallaki").notes;
  o.pt=TRVM.pts.filter(x=>x===N).length;S.trv.row=false;
  o.bad=TRVM.pts.filter(q=>q!==N&&[true,false].some(rd=>{var l=tvLeg(q,N,rd),k=tvPath(q,N,rd,false);return !l||!(l.h>0&&l.h<24)||!k||k.length<2||k.some(z=>!isFinite(z[0])||!isFinite(z[1]))}));
  o.fork=tvLeg("Black Carriage Fork",N,true);o.bone=tvLeg("Old Bonegrinder",N,true);o.vb=tvLeg("Village of Barovia",N,true);S.trv.row=true;
  o.others=[tvLeg("Vallaki","Krezk",true),tvLeg("Vallaki","Mad Mage 1",true)];o.rest=(SS.loc=N,restLocDef());o.party=tvPartyPt();SS.loc="Vallaki";
  return o});
 console.log(JSON.stringify(r));
 ok(r.list===1,'in the Locations list once');ok(r.mig===1&&r.kept.startsWith('my own notes'),'an older save gains it and keeps its notes');
 ok(r.pt===1&&!r.bad.length,'routes to and from every pin '+r.bad);ok(r.fork.h<r.vb.h&&r.bone.h<r.vb.h,'nearer the fork and Bonegrinder than the village');
 ok(r.rest===0,'rests as wilderness');ok(r.party==='Forest Clearing','party marker can stand there');
 await p.evaluate(()=>{var d=document.createElement('div');d.id='tmap';d.style.cssText='position:fixed;inset:0;z-index:99999;background:#fff';d.innerHTML=mapLands();document.body.appendChild(d)});await p.waitForTimeout(500);
 ok(await p.evaluate(()=>/X2<\/text>/.test(document.getElementById('tmap').innerHTML)&&/>Forest Clearing<\/text>/.test(document.getElementById('tmap').innerHTML)),'pin and label drawn');
 if(process.env.SHOT)await p.locator('#tmap').screenshot({path:process.env.SHOT});
 await p.evaluate(()=>document.getElementById('tmap').remove());
 // real double tap on the pin on the Maps tab
 const tab='Map';await p.evaluate(t=>{ui.tab=t;render()},tab);await p.waitForTimeout(400);
 const g=p.locator('g[data-mp="Forest Clearing"]').first();ok(await g.count()===1,'pin can be tapped on the Maps tab');
 if(await g.count()){await g.scrollIntoViewIfNeeded();await g.dblclick();await p.waitForTimeout(500);ok(await p.evaluate(()=>S.trv.dest)==='Forest Clearing','double tap sets it as the destination')}
 if(process.env.SHOT)await p.screenshot({path:process.env.SHOT.replace('.png','2.png')});
 ok(!errs.length,'no page errors '+errs.join(' | '));await b.close();process.exit(fails?1:0)})();
