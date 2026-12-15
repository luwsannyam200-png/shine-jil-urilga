// AR хуудасны туршилт: node tools/test-ar.js http://localhost:8765/
const {chromium}=require('playwright');const path=require('path');
const base=process.argv[2]||'http://localhost:8765/',out=process.argv[3]||'/tmp/ar-test';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.route('**/gc.zgo.at/count.js',r=>r.fulfill({contentType:'text/javascript',body:'window.goatcounter={count:function(){}}'}));const p=await ctx.newPage();const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('requestfailed',r=>errs.push('fail '+r.url()));
 await p.goto(base+'ar.html',{waitUntil:'networkidle'});await p.screenshot({path:path.join(out,'ar-home.png')});
 const OLDH='#u000000000000513003302829981697096595288721653190940147787520186507572841472000767469396768194204222202001193708162097196049137271742752192080067769376194203673997998176476451020960000758609944754054070152082741000000003420978000000067240195062';await p.goto('about:blank');await p.goto(base+'ar.html'+OLDH,{waitUntil:'networkidle'});await p.waitForTimeout(600);
 const hi=await p.evaluate(()=>({to:(document.getElementById('to')||{}).textContent,link:(document.getElementById('go-inv')||{}).href}));
 const hiOk=/Хүндэт зочин/.test(hi.to||'')&&/#u\d+/.test(hi.link||'');console.log((hiOk?'OK   ':'FAIL ')+'AR хуудас урилгын #u…-г уншина: '+hi.to);
 await p.goto(base+'ar.html?sim',{waitUntil:'networkidle'});await p.waitForTimeout(9000);
 const st=await p.evaluate(()=>window.__ar);await p.screenshot({path:path.join(out,'ar-sim.png')});
 console.log((st&&st.found>0?'OK   ':'FAIL ')+'AR симуляцид маркер илэрлээ: '+JSON.stringify(st&&{found:st.found,vis:st.vis,ms:st.ms,fps:st.fps}));
 {const ix=await b.newPage({viewport:{width:1280,height:900}});await ix.route('**/gc.zgo.at/count.js',r=>r.fulfill({contentType:'text/javascript',body:''}));await ix.goto(base,{waitUntil:'networkidle'});
  await ix.evaluate(()=>{document.querySelector('#tts [data-v="spiral"]').click();document.querySelector('#tcs [data-v="pinkgold"]').click()});await ix.waitForTimeout(300);
  const hh=await ix.evaluate(()=>'#u'+toDigits(pack('')));await ix.close();await p.goto('about:blank');await p.goto(base+'ar.html'+hh,{waitUntil:'networkidle'});
  const tr=await p.evaluate(()=>window.__arTree&&window.__arTree());const tok=tr&&tr.tt==='spiral'&&tr.tc==='pinkgold';if(!tok)errs.push('tree '+JSON.stringify(tr));
  console.log((tok?'OK   ':'FAIL ')+'AR урилгын гацуурын төрөл/өнгийг уншина: '+JSON.stringify(tr))}
 console.log((errs.length?'FAIL ':'OK   ')+'AR console алдаагүй'+(errs.length?': '+errs.join(' | '):''));
 await b.close();process.exit(errs.length||!(st&&st.found>0)||!hiOk?1:0)})();
