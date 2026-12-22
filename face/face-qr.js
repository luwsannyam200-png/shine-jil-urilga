// Зургийн царайгаар QR-тэй урилгын зохиомж, v2 (+ урилга: гарчгийн доод хязгаар). Бүгд хөтөч дотор; зураг гадагш явахгүй.
// Хамаарал: face-api 1.7.15, face-weights.js, qrcode-generator 1.4.4, (tree зохиомжид) trees.js
// await FACEQR.detect(img) → [face]; await FACEQR.at(img,x,y,size) → гараар нэмсэн face
// FACEQR.cut(img,face) → {cv,hair,long}; FACEQR.scene(name,c,W,H,u,{heads,qr,title,sub,img,faces})
var FACEQR=(function(){
  var T=Math.PI*2,ready=null;
  function buf(b){var s=atob(b),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer}
  function load(){return ready||(ready=(async function(){var tf=faceapi.tf;try{if(!await tf.setBackend('webgl'))await tf.setBackend('cpu')}catch(e){await tf.setBackend('cpu')}await tf.ready();
    faceapi.nets.tinyFaceDetector.loadFromWeightMap(tf.io.decodeWeights(buf(FACE_W.det.b),FACE_W.det.m));
    faceapi.nets.faceLandmark68TinyNet.loadFromWeightMap(tf.io.decodeWeights(buf(FACE_W.lm.b),FACE_W.lm.m))})())}
  function mean(p){var x=0,y=0;p.forEach(function(q){x+=q.x;y+=q.y});return{x:x/p.length,y:y/p.length}}
  function mk(box,pos){var p=pos.map(function(q){return{x:q.x,y:q.y}}),L=mean(p.slice(36,42)),R=mean(p.slice(42,48));
    return{x:box.x,y:box.y,w:box.width,h:box.height,p:p,eye:{x:(L.x+R.x)/2,y:(L.y+R.y)/2},roll:Math.atan2(R.y-L.y,R.x-L.x)}}
  async function detect(img){await load();var r=await faceapi.detectAllFaces(img,new faceapi.TinyFaceDetectorOptions({inputSize:608,scoreThreshold:0.35})).withFaceLandmarks(true);
    return r.map(function(d){return mk(d.detection.box,d.landmarks.positions)}).sort(function(a,b){return a.x-b.x})}
  async function at(img,x,y,s){await load();var c=document.createElement('canvas');c.width=c.height=160;c.getContext('2d').drawImage(img,x-s/2,y-s/2,s,s,0,0,160,160);
    var l=await faceapi.nets.faceLandmark68TinyNet.detectLandmarks(c),k=s/160;return mk({x:x-s/2,y:y-s/2,width:s,height:s},l.positions.map(function(q){return{x:x-s/2+q.x*k,y:y-s/2+q.y*k}}))}
  // Эрүүний шугам + духны нумаар тайрна: зургийн дэвсгэр орохгүй. Нүдний төв (160,140), нүд–эрүү = 120 px.
  function cut(img,f){
    var S=320,cv=document.createElement('canvas');cv.width=cv.height=S;var c=cv.getContext('2d',{willReadFrequently:true}),co=Math.cos(-f.roll),si=Math.sin(-f.roll);
    var q=f.p.map(function(a){var x=a.x-f.eye.x,y=a.y-f.eye.y;return[x*co-y*si,x*si+y*co]}),k=120/Math.max(1,q[8][1]);
    var hw=(q[16][0]-q[0][0])/2;k=Math.min(k,112/Math.max(1,hw));
    c.save();c.translate(160,140);c.rotate(-f.roll);c.scale(k,k);c.drawImage(img,-f.eye.x,-f.eye.y);c.restore();
    function med(x,y,w,h){x=Math.max(0,x|0);y=Math.max(0,y|0);var d=c.getImageData(x,y,w,h).data,o=[[],[],[]];for(var i=0;i<d.length;i+=16)if(d[i+3]>200)for(var j=0;j<3;j++)o[j].push(d[i+j]);return o.map(function(a){a.sort(function(m,n){return m-n});return a.length?a[a.length>>1]:40})}
    var skin=med(140,150,40,30),hair=med(140,22,40,16),lum=function(a){return a[0]*.3+a[1]*.59+a[2]*.11};
    if(lum(hair)>lum(skin)*.85)hair=[52,36,28];if(hair[0]-hair[2]<45&&lum(hair)>60)hair=hair.map(function(v){return Math.round(v*50/lum(hair))}); // саарал дэвсгэрийг үс гэж андуурахгүй
    var d1=med(160-hw*k*1.22-14,215,24,30),d2=med(160+hw*k*1.22-10,215,24,30),df=function(a){return Math.abs(a[0]-hair[0])+Math.abs(a[1]-hair[1])+Math.abs(a[2]-hair[2])};
    var m=document.createElement('canvas');m.width=m.height=S;var g=m.getContext('2d');g.filter='blur(2px)';g.beginPath();
    q.slice(0,17).forEach(function(a,i){g[i?'lineTo':'moveTo'](160+a[0]*k*1.02,140+a[1]*k*1.02)});
    var R=[160+q[16][0]*k,140+q[16][1]*k],L=[160+q[0][0]*k,140+q[0][1]*k];g.bezierCurveTo(R[0]+4,22,L[0]-4,22,L[0],L[1]);g.closePath();g.fill();
    c.globalCompositeOperation='destination-in';c.drawImage(m,0,0);c.globalCompositeOperation='source-over';
    // харанхуй/цайвар зургийг нэг түвшинд ойртуулна
    var o=document.createElement('canvas');o.width=o.height=S;var x=o.getContext('2d');x.filter='brightness('+Math.max(.85,Math.min(1.6,165/Math.max(1,lum(skin)))).toFixed(2)+') saturate(1.05)';x.drawImage(cv,0,0);
    return{cv:o,hw:hw*k,hair:'rgb('+hair+')',long:df(d1)<90||df(d2)<90}}

  function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
  function glow(c,x,y,r,col,a){var g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+col+','+a+')');g.addColorStop(1,'rgba('+col+',0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
  // QR: урт цифрэн хэсгийг Numeric горимоор кодолно; нягтрахад алдаа засалтын түвшнийг бууруулна
  var QC={};function qr(t){if(QC[t])return QC[t];var m=/^(.*?#u)(\d+)$/.exec(t),out;['Q','M','L'].some(function(l){try{var q=qrcode(0,l);if(m){q.addData(m[1],'Byte');q.addData(m[2],'Numeric')}else q.addData(unescape(encodeURIComponent(t)),'Byte');q.make();out={n:q.getModuleCount(),q:q,l:l};return out.n<=53}catch(e){}});if(!out)throw new Error('QR-д багтахгүй байна');return QC[t]=out}
  function panel(c,x,y,s,t,ap,from){var Q=qr(t),n=Q.n,a=Math.max(2,Math.floor(s/(n+8))),off=(s-a*n)/2;x=Math.round(x);y=Math.round(y);off=Math.round(off);
    c.save();c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=s*.06;c.fillStyle='#fff';rr(c,x,y,s,s,s*.04);c.fill();c.restore();
    for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(Q.q.isDark(r,k)){var X=x+off+k*a,Y=y+off+r*a;
      if(ap>=1){c.fillStyle='#111';c.fillRect(X,Y,a,a);continue}
      var t2=Math.max(0,Math.min(1,(ap-((r*31+k*17)%97)/97*.5)/.5));if(!t2)continue;var e=t2*t2*(3-2*t2);c.fillStyle=e<1?'#ffcf5a':'#111';c.fillRect(from[0]+(X-from[0])*e,from[1]+(Y-from[1])*e,a,a)}}
  // толгойн өмсгөл: (x,y)=нүдний төв, r=нүд–эрүүний зай
  function wear(c,kind,x,y,r,sw,hw){var w=(hw||r*.8)*1.12;c.save();c.translate(x,y-r*.52);
    if(kind==='antler'){c.strokeStyle='#7a4a24';c.lineWidth=r*.1;c.lineCap='round';[-1,1].forEach(function(d){c.beginPath();c.moveTo(d*w*.45,-r*.25);c.quadraticCurveTo(d*w*.6,-r*.8,d*w*1.05,-r*1.05);c.moveTo(d*w*.6,-r*.65);c.lineTo(d*w*.3,-r*1);c.moveTo(d*w*.8,-r*.88);c.lineTo(d*w*1.15,-r*.7);c.stroke()});c.fillStyle='#8b5a2b';c.beginPath();c.moveTo(-w,r*.08);c.bezierCurveTo(-w,-r*.75,w,-r*.75,w,r*.08);c.quadraticCurveTo(0,-r*.12,-w,r*.08);c.fill()}
    else if(kind==='beanie'){c.fillStyle='#1b6ca8';c.beginPath();c.moveTo(-w,0);c.bezierCurveTo(-w,-r*1.05,w,-r*1.05,w,0);c.fill();c.fillStyle='#f4f1e8';rr(c,-w*1.05,-r*.2,w*2.1,r*.3,r*.12);c.fill();c.beginPath();c.arc(sw*r*.3,-r*.86,r*.17,0,T);c.fill()}
    else{c.fillStyle='#d62839';c.beginPath();c.moveTo(-w,-r*.05);c.bezierCurveTo(-w*.8,-r*.9,-w*.1,-r*1.3,w*(1.05+sw),-r*.95);c.quadraticCurveTo(w*.75,-r*.7,w,-r*.05);c.closePath();c.fill();c.fillStyle='#fff';rr(c,-w*1.08,-r*.2,w*2.16,r*.32,r*.16);c.fill();c.beginPath();c.arc(w*(1.05+sw),-r*.9,r*.17,0,T);c.fill()}
    c.restore()}
  var WEAR=['santa','antler','santa','beanie'],COL=['#1b4f8a','#c1121f','#2a7f62','#e0a100','#7b3fa0','#d6517d','#0f7c8f','#b5541c'];
  // толгой: (x,y)=эрүүний доод цэг, r=нүд–эрүү
  function head(c,h,x,y,r,kind,sw,tilt){c.save();c.translate(x,y);c.rotate(tilt||0);var k=r/120,w=(h?h.hw:95)*k;
    c.fillStyle=h?h.hair:'#34241c';c.beginPath();if(h&&h.long){c.moveTo(-w*1.12,-r*1.2);c.bezierCurveTo(-w*1.2,-r*2.2,w*1.2,-r*2.2,w*1.12,-r*1.2);c.quadraticCurveTo(w*1.35,-r*.2,w*1.15,r*.35);c.lineTo(-w*1.15,r*.35);c.quadraticCurveTo(-w*1.35,-r*.2,-w*1.12,-r*1.2)}else c.ellipse(0,-r*1.15,w*1.08,r*.85,0,0,T);c.fill();
    if(h)c.drawImage(h.cv,-160*k,-260*k,320*k,320*k);else{c.fillStyle='#f0c6a0';c.beginPath();c.ellipse(0,-r*.85,w,r*.95,0,0,T);c.fill()}
    wear(c,kind,0,-r,r,sw,w);c.restore()}
  function limb(c,a,b,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}
  function hand(c,p,s){c.fillStyle='#fff';c.beginPath();c.arc(p[0],p[1],s*.05,0,T);c.fill()}
  // хүн: y=хөлийн түвшин, s=өндөр; hl/hr=гарын очих цэг (их биеэс хамаарсан, s-ээр)
  function person(c,x,y,s,o){y-=o.bob||0;var col=o.col,sh=y-s*.62;
    limb(c,[x-s*.08,y-s*.3],[x-s*.08,y-s*.03],s*.1,'#23273a');limb(c,[x+s*.08,y-s*.3],[x+s*.08,y-s*.03],s*.1,'#23273a');
    limb(c,[x,sh],[x,sh-s*.07],s*.1,'#e2b48f');
    c.fillStyle=col;c.beginPath();c.moveTo(x-s*.1,sh-s*.05);c.quadraticCurveTo(x-s*.22,sh-s*.03,x-s*.2,sh+s*.12);c.lineTo(x-s*.18,y-s*.24);c.lineTo(x+s*.18,y-s*.24);c.lineTo(x+s*.2,sh+s*.12);c.quadraticCurveTo(x+s*.22,sh-s*.03,x+s*.1,sh-s*.05);c.closePath();c.fill();
    c.fillStyle='rgba(255,255,255,.85)';for(var i=-2;i<3;i++){c.save();c.translate(x+i*s*.066,sh+s*.17);c.rotate(Math.PI/4);c.fillRect(-s*.017,-s*.017,s*.034,s*.034);c.restore()}
    var A=[x-s*.17,sh+s*.02],B=[x+s*.17,sh+s*.02],hl=[x+o.hl[0]*s,sh+o.hl[1]*s],hr=[x+o.hr[0]*s,sh+o.hr[1]*s];limb(c,A,hl,s*.085,col);limb(c,B,hr,s*.085,col);hand(c,hl,s);hand(c,hr,s);
    head(c,o.h,x,sh-s*.055,s*.125,o.wear,o.sw||0,o.tilt||0);return{hl:hl,hr:hr}}
  function snow(c,W,H,u,n){c.fillStyle='rgba(255,255,255,.8)';for(var i=0;i<n;i++){c.beginPath();c.arc((i*97.3%100)/100*W+Math.sin(T*u+i)*W*.01,((i*61.7%100)/100+u*(1+i%2))%1*H,W*.0024*(1+i%3),0,T);c.fill()}}
  // my: доод хязгаар (QR, зургийн хүрээ, гацуурт хүрэхгүй): хэтэрвэл үсгийг жижигрүүлж мөрийг цөөлнө
  function title(c,W,y,t,s,my){c.save();c.textAlign='center';c.fillStyle='#fff';c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=W*.02;var z=W*.064,L;
    for(;;z*=.94){c.font='800 '+z+'px Montserrat,system-ui,sans-serif';L=[''];t.split(' ').forEach(function(w){var l=L[L.length-1];if(l&&c.measureText(l+' '+w).width>W*.88)L.push(w);else L[L.length-1]=l?l+' '+w:w});var bot=y+(L.length-1)*z*1.18+(s?W*.066:z*.3);if((L.length<3&&(!my||bot<=my))||z<W*.03)break}
    L.forEach(function(l,i){c.fillText(l,W/2,y+i*z*1.18)});if(s){c.font='600 '+W*.034+'px Montserrat,system-ui,sans-serif';c.fillText(s,W/2,y+(L.length-1)*z*1.18+W*.058,W*.9)}c.restore()}
  // эгнээ: ≤5 хүн нэг эгнээ, түүнээс олон бол арын эгнээ (дээш, завсраар)
  function crowd(c,W,gy,smax,hs,fn){var n=hs.length,R=n<=5?[0,n]:[Math.floor(n/2),Math.ceil(n/2)],s=Math.min(smax,W*.94/Math.max(2.1,R[1])/.42),i=0,out=[];
    [0,1].forEach(function(r){var m=R[r];for(var k=0;k<m;k++,i++){var st=Math.min(s*.5,W*.92/Math.max(1,R[1])),x=W/2+(k-(m-1)/2)*st,o=fn(i,k,m,r,x,s);o.h=hs[i];o.col=COL[i%8];o.wear=WEAR[i%4];out.push([x,person(c,x,gy-(r?0:s*.33),s,o),s])}});return out}

  var S={};
  S.wait=function(c,W,H,u,o){var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#4a1224');g.addColorStop(1,'#8c2b33');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.save();rr(c,W*.07,H*.24,W*.86,H*.36,W*.02);c.fillStyle='#16213f';c.fill();c.clip();snow(c,W,H*.62,u,60);c.restore();c.strokeStyle='#5f2f1d';c.lineWidth=W*.014;c.strokeRect(W*.07,H*.24,W*.86,H*.36);limb(c,[W/2,H*.24],[W/2,H*.6],W*.01,'#5f2f1d');
    c.fillStyle='#54291b';c.fillRect(0,H*.86,W,H*.14);
    for(var i=0;i<20;i++){var x=W*(.03+.94*i/19),y=H*.215+Math.sin(Math.PI*3*i/19)*H*.012;c.fillStyle=['#ffd166','#ef476f','#06d6a0','#4cc9f0'][i%4];c.beginPath();c.arc(x,y,W*.008,0,T);c.fill();glow(c,x,y,W*.035,'255,210,110',.3+.25*Math.sin(T*2*u+i))}
    title(c,W,H*.075,o.title||'Хамт олон тань таныг хүлээж байна!',o.sub,H*.195);
    var q=Math.round(Math.min(W*.4,H*.3)),py=H*.965-q,gy=H*.97;
    // самбарын дээд ирмэг хамгийн доод эрүүнээс доогуур байна
    var P=crowd(c,W,gy,H*.5,o.heads,function(i,k,m,r){var w=Math.sin(T*2*u+i);return{bob:Math.abs(w)*H*.006,sw:.1*w,tilt:.04*Math.sin(T*u+i),hl:k===0&&m>2?[-.27,-.2+.05*w]:[-.2,.25],hr:k===m-1&&m>2?[.27,-.2+.05*w]:[.2,.25]}});
    var s=P[0][2],top=Math.max(py,gy-s*.6);q=Math.min(q,Math.floor(H*.985-top));var X=W/2-q/2;panel(c,X,top,q,o.qr,1);var Q=qr(o.qr),off=(q-Math.max(2,Math.floor(q/(Q.n+8)))*Q.n)/2,hr=s*.05,d=Math.max(0,hr-off*.5);[[X-d,top+q*.2],[X+q+d,top+q*.2]].forEach(function(p){hand(c,p,s)})}; // гар QR-ийн цагаан захаас хэтрэхгүй
  function burst(c,x,y,R,t,col){if(t<=0||t>=1)return;var e=1-Math.pow(1-t,3),a=t<.6?1:(1-t)/.4;c.save();c.globalCompositeOperation='lighter';for(var j=0;j<3;j++)for(var i=0;i<26;i++){var an=T*(i+j*.33)/26,d=R*e*(1-j*.27),X=x+Math.cos(an)*d,Y=y+Math.sin(an)*d+R*.25*t*t;c.strokeStyle='rgba('+col+','+a*.8+')';c.lineWidth=R*.018;c.beginPath();c.moveTo(X,Y);c.lineTo(x+(X-x)*.86,y+(Y-y)*.86);c.stroke();glow(c,X,Y,R*.05,col,a*.7)}c.restore()}
  S.fireworks=function(c,W,H,u,o){var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#060b28');g.addColorStop(1,'#2a3a78');c.fillStyle=g;c.fillRect(0,0,W,H);
    [[.17,.27,0,'255,100,130'],[.84,.25,.33,'100,205,255'],[.5,.2,.66,'255,212,100'],[.14,.5,.5,'130,255,180'],[.87,.5,.16,'205,150,255']].forEach(function(b){burst(c,W*b[0],H*b[1],W*.19,((u-b[2]+1)%1)/.6,b[3])});
    for(var i=0;i<11;i++){var h=H*(.08+(i*37%5)*.022),x=W*i/11;c.fillStyle='#0c1434';c.fillRect(x,H*.8-h,W/11+1,H);for(var k=0;k<8;k++)if((i*7+k*5)%3){c.fillStyle='rgba(255,214,120,.55)';c.fillRect(x+W*.016+(k%2)*W*.036,H*.81-h+(k>>1)*H*.022,W*.018,H*.009)}}
    c.fillStyle='#e8eef8';c.beginPath();c.ellipse(W/2,H*1.01,W*.8,H*.1,0,0,T);c.fill();title(c,W,H*.075,o.title||'Шинэ оныг хамтдаа угтъя!',o.sub,H*.17-W*.015);
    var q=Math.round(Math.min(W*.4,H*.3));glow(c,W/2,H*.17+q/2,q,'255,214,130',.3);panel(c,W/2-q/2,H*.17,q,o.qr,u<.2?u/.2:u>.94?(1-u)/.06:1,[W/2,H*.6]);
    crowd(c,W,H*.985,H*.34,o.heads,function(i){var w=Math.abs(Math.sin(T*2*u+i));return{bob:w*H*.01,sw:.1*w,hl:[-.27,-.24-.04*w],hr:[.27,-.24-.04*w]}}).forEach(function(p,i){var a=p[1].hr,s=p[2],e=[a[0]+s*.03,a[1]-s*.12];limb(c,a,e,s*.012,'#bbb');for(var k=0;k<9;k++){var an=T*(k/9+u),l=s*(.04+.03*Math.abs(Math.sin(T*3*u+k+i)));limb(c,e,[e[0]+Math.cos(an)*l,e[1]+Math.sin(an)*l],s*.006,'#ffe08a')}glow(c,e[0],e[1],s*.1,'255,214,110',.6)})};
  S.bus=function(c,W,H,u,o){var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#123a5c');g.addColorStop(1,'#6fa3c8');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='#d9e8f4';for(var i=0;i<6;i++){var X=((i/3-u+2)%2-.5)*W;c.beginPath();c.moveTo(X-W*.3,H*.82);c.lineTo(X,H*(.42+.05*(i%3===1)));c.lineTo(X+W*.3,H*.82);c.fill()}
    c.fillStyle='#f3f7fb';c.fillRect(0,H*.8,W,H*.2);c.fillStyle='#59636e';c.fillRect(0,H*.88,W,H*.07);c.fillStyle='#fff';for(i=0;i<9;i++)c.fillRect(((i/8-u*2+3)%1.125-.0625)*W,H*.912,W*.06,H*.006);
    title(c,W,H*.075,o.title||'Шинэ он руу хамтдаа!',o.sub);
    var hs=o.heads,n=hs.length,R=n>5?2:1,m=Math.ceil(n/R),x=W*.05,w=W*.9,by=Math.sin(T*4*u)*H*.002,wh=H*.17,q=Math.round(Math.min(W*.38,H*.27)),bh=R*(wh+H*.02)+q+H*.05,y=H*.885-bh+by;
    c.fillStyle='#c1121f';rr(c,x,y,w,bh,W*.05);c.fill();c.fillStyle='#fff';rr(c,x+W*.02,y-H*.012,w-W*.04,H*.024,H*.012);c.fill();
    for(i=0;i<n;i++){var r=i/m|0,cnt=r?n-m:m,cw=(w-W*.05)/m,wx=W/2+(i%m-(cnt-1)/2)*cw,wy=y+H*.028+r*(wh+H*.018),ww=cw*.9,z=Math.min(wh*.33,ww*.42),v=Math.sin(T*2*u+i);
      c.save();rr(c,wx-ww/2,wy,ww,wh,W*.02);c.fillStyle='#ffe9b8';c.fill();c.clip();c.fillStyle=COL[(i+2)%8];c.beginPath();c.ellipse(wx,wy+wh*1.08,z*1.5,z*.85,0,0,T);c.fill();head(c,hs[i],wx,wy+wh*.86-Math.abs(v)*wh*.02,z,WEAR[i%4],.08*v,.05*v);c.restore();c.strokeStyle='#7d0a14';c.lineWidth=W*.007;rr(c,wx-ww/2,wy,ww,wh,W*.02);c.stroke()}
    panel(c,W/2-q/2,y+bh-q-H*.018,q,o.qr,1);
    [.17,.83].forEach(function(a){var X=W*a,Y=H*.89,r=W*.075;c.fillStyle='#1d1f27';c.beginPath();c.arc(X,Y,r,0,T);c.fill();c.fillStyle='#cfd6de';c.beginPath();c.arc(X,Y,r*.55,0,T);c.fill();for(var k=0;k<5;k++)limb(c,[X,Y],[X+Math.cos(T*(k/5+2*u))*r*.5,Y+Math.sin(T*(k/5+2*u))*r*.5],r*.08,'#59636e')});snow(c,W,H*.8,u,30)};
  S.tree=function(c,W,H,u,o){var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0e2a3a');g.addColorStop(1,'#1a5a50');c.fillStyle=g;c.fillRect(0,0,W,H);snow(c,W,H,u,40);c.fillStyle='#e8f0f4';c.beginPath();c.ellipse(W/2,H*1.0,W*.9,H*.1,0,0,T);c.fill();title(c,W,H*.075,o.title||'Манай хамт олны гацуур',o.sub,H*.95-Math.min(H*.76,W*1.12)-W*.05);
    var by=H*.95,th=Math.min(H*.76,W*1.12),cx=W*.4;drawTree(c,cx,by,th,'classic','classic',u);var hs=o.heads,n=hs.length,rw=n<=3?[1,2]:n<=6?[1,2,3]:[1,2,3,4],i=0,R=Math.min(W*.075,th*.066);
    rw.forEach(function(m,r){for(var k=0;k<m&&i<n;k++,i++){var cnt=Math.min(m,n-i+k),y=by-th*(.68-r*.155),X=cx+(k-(cnt-1)/2)*R*2.25;c.save();c.translate(X,y-R);c.rotate(.05*Math.sin(T*u+i));c.fillStyle='#d9b45a';c.fillRect(-R*.2,-R*.18,R*.4,R*.25);c.beginPath();c.arc(0,R,R,0,T);c.fillStyle=COL[i%8];c.fill();c.save();c.clip();head(c,hs[i],0,R*1.72,R*.62,WEAR[i%4],0,0);c.restore();c.strokeStyle='#ffe08a';c.lineWidth=R*.08;c.stroke();c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=R*.07;c.beginPath();c.arc(0,R,R*.85,Math.PI*1.1,Math.PI*1.4);c.stroke();c.restore()}});
    var q=Math.round(Math.min(W*.35,H*.27)),qx=W*.97-q;c.fillStyle='#c1121f';c.fillRect(qx-W*.01,by-H*.05,q+W*.02,H*.06);c.fillStyle='#ffd166';c.fillRect(qx+q*.46,by-H*.05,q*.08,H*.06);panel(c,qx,by-H*.045-q,q,o.qr,1)};
  // Анхны зураг хэвээр, царай бүрд малгай
  S.photo=function(c,W,H,u,o){c.fillStyle='#7a1626';c.fillRect(0,0,W,H);snow(c,W,H,u,50);title(c,W,H*.075,o.title||'Бид таныг хүлээж байна!',o.sub,H*.17-W*.035);
    var q=Math.round(Math.min(W*.36,H*.27)),x=W*.06,w=W*.88,y=H*.17,h=H*.955-q-H*.03-y,im=o.img,F=o.faces,iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;c.fillStyle='#fff';c.fillRect(x-W*.02,y-W*.02,w+W*.04,H*.97-y+W*.02);
    var k=Math.max(w/iw,h/ih),x0=1e9,x1=0,y0=1e9,y1=0;F.forEach(function(f){x0=Math.min(x0,f.x);x1=Math.max(x1,f.x+f.w);y0=Math.min(y0,f.y-f.h*1.1);y1=Math.max(y1,f.y+f.h)});if(!F.length){x0=y0=0;x1=iw;y1=ih}
    function cl(v,a,b){return Math.max(a,Math.min(b,v))}var ox=cl((x0+x1)/2-w/k/2,0,iw-w/k),oy=cl((y0+y1)/2-h/k/2,0,ih-h/k);
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x-ox*k,y-oy*k);c.scale(k,k);c.drawImage(im,0,0);F.forEach(function(f,i){var r=Math.hypot(f.p[8].x-f.eye.x,f.p[8].y-f.eye.y),hw=Math.hypot(f.p[16].x-f.p[0].x,f.p[16].y-f.p[0].y)/2;c.save();c.translate(f.eye.x,f.eye.y);c.rotate(f.roll);wear(c,WEAR[i%4],0,-r*.12,r,.08*Math.sin(T*u+i),hw*1.12);c.restore()});c.restore();
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();snow(c,W,H,u,40);c.restore();var Y=y+h+H*.015;panel(c,x+w-q,Y,q,o.qr,1);c.fillStyle='#7a1626';c.textAlign='left';c.font='800 '+W*.05+'px Montserrat,system-ui,sans-serif';['Урилгаа','уншуулж','нээгээрэй →'].forEach(function(t,i){c.fillText(t,x+W*.02,Y+q*.36+i*W*.064)})};
  return{load:load,detect:detect,at:at,cut:cut,qr:qr,names:{wait:'Хүлээж байна',fireworks:'Салют',bus:'Шинэ жилийн автобус',tree:'Гацуур',photo:'Зураг + малгай'},scene:function(n,c,W,H,u,o){c.save();S[n](c,W,H,u,Object.assign({},o,{heads:o.heads&&o.heads.length?o.heads.slice(0,10):[null,null,null]}));c.restore()}};
})();
