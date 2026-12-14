// AR хуудасны туршилт: node tools/test-ar.js http://localhost:8765/
const {chromium}=require('playwright');const path=require('path');
const base=process.argv[2]||'http://localhost:8765/',out=process.argv[3]||'/tmp/ar-test';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('requestfailed',r=>errs.push('fail '+r.url()));
 await p.goto(base+'ar.html',{waitUntil:'networkidle'});await p.screenshot({path:path.join(out,'ar-home.png')});
 await p.goto(base+'ar.html?sim',{waitUntil:'networkidle'});await p.waitForTimeout(9000);
 const st=await p.evaluate(()=>window.__ar);await p.screenshot({path:path.join(out,'ar-sim.png')});
 console.log((st&&st.found>0?'OK   ':'FAIL ')+'AR симуляцид маркер илэрлээ: '+JSON.stringify(st&&{found:st.found,vis:st.vis,ms:st.ms,fps:st.fps}));
 console.log((errs.length?'FAIL ':'OK   ')+'AR console алдаагүй'+(errs.length?': '+errs.join(' | '):''));
 await b.close();process.exit(errs.length||!(st&&st.found>0)?1:0)})();
