// Phone companion sweep: every character x every section (Purse, Inventory, Spells, Crafting) x online / offline / access denied.
// Presses every button, toggle, select and field (seeded random), then lets the DM pick up the changes. Records errors.
// Usage: node tests/sweep-phone.js [actionsPerScreen=40] [seed=1]
const {chromium}=require('playwright');const path=require('path');const FB=require(path.join(__dirname,'fb-mock.js'));
const ROOT=path.resolve(__dirname,'..');const CODE='phonesweep123456';const N=+process.argv[2]||40,SEED=+process.argv[3]||1;
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const store={};const b=await chromium.launch();let net='online';
 const handler=FB(store);const route=r=>net==='denied'?r.fulfill({status:401,contentType:'application/json',body:'{"error":"Permission denied"}'}):net==='offline'?r.abort():handler(r);
 const dmCtx=await b.newContext({viewport:{width:1280,height:900}});await dmCtx.route(/firebasedatabase\.app/,r=>handler(r));
 const dm=await dmCtx.newPage();const errs=[];dm.on('pageerror',e=>errs.push({m:'DM: '+e.message,at:'dm'}));
 await dm.goto('file://'+ROOT+'/index.html');await dm.waitForTimeout(1200);
 const names=await dm.evaluate((code)=>{S.pu={code:code,lock:false};S.party=tpMake();S.craft.alch=true;S.craft.cook=true;
  S.party.forEach(m=>{["Dagger","Longsword","Shield","Rope, hempen (50 feet)","Potion of healing","Torch","Wolf meat","Vital reagent (Common)"].forEach(n=>invAdd(m,n,2))});
  try{crBuff(S.party[0].id,"Well Fed: Hunter's Stew",8,"x")}catch(e){}save();render();return S.party.map(m=>m.name)},CODE);
 await dm.evaluate(()=>Promise.all([insTick(),spsTick(),PUA.add({k:"coin",d:{gp:50,sp:20},note:"sweep"})]));await dm.waitForTimeout(1500);
 ok(store.parties&&store.parties[CODE]&&store.parties[CODE].inv,'DM published '+names.length+' characters');
 const phCtx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await phCtx.route(/firebasedatabase\.app/,route);
 const ph=await phCtx.newPage();let last='';
 ph.on('pageerror',e=>errs.push({m:e.message,at:last,st:(e.stack||'').split('\n').slice(0,3).join(' / ')}));
 ph.on('dialog',d=>d.type()==='confirm'?d.accept():d.dismiss());
 await ph.goto('file://'+ROOT+'/companion.html?c='+CODE);await ph.waitForTimeout(1500);
 let actions=0;
 for(const nm of names)for(const sec of ['purse','inv','spells','craft'])for(const mode of ['online','offline','denied']){
  net='online';last=nm+' '+sec+' '+mode+' (open)';
  await ph.evaluate(([n,s])=>{localStorage.setItem('pu-name',n);localStorage.setItem('pu-sec',s)},[nm,sec]);await ph.reload();await ph.waitForTimeout(1600);
  net=mode;if(mode==='offline')await phCtx.setOffline(true);
  const res=await ph.evaluate(async([N,seed])=>{var a=seed>>>0,rnd=function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
   var log=[],errs=[];var on=function(ev){errs.push({m:String(ev.message||ev.reason),at:log[log.length-1]||'open'})};window.addEventListener('error',on);window.addEventListener('unhandledrejection',function(ev){var m=String(ev.reason&&ev.reason.message||ev.reason);if(!/fetch|network|denied|Failed|reach/i.test(m))errs.push({m:'unhandled: '+m,at:log[log.length-1]})});
   var txt0=document.body.innerText.length;
   for(var i=0;i<N;i++){var C=[...document.querySelectorAll('button,select,input,textarea,[data-iv],[data-cf],[data-sec]')].filter(function(el){if(el.disabled||el.type==='file')return false;var r=el.getBoundingClientRect();return r.width>0&&r.height>0&&!/reset|forget|leave party|sign out/i.test(el.textContent||'')});
    if(!C.length)break;var el=C[Math.floor(rnd()*C.length)];var d=(el.tagName+' '+Object.keys(el.dataset||{}).map(function(k){return k+'='+el.dataset[k]}).join(' ')+" '"+(el.textContent||el.value||'').trim().slice(0,30)+"'").replace(/\s+/g,' ');log.push(d);
    try{if(el.tagName==='SELECT'){if(el.options.length){el.selectedIndex=Math.floor(rnd()*el.options.length);el.dispatchEvent(new Event('change',{bubbles:true}))}}
     else if(el.tagName==='INPUT'&&(el.type==='checkbox'||el.type==='radio'))el.click();
     else if(el.tagName==='INPUT'||el.tagName==='TEXTAREA'){el.value=el.type==='number'?String(Math.floor(rnd()*30)):['Rope','5','','note','-2','Fireball'][Math.floor(rnd()*6)];el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
     else el.click()}catch(e){errs.push({m:e.message,at:d})}
    if(i%5===4)await new Promise(r=>setTimeout(r,120))}
   await new Promise(r=>setTimeout(r,600));window.removeEventListener('error',on);return{n:log.length,errs:errs,txt0:txt0}},[N,SEED+names.indexOf(nm)*7+sec.length]).catch(e=>({n:0,errs:[{m:'evaluate failed: '+e.message,at:last}]}));
  actions+=res.n;res.errs.forEach(e=>errs.push({m:e.m,at:nm+' '+sec+' '+mode+': '+e.at}));if(!res.txt0)errs.push({m:'empty screen',at:last});
  if(mode==='offline')await phCtx.setOffline(false);net='online';await ph.waitForTimeout(2500); // queued changes flush
  await dm.evaluate(()=>Promise.all([insTick(),spsTick(),PUA.sync()]).catch(()=>{}));await dm.waitForTimeout(600);
 }
 const dmState=await dm.evaluate(()=>({party:S.party.length,ok:S.party.every(m=>Array.isArray(m.inv)&&m.inv.every(r=>r.n&&r.q>=1))}));
 const uniq={};errs.forEach(e=>{const k=e.m.slice(0,160);(uniq[k]=uniq[k]||{n:0,at:e.at,st:e.st}).n++});const ek=Object.keys(uniq);
 ok(ek.length===0,'phone sweep: '+names.length+' characters x 4 sections x 3 network states, '+actions+' actions, '+(ek.length?ek.length+' distinct errors':'no errors'));
 ek.forEach(k=>console.log('    ERROR x'+uniq[k].n+': '+k+'\n      last action: '+uniq[k].at+(uniq[k].st?'\n      '+uniq[k].st:'')));
 ok(dmState.party===names.length&&dmState.ok,'DM data still valid after taking in every phone change');
 console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
