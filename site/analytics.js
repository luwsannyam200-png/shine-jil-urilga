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
    send(isAR?(viewing?'/ar-urilga':'/ar'):viewing?'/3d-urilga':'/',isAR?(viewing?'AR урилга (зочин)':'AR хуудас'):viewing?'3D урилга (зочин)':'Урилга хийх хуудас',false);
    (window.__gcq||[]).splice(0).forEach(function(a){send(a[0],a[1],a[2])});
  };
  document.head.appendChild(s);
  var EV={dl:'tatah-zurag',dl2:'tatah-zurag',vid:'tatah-video',vid2:'tatah-video',dlall:'tatah-zip',
    qdl:'tatah-qr',qdl2:'tatah-qr',lcopy:'holboos-huulah',qcopy:'holboos-huulah',copy:'tekst-huulah',
    vopen:'3d-neesen',vmake:'zochin-oorooo-hiih',vyes:'zochin-irne',vno:'zochin-irehgui','pg-screen':'hotolbor-delgets','pg-prompt':'hotolbor-sufler','pg-print':'hotolbor-hevleh','pg-gif':'hotolbor-gif',qar:'ar-qr','go-cam':'ar-kamer','go-sim':'ar-kamergui','mk-dl':'ar-marker-tatah',again:'ar-dahin','pg-share':'hamtran-holboos','pgsh-copy':'hamtran-holboos-huulah','pgsh-ccopy':'hamtran-kod-huulah','pgsh-new':'hamtran-shine-kod','pgop-ok':'hamtran-neesen',fqo:'hamt-zurag-neeh',fqpng:'hamt-zurag-tatah',fqvid:'hamt-zurag-video',hinv:'nuur-hurdan',hfull:'nuur-buten'};
  var T={'tatah-zurag':'Зураг татсан','tatah-video':'Видео татсан','tatah-zip':'Бүх зочны ZIP татсан','tatah-qr':'QR татсан',
    'holboos-huulah':'3D холбоос хуулсан','tekst-huulah':'Мессежийн текст хуулсан','3d-neesen':'Зочин урилгаа нээсэн','zochin-oorooo-hiih':'Зочин өөрөө урилга хийхээр орсон','zochin-irne':'Зочин «Ирнэ» дарсан','zochin-irehgui':'Зочин «Ирэхгүй» дарсан','tatah-gif':'GIF татсан','hotolbor-neeh':'Хөтөлбөр хэсэг нээсэн','hotolbor-delgets':'Үдэшлэгийн дэлгэц нээсэн','hotolbor-sufler':'Хөтлөгчийн суфлер нээсэн','hotolbor-hevleh':'Хөтөлбөр хэвлэсэн','hotolbor-gif':'Хөтөлбөрөөс уриалах GIF татсан','togloom-nemeh':'Тоглоомын сангаас хөтөлбөрт нэмсэн','ar-qr':'QR-ийн AR горим дарсан','ar-kamer':'AR: камер асаасан','ar-kamergui':'AR: камергүй үзсэн','ar-marker-tatah':'AR маркер татсан','ar-dahin':'AR дахин тоглуулсан','ar-kamer-aldaa':'AR: камер нээгдсэнгүй','tatah-qr-ar':'AR-тай QR татсан','hamtran-holboos':'Хамтран зохион байгуулах холбоос үүсгэсэн','hamtran-holboos-huulah':'Хамтын холбоос хуулсан','hamtran-kod-huulah':'Хамтын нууц код хуулсан','hamtran-shine-kod':'Хамтын шинэ код үүсгэсэн','hamtran-neesen':'Ирсэн хөтөлбөрийг нээсэн','hamt-zurag-neeh':'«Хамт олны зургаар» цонх нээсэн','hamt-zurag-tatah':'Хамт олны QR зураг татсан','hamt-zurag-video':'Хамт олны QR видео татсан','nuur-hurdan':'Нүүрнээс 3 алхмын хурдан горим сонгосон','nuur-buten':'Нүүрнээс 8 алхмаар нарийвчлан сонгосон'};
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('button,a');if(!b||b.disabled)return;
    if(b.hasAttribute('data-gif')){send('tatah-gif',T['tatah-gif'],true);return}
    if(b.getAttribute('data-pm')==='pg'&&b.getAttribute('aria-pressed')!=='true'){send('hotolbor-neeh',T['hotolbor-neeh'],true);return}
    var tp=b.parentElement&&b.parentElement.id;if((tp==='tts'||tp==='tcs')&&b.dataset.v&&b.getAttribute('aria-pressed')!=='true'){send((tp==='tts'?'gacuur-torol/':'gacuur-ongo/')+b.dataset.v,tp==='tts'?'Гацуурын төрөл сонгосон':'Гацуурын өнгө сонгосон',true);return}
    if(b.getAttribute('data-ga')==='add'){send('togloom-nemeh',T['togloom-nemeh'],true);return}
    if(b.id==='qar'&&b.getAttribute('aria-pressed')==='true')return; /* унтрааж буй үед тоолохгүй */
    if(b.id==='go-cam'&&!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia))send('ar-kamer-aldaa/NoApi',T['ar-kamer-aldaa'],true);
    if(!EV[b.id])return;
    var k=EV[b.id];send(k,T[k],true);
    if(k==='tatah-qr'){var q=document.getElementById('qar');if(q&&q.getAttribute('aria-pressed')==='true')send('tatah-qr-ar',T['tatah-qr-ar'],true)}
    if(/^tatah-(zurag|video|zip)$/.test(k)){var S=st();if(S.st)send('zagvar-'+S.st+(S.st==='trans'&&S.veh?'-'+S.veh:''),'Татсан урилгын загвар',true)}
  },true);
  /* AR камерын алдаа: зөвхөн 3 ангилал (NotAllowedError / NoApi / busad), өөр мэдээлэл илгээхгүй */
  if(isAR&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){
    var md=navigator.mediaDevices,gum=md.getUserMedia.bind(md);
    md.getUserMedia=function(c){return gum(c).catch(function(err){var n=err&&err.name;
      var c2=n==='NotAllowedError'||n==='SecurityError'?'NotAllowedError':'busad';send('ar-kamer-aldaa/'+c2,T['ar-kamer-aldaa'],true);throw err})};
  }
})();
