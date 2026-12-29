// Alchemy and Cooking are on by default; a choice to turn them off sticks
const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const st=()=>p.evaluate(()=>({a:crA(),c:crC(),nav:document.getElementById("nav").innerText.indexOf("Crafting")>-1,n:S.party.length,boxes:[...document.querySelectorAll('[data-crc]')].map(x=>x.checked).join()}));
 const boot=async f=>{if(f)await p.evaluate(f);await p.reload();await p.waitForTimeout(900);return st()};
 // write a save as the app left it, then stop the page saving over it on the way out
 const old=(craft)=>`(()=>{S.party=tpMake().slice(0,2);var o=JSON.parse(JSON.stringify(S));o.craft=${JSON.stringify(craft)};if(!o.craft)delete o.craft;var t=JSON.stringify(o),k=KEY;save=function(){};localStorage.setItem(k,t);var w=Storage.prototype.setItem;Storage.prototype.setItem=function(a,v){if(a!==k)w.call(this,a,v)}})()`;
 await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(900);
 let r=await st();ok(r.a&&r.c&&r.nav&&r.boxes==='true,true','new game: both on, Crafting tab and ticks shown');
 r=await boot(old({alch:false,cook:false,prof:{},buf:[]}));ok(r.a&&r.c&&r.nav&&r.n===2,'existing save with both off: turned on, party kept');
 r=await boot(old(null));ok(r.a&&r.c&&r.n===2,'save from before crafting: turned on');
 r=await boot(old({alch:true,cook:false,prof:{},buf:[]}));ok(r.a&&!r.c,'existing save with only Alchemy on: left alone');
 await boot(old({alch:false,cook:false}));
 await p.click('label:has([data-crc="alch"])');await p.click('label:has([data-crc="cook"])');await p.waitForTimeout(900);
 r=await st();ok(!r.a&&!r.c&&!r.nav,'both unticked on the Dashboard: off');
 r=await boot();ok(!r.a&&!r.c&&!r.nav&&r.boxes==='false,false','still off after a reload');
 ok(await p.evaluate(()=>{var n=norm(JSON.parse(JSON.stringify(S)));return !n.craft.alch&&!n.craft.cook}),'still off after a backup restore or sync');
 await p.evaluate(()=>{S.craft.alch=S.craft.cook=true;crPset(S.party[0].id,'brew',1);crBuff(S.party[0].id,'Well Fed',8,'x');save()});await p.waitForTimeout(900);
 r=await boot();const k=await p.evaluate(()=>({b:S.craft.buf.length,p:(S.craft.prof[S.party[0].id]||{}).brew}));ok(r.a&&r.c&&k.b===1&&k.p===1,'reload keeps the toggles, buffs and crew kit');
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
