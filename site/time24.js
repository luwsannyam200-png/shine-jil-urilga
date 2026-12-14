/* Цагийн талбарыг утасны хэлнээс үл хамааран 24 цагийн (ЦЦ:ММ) хэлбэрээр оруулна.
   Бүрэн бус утгыг (жишээ нь «19:») апп руу дамжуулахгүй. */
(function(){
  var OK=/^([01]\d|2[0-3]):[0-5]\d$/;
  function fmt(v){var d=String(v||'').replace(/\D/g,'').slice(0,4);return d.length>2?d.slice(0,2)+':'+d.slice(2):d}
  function norm(v){var d=String(v||'').replace(/\D/g,'').slice(0,4);if(d.length===3)d='0'+d;if(d.length<3)d=('0'+d).slice(-2)+'00';return d.slice(0,2)+':'+d.slice(2)}
  function gate(e){
    var t=e.target;if(!t||!t.hasAttribute||!t.hasAttribute('data-t24')||e.__t24)return;
    if(e.type==='input'&&e.inputType){var f=fmt(t.value);if(f!==t.value)t.value=f}
    if(t.value&&!OK.test(t.value)){e.stopImmediatePropagation();t.setAttribute('aria-invalid','true')}else t.removeAttribute('aria-invalid');
  }
  document.addEventListener('input',gate,true);
  document.addEventListener('change',gate,true);
  document.addEventListener('blur',function(e){
    var t=e.target;if(!t||!t.hasAttribute||!t.hasAttribute('data-t24'))return;
    if(!t.value)return;var n=norm(t.value);if(!OK.test(n))return;
    var changed=n!==t.value||t.getAttribute('aria-invalid');t.value=n;t.removeAttribute('aria-invalid');
    if(changed){['input','change'].forEach(function(k){var ev=new Event(k,{bubbles:true});ev.__t24=1;t.dispatchEvent(ev)})}
  },true);
})();
