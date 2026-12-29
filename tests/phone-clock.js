// v1.834: the phone app shows the Barovian clock and counts down food that spoils
const {chromium}=require('playwright');const path=require('path');const FB=require(path.join(__dirname,'fb-mock.js'));
const ROOT=path.resolve(__dirname,'..');const CODE='clockcode1234567';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const store={};const b=await chromium.launch();
 const dmCtx=await b.newContext({viewport:{width:1280,height:900}});await dmCtx.route(/firebasedatabase\.app/,FB(store));
 const phCtx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});await phCtx.route(/firebasedatabase\.app/,FB(store));
 const dm=await dmCtx.newPage(),ph=await phCtx.newPage();const errs=[];[dm,ph].forEach(p=>p.on('pageerror',e=>errs.push(e.message)));
 await dm.goto('file://'+ROOT+'/index.html');await dm.waitForTimeout(1200);
 const nm=await dm.evaluate((code)=>{ctHoldSet(true);S.pu={code:code,lock:false};S.day=3;S.hour=14.5;S.craft.alch=S.craft.cook=true;S.party=tpMake().slice(0,2);var a=S.party[0];a.inv=[];S.party[1].inv=[];S.stash=[];
  invAdd(a,"Wolf meat",2);invAdd(a,"Hunter's Jerky",3,"",{x:absH()+20});invAdd(a,"Trail rations",1,"",{x:absH()+5});a.inv.push({id:"rawrow",n:"Raw meat (portion)",q:2,note:""});a.inv.push({id:"ropeid",n:"Rope, hempen (50 feet)",q:1,note:""});
  sv();var w=stNew("Wagon",false,"wag1"),c=stNew("Cellar",true,"cel1");w.inv.push({id:"wrat",n:"Rations (1 day)",q:2,note:"",u:4});c.inv.push({id:"crat",n:"Rations (1 day)",q:2,note:"",u:4});save();return a.name},CODE);
 const sync=async()=>{await dm.evaluate(async()=>{while(INS.busy||PHC.busy)await new Promise(r=>setTimeout(r,50));await phClkTick();await insTick()});await ph.waitForTimeout(5000)};
 await dm.evaluate(async()=>{await phClkTick();await insTick()});
 const P=()=>store.parties[CODE];
 ok(P().clk&&P().clk.m===2*1440+870&&P().clk.p===1,'clock sent '+JSON.stringify(P().clk));
 await ph.goto('file://'+ROOT+'/companion.html?c='+CODE);await ph.waitForTimeout(500);ok(await ph.locator('#clk').isHidden(),'no clock before choosing a character');
 await ph.evaluate((n)=>{localStorage.setItem('pu-name',n);localStorage.setItem('pu-sec','inv')},nm);await ph.reload();await ph.waitForTimeout(2500);
 const clk=()=>ph.locator('#clk').innerText();const row=n=>ph.locator('.ivr',{hasText:n}).first();
 let c=await clk();ok(/Day 3\s+14:30/.test(c)&&/Paused/.test(c)&&/Nightfall \(19:00\) in 4 h 30 min/.test(c),'phone clock: '+c.replace(/\n/g,' | '));
 const T=async n=>{const l=row(n).locator('.ivtm');return await l.count()?(await l.innerText())+'/'+(await l.getAttribute('class')):''};
 ok(/2 days left|3 days left|1 day/.test(await T('Wolf meat')),'wolf meat '+await T('Wolf meat'));
 ok(/20 h left.*low/.test(await T("Hunter's Jerky")),'jerky amber '+await T("Hunter's Jerky"));ok(/5 h left.*bad/.test(await T('Trail rations')),'red under 6 h '+await T('Trail rations'));
 ok(/2 days left/.test(await T('Raw meat')),'raw meat '+await T('Raw meat'));ok(await T('Rope')==='','rope has no timer');
 if(process.env.SHOT)await ph.screenshot({path:process.env.SHOT});
 for(const s of ['purse','spells']){await ph.locator('[data-sec="'+s+'"]').click();ok(await ph.locator('#clk').isVisible(),'clock on '+s)}await ph.locator('[data-sec="inv"]').click();
 // the clock moves on the DM side by itself; the phone follows without a redraw
 await ph.locator('.ivr',{hasText:'Wolf meat'}).locator('.ivnote').focus();
 await dm.evaluate(()=>{ctHoldSet(false);clkAdv(5.5);save()});await dm.waitForTimeout(3000);await ph.waitForTimeout(5000);
 c=await clk();ok(/Day 3\s+20:0/.test(c)&&!/Paused/.test(c)&&/Daybreak \(06:00\) in 9 h|in 10 h/.test(c),'after 5.5 h: '+c.replace(/\n/g,' | '));
 ok(/14 h/.test(await T("Hunter's Jerky")),'countdown moved while typing a note: '+await T("Hunter's Jerky"));
 await dm.evaluate(()=>ctHoldSet(true));await ph.evaluate(()=>document.activeElement.blur());
 // moving on the phone keeps the age
 const before=await dm.evaluate(()=>{var r=S.party[0].inv.filter(x=>x.n==="Hunter's Jerky")[0],w=S.party[0].inv.filter(x=>x.n==="Wolf meat")[0];return{x:r.x,t:w.t,name:S.party[1].name}});
 for(const n of ["Hunter's Jerky",'Wolf meat']){await row(n).locator('[data-iv="mv"]').click();await ph.locator('#ivmvto').selectOption({label:before.name});if(n==='Wolf meat')await ph.locator('#ivmvq').fill('1');await ph.locator('[data-iv="mvgo"]').click();await ph.waitForTimeout(1500)}
 await sync();
 const after=await dm.evaluate(()=>{var f=n=>S.party[1].inv.filter(x=>x.n===n)[0]||{};return{x:f("Hunter's Jerky").x,q:f("Hunter's Jerky").q,t:f("Wolf meat").t,left:S.party[0].inv.filter(x=>x.n==="Wolf meat")[0].q,gone:!S.party[0].inv.some(x=>x.n==="Hunter's Jerky")}});
 ok(after.x===before.x&&after.t===before.t&&after.q===3&&after.left===1&&after.gone,'moved food keeps its age '+JSON.stringify([before,after]));
 await ph.locator('#ivwho').selectOption({label:before.name});ok(/14 h/.test(await T("Hunter's Jerky")),'timer carries over: '+await T("Hunter's Jerky"));
 await ph.locator('#ivwho').selectOption('wag1');ok(/1 day 18 h|1 day 17|42 h/.test(await T('Rations')),'warm stash rations '+await T('Rations'));
 await ph.locator('#ivwho').selectOption('cel1');ok(await T('Rations')==='','cool stash has no timer');
 // switching the wagon to cool storage takes its timer away
 await dm.evaluate(()=>{invFind('wag1').cool=true;save()});await sync();const wk=Object.values(P().inv).find(n=>n.x&&n.x.n==='Wagon');ok(!wk.x.xp,'cooled wagon sends no timer');
 // testing mode sends nothing
 const m0=JSON.stringify(P().clk);await dm.evaluate(()=>{tmEnter();clkAdv(24)});await dm.waitForTimeout(4500);ok(JSON.stringify(P().clk)===m0,'testing mode does not move the players clock');await dm.evaluate(()=>tmLeave());
 // offline reload keeps the last clock
 await phCtx.unroute(/firebasedatabase\.app/);await phCtx.route(/firebasedatabase\.app/,r=>r.abort());await ph.reload();await ph.waitForTimeout(1200);ok(/Day 3/.test(await clk()),'offline: last known clock');
 ok(await ph.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no sideways scroll');
 ok(errs.length===0,'no page errors '+errs.join('|'));console.log(fails?'FAILED '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})();
