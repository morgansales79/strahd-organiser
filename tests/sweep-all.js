// Exhaustive UI sweep: every tab (and sub-tab) in every mode; presses every button, toggle, select and field on
// screen (seeded random order, several rounds) and records page errors. In Testing mode and the combat sandbox it
// also checks that the real save, Firebase (phones) and Google are never touched.
// Each screen runs until every control on it has been used at least once (or the cap is hit).
// Usage: node tests/sweep-all.js [maxActionsPerScreen=400] [seed=1] [modeRegex]
const {chromium}=require('playwright');const path=require('path');const FB=require(path.join(__dirname,'fb-mock.js'));
const ROOT=path.resolve(__dirname,'..');const CODE='sweepcode1234567';const N=+process.argv[2]||400,SEED=+process.argv[3]||1;
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const MODES=[
 {id:'normal-crafting-off',craft:[0,0]},
 {id:'normal-crafting-both',craft:[1,1]},
 {id:'alchemy-only',craft:[1,0],tabs:['Dashboard','Party','Encounter','Crafting','Spells']},
 {id:'cooking-only',craft:[0,1],tabs:['Dashboard','Party','Encounter','Crafting','Spells','Travel']},
 {id:'practice',craft:[1,1],prac:1,tabs:['Crafting']},
 {id:'testing-mode',craft:[1,1],test:1},
 {id:'testing-mode-crafting-off',craft:[0,0],test:1},
 {id:'combat-sandbox',craft:[1,1],sbx:1,tabs:['Sandbox','Sandbox','Sandbox','Sandbox']},
 {id:'light-theme',craft:[1,1],light:1,tabs:['Dashboard','Party','Encounter','Crafting','Spells','Locations']},
];
const SUBTABS={Crafting:['gather','harvest','brew','cook','prep','stock','crew','camp'],Spells:['spells','inventory','treasure']};
(async()=>{const store={};const b=await chromium.launch();const report=[];
 const ONLY=process.argv[4]?new RegExp(process.argv[4]):null;
 for(const mode of MODES){if(ONLY&&!ONLY.test(mode.id))continue;
  const ctx=await b.newContext({viewport:{width:1280,height:900}});const fbw=[],gw=[];
  await ctx.route(/firebasedatabase\.app/,r=>{const q=r.request();if(q.method()!=='GET')fbw.push(q.method()+' '+new URL(q.url()).pathname);return FB(store)(r)});
  await ctx.route(/googleapis\.com|accounts\.google|gstatic|vision\.google/,r=>{const q=r.request();if(!(q.method()==='GET'&&/gsi\/client|gstatic/.test(q.url())))gw.push(q.method()+' '+q.url().slice(0,80));return r.abort()});
  const p=await ctx.newPage();const errs=[];let last='';
  p.on('pageerror',e=>errs.push({m:e.message,at:last,st:(e.stack||'').split('\n').slice(0,3).join(' / ')}));
  p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|net::|Failed to load resource|favicon/.test(m.text()))errs.push({m:'console: '+m.text().slice(0,200),at:last})});
  p.on('dialog',d=>d.type()==='confirm'?d.accept():d.dismiss());
  await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(1200);
  // rich starting game
  await p.evaluate(([mode,code])=>{
   window.confirm=()=>true;window.alert=()=>{};window.prompt=()=>"1";
   S.party=tpMake();S.pu={code:code,lock:false};S.craft.alch=!!mode.craft[0];S.craft.cook=!!mode.craft[1];
   var m=S.party[0];m.sheet="Tool proficiencies: Alchemist's supplies, Cook's utensils, Brewer's supplies, Herbalism kit";
   ["Dagger","Longsword","Rope, hempen (50 feet)","Potion of healing","Vial","Flask","Torch"].forEach(n=>invAdd(m,n,2));
   try{["Vital reagent (Common)","Volatile reagent (Common)","Meat (Common)","Produce (Common)","Herbs (Common)","Wolf meat","Salt","Fish (Common)"].forEach(n=>invAdd(m,n,4))}catch(e){}
   try{stNew("Cellar",true)}catch(e){}
   try{var e=S.enemies.filter(x=>/^Wolf$/i.test(x.name))[0]||S.enemies[0];[0,1].forEach(i=>S.combatants.push({id:uid(),kind:"mon",ref:e.id,name:e.name+" "+(i+1),hp:i?"0":"5",max:"11",init:"12",dex:"2",ac:"13"}))}catch(e){}
   save();render()},[mode,CODE]);
  await p.evaluate(()=>Promise.all([insTick&&insTick(),spsTick&&spsTick()]).catch(()=>{}));await p.waitForTimeout(800);
  if(mode.light)await p.evaluate(()=>{var b=document.querySelector('[data-a="theme"]');if(b)b.click()});
  if(mode.prac)await p.evaluate(()=>{ui.crPrac=true});
  if(mode.test)await p.evaluate(()=>tmEnter());
  if(mode.sbx)await p.evaluate(()=>{ui.tab="Sandbox";render();var b=document.querySelector('[data-sb]');if(b)b.click()});
  const cdp=await ctx.newCDPSession(p);await cdp.send('Performance.enable');const heap=async()=>{const m=(await cdp.send('Performance.getMetrics')).metrics;return Math.round((m.find(x=>x.name==='JSHeapUsedSize')||{}).value/1048576)};const heap0=await heap();
  const real0=await p.evaluate(()=>localStorage.getItem(KEY));fbw.length=0;gw.length=0;
  const tabs=mode.tabs||await p.evaluate(()=>[...document.querySelectorAll('#nav [data-t]')].map(b=>b.dataset.t));
  let clicks=0,distinct=0;const left=[];
  for(const tab of tabs){const subs=SUBTABS[tab]||[null];
   for(const sub of subs){
    const scr=tab+(sub?'/'+sub:'');last=mode.id+' '+scr+' (open)';
    const res=await p.evaluate(([tab,sub,N,seed,mode])=>{
     var rnd=(function(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})(seed*7919+(tab+'/'+(sub||'')).split('').reduce(function(h,c){return(h*31+c.charCodeAt(0))|0},0));
     var log=[],errs=[];var onE=function(ev){errs.push({m:String(ev.message||ev.reason),at:log[log.length-1]||"open"})};window.addEventListener("error",onE);
     function open(){ui.tab=tab;if(tab==="Crafting"&&sub)ui.crT=sub;if(tab==="Spells"&&sub){var t=document.querySelector('[data-eq="tab"][data-v="'+sub+'"]');render();t=document.querySelector('[data-eq="tab"][data-v="'+sub+'"]');if(t)t.click();return}render()}
     try{open()}catch(e){errs.push({m:"open: "+e.message,at:"open"})}
     var opened=document.getElementById("main").innerText.length;
     var SKIP=/latest app version|restore file|sign in|sign out|reset everything|delete all|start over|wipe|clear all data/i;
     function cands(){return[...document.querySelectorAll('#main button,#main select,#main input,#main textarea,#main [data-a]:not(button),body > div[role=dialog]:not([hidden]) button,body > div:not(.wrap):not([hidden]) button,body > div:not(.wrap):not([hidden]) input,body > div:not(.wrap):not([hidden]) select')]
      .filter(function(el){if(el.disabled)return false;if(el.type==="file"||el.closest("label")&&el.closest("label").querySelector('input[type=file]'))return false;if(el.closest("#nav")||el.closest("header"))return false;if(el.dataset&&el.dataset.v!==undefined&&(el.dataset.cr==="tab"||el.dataset.eq==="tab"))return false;
       if(el.dataset&&(el.dataset.tm!==undefined||(el.dataset.sb!==undefined&&(!mode.sbx||el.dataset.sb==="exit"))))return false;if(SKIP.test(el.textContent||"")||SKIP.test(el.title||""))return false;
       if(el.dataset&&el.dataset.a&&/^(gsync|gset|update|reset|wipe|restore|nuke)$/.test(el.dataset.a))return false;var r=el.getBoundingClientRect();return r.width>0&&r.height>0})}
     var seen={};function desc(el){return(el.tagName+" "+Object.keys(el.dataset||{}).filter(function(k){return!/^(id|h|i|cid)$/.test(k)}).map(function(k){return k+"="+el.dataset[k]}).join(" ")+" '"+(el.tagName==="BUTTON"?(el.textContent||"").trim().slice(0,30):"")+"'").replace(/\s+/g," ")}
     var untouched=0;for(var i=0;i<N;i++){var C=cands();if(!C.length)break;var U=C.filter(function(el){return!seen[desc(el)]});if(!U.length&&i>=20)break;var el=U.length?U[Math.floor(rnd()*U.length)]:C[Math.floor(rnd()*C.length)];seen[desc(el)]=1;
      var d=(el.tagName+" "+["a","cr","eq","inv","lt","sp","crg","crp","crf","k"].map(function(k){return el.dataset&&el.dataset[k]?k+"="+el.dataset[k]:""}).join(" ")+" '"+(el.textContent||el.value||el.placeholder||"").trim().slice(0,30)+"'").replace(/\s+/g," ");
      log.push(d);
      try{if(el.tagName==="SELECT"){if(el.options.length){el.selectedIndex=Math.floor(rnd()*el.options.length);el.dispatchEvent(new Event("change",{bubbles:true}))}}
       else if(el.tagName==="INPUT"&&(el.type==="checkbox"||el.type==="radio")){el.click()}
       else if(el.tagName==="INPUT"||el.tagName==="TEXTAREA"){var v=el.type==="number"?String(Math.floor(rnd()*25)):["Wolf","12","","Test note","Longsword","-3","999"][Math.floor(rnd()*7)];el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));if(rnd()<0.2)el.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}))}
       else el.click()}catch(e){errs.push({m:e.message,at:d,st:String(e.stack||"").split("\n").slice(0,3).join(" / ")})}
      try{var tx=document.getElementById("main").innerText,bad=tx.match(/.{0,40}(\bNaN\b|\bundefined\b|\[object Object\]|Infinity).{0,40}/);if(bad)errs.push({m:"shows '"+bad[1]+"' on screen: "+bad[0].replace(/\s+/g," "),at:d})}catch(e){}
      if(ui.tab!==tab||(tab==="Crafting"&&sub&&ui.crT!==sub)){try{open()}catch(e){}}
      if(i%15===14){try{["invov","nzov","npov","mapov","scanov"].forEach(function(id){var o=document.getElementById(id);if(o&&!o.hidden&&o.style.display!=="none"){var x=o.querySelector('[data-inv="close"],[data-a="close"],.close');if(x)x.click()}});open()}catch(e){errs.push({m:"reopen: "+e.message,at:d})}}}
     window.removeEventListener("error",onE);
     untouched=cands().filter(function(el){return!seen[desc(el)]}).length;return{opened:opened,n:log.length,errs:errs,tabNow:ui.tab,distinct:Object.keys(seen).length,untouched:untouched}},[tab,sub,N,SEED,mode]).catch(e=>({opened:0,n:0,errs:[{m:'evaluate failed: '+e.message,at:'?'}]}));
    clicks+=res.n;distinct+=res.distinct||0;if(res.untouched)left.push(scr+':'+res.untouched);res.errs.forEach(e=>errs.push(e));
    if(!res.opened)errs.push({m:'screen opened empty',at:scr});
    await p.waitForTimeout(150);
    // page navigated away? come back
    if(!(await p.evaluate(()=>typeof S==='object').catch(()=>false))){errs.push({m:'page reloaded/navigated',at:scr});await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(1200)}
   }}
  await p.waitForTimeout(1500);
  const st=await p.evaluate(()=>({tm:TSM.on,sbx:SBX.on,real:localStorage.getItem(KEY)})).catch(()=>({}));
  const integ=await p.evaluate(()=>{var bad=[];try{var j=JSON.stringify(S);if(/NaN|null,"q"|"q":0[,}]/.test(j))bad.push('suspicious values in game data');var n=norm(JSON.parse(j));(n.party||[]).forEach(function(m){(m.inv||[]).forEach(function(r){if(!r.n||!(r.q>=1))bad.push('bad inventory row '+JSON.stringify(r).slice(0,80))})});
   var raw=localStorage.getItem(KEY);if(raw)norm(JSON.parse(raw))}catch(e){bad.push('data does not load: '+e.message)}return bad}).catch(e=>['check failed '+e.message]);
  integ.forEach(m=>errs.push({m:'data: '+m,at:'end of '+mode.id}));
  const uniq={};errs.forEach(e=>{const k=e.m.slice(0,160);(uniq[k]=uniq[k]||{n:0,at:e.at,st:e.st}).n++});
  const ek=Object.keys(uniq);
  ok(ek.length===0,mode.id+': '+tabs.length+' tabs, '+clicks+' actions on '+distinct+' distinct controls, '+(ek.length?ek.length+' distinct errors':'no errors'));
  ek.forEach(k=>console.log('    ERROR x'+uniq[k].n+': '+k+'\n      last action: '+uniq[k].at+(uniq[k].st?'\n      '+uniq[k].st.slice(0,300):'')));
  if(mode.test||mode.sbx){
   ok(st.real===real0,mode.id+': real save untouched');
   ok(fbw.length===0,mode.id+': nothing sent to the phones'+(fbw.length?' '+JSON.stringify([...new Set(fbw)].slice(0,6)):''));
   ok(gw.length===0,mode.id+': nothing sent to Google'+(gw.length?' '+gw[0]:''));
   ok(mode.test?st.tm:st.sbx,mode.id+': still in '+(mode.test?'testing mode':'the sandbox')+' after the sweep');
  }
  try{await cdp.send('HeapProfiler.collectGarbage')}catch(e){}const heap1=await heap().catch(()=>0);console.log('    memory: '+heap0+' MB at start, '+heap1+' MB after the sweep; saved game '+Math.round((st.real||'').length/1024)+' KB');ok(heap1<400,mode.id+': memory stays reasonable');
  if(left.length)console.log('    not reached (raise actions per screen): '+left.join(', '));
  report.push({mode:mode.id,clicks,distinct,errors:ek.length});await ctx.close()}
 console.log(JSON.stringify(report));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
