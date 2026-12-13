// Икон, og.png-г үүсгэнэ: node tools/make-assets.js http://localhost:8765/
// (сайтыг python3 -m http.server-ээр site/ хавтаснаас ажиллуулсан байх)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const base=process.argv[2]||'http://localhost:8765/',st=path.join(__dirname,'..','static');
(async()=>{
 const b=await chromium.launch(),p=await b.newPage();
 const svg=fs.readFileSync(path.join(st,'favicon.svg'),'utf8');
 for(const [name,sz,pad] of [['icon-192.png',192,0],['icon-512.png',512,0],['apple-touch-icon.png',180,0],['icon-maskable-512.png',512,.12]]){
  await p.setViewportSize({width:sz,height:sz});
  const inner=pad?svg.replace('rx="14"','rx="0"'):svg;
  await p.setContent(`<style>html,body{margin:0;background:${pad?'#b0102c':'transparent'}}svg{display:block;width:${sz*(1-2*pad)}px;height:${sz*(1-2*pad)}px;margin:${sz*pad}px}</style>${inner}`);
  await p.screenshot({path:path.join(st,name),omitBackground:!pad});
 }
 await p.setViewportSize({width:1280,height:900});
 await p.goto(base,{waitUntil:'networkidle'});await p.waitForTimeout(1500);
 const card=await p.evaluate(()=>document.getElementById('cv').toDataURL('image/png'));
 await p.setViewportSize({width:1200,height:630});
 await p.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@800&family=Montserrat:wght@600&display=swap">
 <style>body{margin:0;width:1200px;height:630px;overflow:hidden;background:radial-gradient(120% 90% at 30% 40%,#c8183a,#7a0518);display:flex;align-items:center;gap:56px;padding:0 70px;box-sizing:border-box;color:#fff6f3;font-family:Montserrat}
 img{height:560px;border-radius:22px;box-shadow:0 30px 60px -20px rgba(0,0,0,.6);transform:rotate(-3deg)}
 h1{font:800 64px/1.05 Unbounded;margin:0 0 20px}p{font-size:28px;margin:0;opacity:.92;line-height:1.35}</style>
 <div><h1>Шинэ жилийн урилга</h1><p>Урилгаа хийгээд зураг, видео, дуутай 3D QR болгоорой</p></div><img src="${card}">`,{waitUntil:'networkidle'});
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
 await p.screenshot({path:path.join(st,'og.png')});
 await b.close();console.log('assets ok');
})();
