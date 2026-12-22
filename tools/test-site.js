// Сайтын туршилт: node tools/test-site.js http://localhost:8765/
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const base=process.argv[2]||'http://localhost:8765/',out=process.argv[3]||'/tmp/site-test';fs.mkdirSync(out,{recursive:true});
const errs=[];let fails=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fails++};
(async()=>{
const GC=[];const stubGC=async c=>{await c.exposeFunction('__gcrec',x=>GC.push(x));await c.route('**/gc.zgo.at/count.js',r=>r.fulfill({contentType:'text/javascript',body:'window.goatcounter={count:function(o){window.__gcrec(JSON.stringify(Object.assign({},o,{href:location.href})))}}'}))};
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
 const ctx=await b.newContext({acceptDownloads:true,viewport:{width:1280,height:900}});
 const watch=p=>{p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push('pageerror: '+e.message));
  p.on('requestfailed',r=>errs.push('requestfailed: '+r.url()+' '+(r.failure()||{}).errorText))};
 await stubGC(ctx);const p=await ctx.newPage();watch(p);
 await p.goto(base,{waitUntil:'networkidle'});await p.waitForTimeout(800);{const hf=await p.$('#hfull');if(hf&&await hf.isVisible()){await hf.click();await p.waitForTimeout(400)}} /* 1797973808+: шинэ хэрэглэгчийн нүүр (#home) */
 const blank=await p.evaluate(()=>{const c=document.getElementById('cv'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=new Set();for(let i=0;i<d.length;i+=4*997)n.add(d[i]+','+d[i+1]+','+d[i+2]);return n.size});
 ok(blank>20,'урилга зурагдсан (өнгө: '+blank+')');
 // урилга үүсгэх: 3-р алхам — газар, гарчиг солих
 await p.click('#steps button[data-s="2"]');await p.fill('#place','Тест ресторан');
 await p.locator('#time').click();await p.keyboard.press('Control+A');await p.keyboard.type('2130');await p.locator('#place').click();await p.waitForTimeout(200);
 const t24=await p.evaluate(()=>({v:document.getElementById('time').value,s:JSON.parse(localStorage.getItem('ny-urilga-v1')||'{}').time}));
 ok(t24.v==='21:30'&&t24.s==='21:30','24 цагийн формат: '+JSON.stringify(t24));
 await p.click('#steps button[data-s="3"]');await p.fill('#title','Туршилтын үдэшлэг');await p.waitForTimeout(300);
 await p.screenshot({path:path.join(out,'editor.png')});
 // PNG
 let [d]=await Promise.all([p.waitForEvent('download',{timeout:15000}),p.click('#dl')]);
 const f1=path.join(out,d.suggestedFilename());await d.saveAs(f1);
 const sig=fs.readFileSync(f1).subarray(0,8).toString('hex');ok(sig==='89504e470d0a1a0a','PNG татагдлаа: '+d.suggestedFilename()+' '+fs.statSync(f1).size+'B');
 // QR PNG
 await p.click('#steps button[data-s="5"]');await p.waitForTimeout(300);
 [d]=await Promise.all([p.waitForEvent('download',{timeout:15000}),p.click('#qdl')]);
 await d.saveAs(path.join(out,d.suggestedFilename()));ok(/^qr-.*\.png$/.test(d.suggestedFilename()),'QR татагдлаа: '+d.suggestedFilename());
 // ZIP
 await p.click('#steps button[data-s="7"]');await p.waitForTimeout(300);
 [d]=await Promise.all([p.waitForEvent('download',{timeout:60000}),p.click('#dlall')]);
 const fz=path.join(out,d.suggestedFilename());await d.saveAs(fz);
 ok(fs.readFileSync(fz).subarray(0,4).toString('hex')==='504b0304','ZIP татагдлаа: '+d.suggestedFilename()+' '+fs.statSync(fz).size+'B');
 // GIF
 await p.click('#steps button[data-s="6"]');await p.click('#mms .opt');await p.waitForTimeout(500);
 [d]=await Promise.all([p.waitForEvent('download',{timeout:60000}),p.click('#mmsel [data-gif]')]);
 const fg=path.join(out,d.suggestedFilename());await d.saveAs(fg);
 ok(fs.readFileSync(fg).subarray(0,6).toString()==='GIF89a','GIF татагдлаа: '+d.suggestedFilename()+' '+fs.statSync(fg).size+'B');
 await p.click('#steps button[data-s="7"]');
 // Видео
 [d]=await Promise.all([p.waitForEvent('download',{timeout:30000}),p.click('#vid2')]);
 await d.saveAs(path.join(out,d.suggestedFilename()));ok(/\.(mp4|webm)$/.test(d.suggestedFilename()),'Видео татагдлаа: '+d.suggestedFilename());
 // Хөтөлбөр горим
 await p.click('header [data-pm="pg"]');await p.waitForTimeout(600);
 const pgs=await p.evaluate(()=>({vis:!document.getElementById('pg').hidden,tl:document.querySelectorAll('#pg-out li, #pg-out .pgtl li').length,tabs:document.querySelectorAll('#pgtabs [role=tab], #pgtabs button').length}));
 ok(pgs.vis&&pgs.tl>3&&pgs.tabs>=6,'Хөтөлбөр горим ажиллана (хуваарь '+pgs.tl+' мөр, '+pgs.tabs+' таб)');
 await p.click('#pg-screen');await p.waitForTimeout(800);ok(await p.evaluate(()=>!document.getElementById('pgs').hidden),'Үдэшлэгийн дэлгэц нээгдлээ');
 await p.screenshot({path:path.join(out,'pg-screen.png')});
 await p.click('#pgs-x');await p.click('header [data-pm="inv"]');await p.waitForTimeout(300);
 // 3D холбоос
 const link=await p.evaluate(()=>{let u='';const o=navigator.clipboard.writeText;navigator.clipboard.writeText=t=>{u=t;return Promise.resolve()};document.getElementById('lcopy').click();navigator.clipboard.writeText=o;return u});
 ok(link.startsWith(base+'#u'),'QR/холбоос сайт руу заана: '+link.slice(0,60)+'…');
 // зочин шинэ (хоосон localStorage) хөтчөөр нээх
 const ctx2=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await stubGC(ctx2);const g=await ctx2.newPage();watch(g);
 await g.goto(link,{waitUntil:'networkidle'});
 ok(await g.evaluate(()=>document.documentElement.classList.contains('viewing')),'#hash-тай хуудас 3D горимд нээгдлээ');
 await g.waitForFunction(()=>document.getElementById('vload').hidden,null,{timeout:20000}).catch(()=>{});
 await g.screenshot({path:path.join(out,'guest-intro.png')});
 await g.click('#vopen',{force:true});await g.waitForFunction(()=>!document.getElementById('vbar').hidden,null,{timeout:25000}).catch(()=>{});
 await g.waitForTimeout(800);await g.screenshot({path:path.join(out,'guest-open.png')});
 const st=await g.evaluate(()=>({three:!!document.querySelector('#v3')&&!document.getElementById('vflat').hidden===false,bar:!document.getElementById('vbar').hidden,txt:document.getElementById('vtxt').textContent.slice(0,80)}));
 ok(st.bar,'Урилга нээгдэж товчлуурууд гарлаа ('+st.txt+')');
 ok(/Туршилтын үдэшлэг/.test(await g.evaluate(()=>document.getElementById('vtxt').textContent)),'Зочинд засварласан гарчиг харагдана');
 // хуучин claude.ai хэлбэрийн hash ижил
 const old=link.replace(base,'https://claude.ai/artifact/PDzpuVkQG8bRqwKAryg2bk');ok(/#u\d{8,}$/.test(old),'hash формат хуучинтай ижил (#u + цифр)');
 // Тээвэр загвар (three.js бодит 3D): урилга + PNG
 await p.click('#steps button[data-s="1"]');await p.click('#sts .opt:nth-child(7)');await p.waitForTimeout(2500);
 await p.screenshot({path:path.join(out,'trans.png')});
 [d]=await Promise.all([p.waitForEvent('download',{timeout:30000}),p.click('#dl')]);await d.saveAs(path.join(out,'trans-'+d.suggestedFilename()));
 ok(/\.png$/.test(d.suggestedFilename()),'Тээвэр загвартай PNG татагдлаа');
 // Мэргэжил загвар (three.js): урилга + PNG
 await p.click('#steps button[data-s="1"]');await p.click('#sts .opt:nth-child(8)');await p.waitForTimeout(3000);
 await p.screenshot({path:path.join(out,'prof.png')});
 [d]=await Promise.all([p.waitForEvent('download',{timeout:30000}),p.click('#dl')]);await d.saveAs(path.join(out,'prof-'+d.suggestedFilename()));
 ok(/\.png$/.test(d.suggestedFilename()),'Мэргэжил загвартай PNG татагдлаа');
 // Хуучин (анхны хувилбараар үүсгэсэн) QR шинэ кодоор нээгдэх ёстой
 const OLD='#u000000000000513003302829981697096595288721653190940147787520186507572841472000767469396768194204222202001193708162097196049137271742752192080067769376194203673997998176476451020960000758609944754054070152082741000000003420978000000067240195062';
 await g.goto(base+OLD,{waitUntil:'networkidle'});await g.waitForTimeout(1500);
 ok(/Сараа, Бат нар/.test(await g.evaluate(()=>document.getElementById('vfrom').textContent)),'Анхны хувилбарын QR шинэ сайт дээр нээгдэнэ');
 // 404.html: буруу замаас #hash-ийг хадгалан нүүр рүү шилжүүлэх (GitHub Pages үүнийг 404 үед үзүүлнэ)
 const h='#'+link.split('#')[1];await g.goto(base+'404.html'+h);await g.waitForURL(u=>!/404\.html/.test(String(u)),{timeout:10000}).catch(()=>{});
 ok(g.url()===base+h.slice(0)||g.url()===new URL(base).origin+'/'+h,'404.html → нүүр хуудас + hash: '+g.url().slice(0,50)+'…');
 const paths=GC.map(x=>JSON.parse(x).path);console.log('     тоолуур:',[...new Set(paths)].join(', '));
 ok(['/','tatah-zurag','tatah-qr','tatah-zip','tatah-video','tatah-gif','hotolbor-neeh','hotolbor-delgets','/3d-urilga','3d-neesen'].every(x=>paths.includes(x)),'Тоолуур хуудас, татах, 3D нээлтийг тоолж байна');
 ok(GC.every(x=>{const o=JSON.parse(x);return !/#u|\d{12}/.test(o.path+o.title)}),'Тоолуур руу урилгын өгөгдөл (#u…) илгээгдэхгүй');
 await b.close();
 const e2=errs.filter(e=>!/baihgui-huudas|404 \(File not found\)|status of 404/.test(e));
 ok(e2.length===0,'console алдаагүй'+(e2.length?':\n  '+e2.join('\n  '):''));
 process.exit(fails?1:0);
})();
