/* Хандалтын тоолуур (GoatCounter, cookie-гүй).
   Урилгын #u… өгөгдөл (зочдын нэр, утас) хэзээ ч илгээгдэхгүй: зөвхөн доорх нэрсийг тоолно. */
(function(){
  var CODE='shinejil';
  var viewing=/^#u\d{8,}$/.test(location.hash),isAR=/ar\.html$/.test(location.pathname);
  function st(){try{return JSON.parse(localStorage.getItem('ny-urilga-v1')||'{}')}catch(e){return {}}}
  function send(path,title,ev){
    try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:path,title:title||path,event:!!ev,referrer:document.referrer||''});
      else (window.__gcq=window.__gcq||[]).push([path,title,ev])}catch(e){}
  }
  window.ntrack=send;
  var s=document.createElement('script');
  s.async=true;s.src='https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter','https://'+CODE+'.goatcounter.com/count');
  s.setAttribute('data-goatcounter-settings','{"no_onload":true}');
  s.onload=function(){
    send(isAR?'/ar':viewing?'/3d-urilga':'/',isAR?'AR хуудас':viewing?'3D урилга (зочин)':'Урилга хийх хуудас',false);
    (window.__gcq||[]).splice(0).forEach(function(a){send(a[0],a[1],a[2])});
  };
  document.head.appendChild(s);
  var EV={dl:'tatah-zurag',dl2:'tatah-zurag',vid:'tatah-video',vid2:'tatah-video',dlall:'tatah-zip',
    qdl:'tatah-qr',qdl2:'tatah-qr',lcopy:'holboos-huulah',qcopy:'holboos-huulah',copy:'tekst-huulah',
    vopen:'3d-neesen',vmake:'zochin-oorooo-hiih',vyes:'zochin-irne',vno:'zochin-irehgui','pg-screen':'hotolbor-delgets','pg-prompt':'hotolbor-sufler','pg-print':'hotolbor-hevleh','pg-gif':'hotolbor-gif',qar:'ar-qr','go-cam':'ar-kamer','go-sim':'ar-kamergui','pg-share':'hamtran-holboos','pgsh-copy':'hamtran-holboos-huulah','pgsh-ccopy':'hamtran-kod-huulah','pgsh-new':'hamtran-shine-kod','pgop-ok':'hamtran-neesen'};
  var T={'tatah-zurag':'Зураг татсан','tatah-video':'Видео татсан','tatah-zip':'Бүх зочны ZIP татсан','tatah-qr':'QR татсан',
    'holboos-huulah':'3D холбоос хуулсан','tekst-huulah':'Мессежийн текст хуулсан','3d-neesen':'Зочин урилгаа нээсэн','zochin-oorooo-hiih':'Зочин өөрөө урилга хийхээр орсон','zochin-irne':'Зочин «Ирнэ» дарсан','zochin-irehgui':'Зочин «Ирэхгүй» дарсан','tatah-gif':'GIF татсан','hotolbor-neeh':'Хөтөлбөр хэсэг нээсэн','hotolbor-delgets':'Үдэшлэгийн дэлгэц нээсэн','hotolbor-sufler':'Хөтлөгчийн суфлер нээсэн','hotolbor-hevleh':'Хөтөлбөр хэвлэсэн','hotolbor-gif':'Хөтөлбөрөөс уриалах GIF татсан','togloom-nemeh':'Тоглоомын сангаас хөтөлбөрт нэмсэн','ar-qr':'QR-ийн AR горим дарсан','ar-kamer':'AR: камер асаасан','ar-kamergui':'AR: камергүй үзсэн','hamtran-holboos':'Хамтран зохион байгуулах холбоос үүсгэсэн','hamtran-holboos-huulah':'Хамтын холбоос хуулсан','hamtran-kod-huulah':'Хамтын нууц код хуулсан','hamtran-shine-kod':'Хамтын шинэ код үүсгэсэн','hamtran-neesen':'Ирсэн хөтөлбөрийг нээсэн'};
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('button,a');if(!b||b.disabled)return;
    if(b.hasAttribute('data-gif')){send('tatah-gif',T['tatah-gif'],true);return}
    if(b.getAttribute('data-pm')==='pg'&&b.getAttribute('aria-pressed')!=='true'){send('hotolbor-neeh',T['hotolbor-neeh'],true);return}
    if(b.getAttribute('data-ga')==='add'){send('togloom-nemeh',T['togloom-nemeh'],true);return}
    if(!EV[b.id])return;
    var k=EV[b.id];send(k,T[k],true);
    if(/^tatah-(zurag|video|zip)$/.test(k)){var S=st();if(S.st)send('zagvar-'+S.st+(S.st==='trans'&&S.veh?'-'+S.veh:''),'Татсан урилгын загвар',true)}
  },true);
})();
