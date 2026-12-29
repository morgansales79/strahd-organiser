// Drop-downs on the Crafting pages fit their longest option and never stick out of their card
const {chromium}=require('playwright');const path=require('path');
const ROOT=path.resolve(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const errs=[];
 for(const [vn,w,h] of [['desktop',1400,900],['tablet',800,1200],['narrow',390,800]]){const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+ROOT+'/index.html');await p.waitForTimeout(900);
  await p.evaluate(()=>{S.party=tpMake();S.craft.alch=S.craft.cook=true;["Vital reagent (Common)","Meat (Common)","Produce (Common)","Wolf meat","Salt"].forEach(n=>invAdd(S.party[0],n,6));ui.tab="Crafting";ui.crPrac=true;render()});
  const chk=sel=>p.evaluate(sel=>[...document.querySelectorAll(sel+' select')].filter(s=>s.offsetWidth).map(s=>{var r=s.getBoundingClientRect(),k=s.closest('.card'),R=k.getBoundingClientRect(),c=s.cloneNode(true);c.style.cssText='width:auto;position:absolute;max-width:none;min-width:0';s.parentNode.appendChild(c);var n=c.offsetWidth;c.remove();return{k:JSON.stringify(s.dataset),w:Math.round(r.width),n:n,out:r.right>R.right+1||r.left<R.left-1,room:R.width-60}}),sel);
  const judge=(l,name)=>{const bad=l.filter(x=>x.out||x.w>x.n+1||(x.w<x.n-1&&x.n<x.room));ok(l.length>0&&!bad.length,vn+' '+name+': '+l.length+' drop-downs fit '+JSON.stringify(bad))};
  for(const t of ['gather','harvest','brew','cook','prep','stock','crew','camp']){await p.evaluate(t=>{ui.crT=t;if(t==='gather'){var G=crG();G.d20="8";G.chk="20";CRX.go(false)}render()},t);await p.waitForTimeout(100);judge(await chk('#main'),t)}
  await p.evaluate(()=>CRX.a_hvov());await p.waitForTimeout(700);judge(await chk('#crhvov'),'harvest window')}
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
