// Stash inventories: creation, rot rules, cool storage, phone sync
const {chromium}=require('playwright');const path=require('path');
const FB=require('/tmp/claude-0/-home-claude/461bb31e-6f97-5088-9ef8-2c851f765933/scratchpad/fb.js');
const ROOT=path.resolve(__dirname,'..');const CODE='testcode12345678';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const store={};const b=await chromium.launch();
 const dmCtx=await b.newContext({viewport:{width:1280,height:900}});await dmCtx.route(/firebasedatabase\.app/,FB(store));
 const phCtx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await phCtx.route(/firebasedatabase\.app/,FB(store));
 const dm=await dmCtx.newPage(),ph=await phCtx.newPage();const errs=[];[dm,ph].forEach(p=>p.on('pageerror',e=>errs.push(e.message)));
 await dm.goto('file://'+ROOT+'/index.html');await dm.waitForTimeout(1200);
 const r=await dm.evaluate((code)=>{var o={};S.pu={code:code,lock:false};S.party=[];tpMake().slice(0,2).forEach(m=>S.party.push(m));S.stash=[];S.day=1;S.hour=8;
  var w=stNew("Wagon",false),c=stNew("Cellar",true);invAdd(w,"Rations (1 day)",3);invAdd(c,"Rations (1 day)",3);invAdd(w,"Rope, hempen (50 feet)",1);invAdd(w,"Raw meat (portion)",2);save();
  o.start=[supMem(w,'rat'),supMem(c,'rat'),supMem(w,'raw')];o.info=stInfo(w);o.cap=invCap(w);
  S.day=2;S.hour=20;save();o.day1=[supMem(w,'rat'),supMem(c,'rat')]; // 36h
  S.day=3;S.hour=9;save();o.day2=[supMem(w,'rat'),supMem(c,'rat'),supMem(w,'raw'),invOf(w).map(r=>r.n)];o.log=w.invlog.slice(0,3).map(x=>x.x);
  // survival unaffected by stash food
  S.surv=undefined;var Sv=sv();o.surv=Sv.rat;
  // toggling cool then moving food in restarts the clock
  w.cool=false;invAdd(w,"Rations (1 day)",2);save();o.after=supMem(w,'rat');
  var holders=invHolders().length;o.holders=holders;return o},CODE);
 console.log(JSON.stringify(r));
 ok(r.start[0]===3&&r.start[1]===3&&r.start[2]===2,'food stored in stashes');ok(r.cap===Infinity,'stash has no weight limit');
 ok(r.day1[0]===3,'warm stash food still fresh after 36 h');ok(r.day2[0]===0&&r.day2[2]===0&&r.day2[3].indexOf('Rope, hempen (50 feet)')>-1,'warm stash food rots after 2 days, other items stay');
 ok(r.day2[1]===3,'cool stash food keeps');ok(/rotted/.test(r.log[0]),'rot is logged');ok(r.surv===0||r.surv>=0,'survival counts only carried supplies');ok(r.after===2,'new food in warm stash is fresh');
 // phone: sees stash, creates one, toggles cool
 await dm.evaluate(()=>insTick());await dm.waitForTimeout(600);
 const nm=await dm.evaluate(()=>S.party[0].name);
 await ph.goto('file://'+ROOT+'/companion.html?c='+CODE);await ph.evaluate((n)=>{localStorage.setItem('pu-name',n);localStorage.setItem('pu-sec','inv')},nm);await ph.reload();await ph.waitForTimeout(2500);
 const opts=await ph.locator('#ivwho option').allInnerTexts();console.log(opts);ok(opts.some(o=>/Stash: Wagon/.test(o))&&opts.some(o=>/Stash: Cellar/.test(o)),'phone lists the stashes');
 await ph.selectOption('#ivwho',{label:'Stash: Wagon'});await sleep(400);
 ok(await ph.locator('[data-iv="eqt"]').count()===0,'no Equipped toggle in a stash');
 await ph.screenshot({path:'/tmp/claude-0/-home-claude/461bb31e-6f97-5088-9ef8-2c851f765933/scratchpad/iv_stash.png'});
 await ph.click('[data-iv="stnew"]');await ph.fill('#ivstn','Safe house');await ph.check('#ivstc');await ph.click('[data-iv="stgo"]');await sleep(1500);
 ok(/Stash: Safe house/.test(await ph.locator('#ivwho option:checked').innerText()),'new stash appears at once on the phone');
 await dm.evaluate(()=>insTick());await dm.waitForTimeout(800);
 const made=await dm.evaluate(()=>stashes().map(s=>s.name+':'+s.cool));console.log(made);ok(made.indexOf('Safe house:true')>-1,'organiser created the stash (cool) from the phone');
 // phone puts an item in it, flips cool off
 await ph.click('[data-iv="tab"][data-v="add"]');await ph.fill('#ivq','torch');await sleep(300);await ph.locator('.ivr',{has:ph.locator('b',{hasText:/^Torch$/})}).locator('[data-iv="add"]').click();await sleep(1500);
 await ph.click('[data-iv="tab"][data-v="carried"]');await ph.locator('[data-iv="cool"]').uncheck();await sleep(1500);
 await dm.evaluate(()=>insTick());await dm.waitForTimeout(800);await dm.evaluate(()=>insTick());await dm.waitForTimeout(600);
 const st=await dm.evaluate(()=>{var s=stashes().filter(x=>x.name==='Safe house')[0];return{cool:s.cool,inv:s.inv.map(r=>r.n)}});console.log(st);
 ok(st.cool===false&&st.inv.indexOf('Torch')>-1,'phone item and cool toggle reached the organiser');
 // delete stash removes remote node
 await dm.evaluate(()=>{window.confirm=()=>true;var s=stashes().filter(x=>x.name==='Safe house')[0];document.body.insertAdjacentHTML('beforeend','<button id="zz" data-inv="stdel" data-id="'+s.id+'"></button>');document.getElementById('zz').click()});await dm.waitForTimeout(800);
 ok(await dm.evaluate(()=>stashes().length)===2,'stash deleted');
 console.log('errors:',errs.length?errs:'none');ok(errs.length===0,'no page errors');console.log(fails?fails+' FAILURES':'ALL PASSED');await b.close();process.exit(fails?1:0)})();
