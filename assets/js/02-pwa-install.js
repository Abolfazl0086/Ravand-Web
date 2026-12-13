
(function(){
  if(!('serviceWorker' in navigator))return;
  var deferred=null,standalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  function msg(t){if(typeof toast==='function')toast(t)}
  function updateInstall(){var b=document.getElementById('pwaInstall');if(!b)return;b.textContent=standalone?'Ravand نصب شده است':'نصب Ravand روی دسکتاپ';b.disabled=standalone}
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;updateInstall()});
  window.addEventListener('appinstalled',function(){standalone=true;deferred=null;updateInstall();msg('Ravand با موفقیت نصب شد')});
  document.addEventListener('click',async function(e){
    var b=e.target.closest('#pwaInstall');if(!b)return;
    if(standalone){msg('Ravand روی دستگاه نصب شده است');return}
    if(deferred){deferred.prompt();try{await deferred.userChoice}catch(x){}deferred=null;updateInstall()}
    else msg('برای نصب، منوی سه‌نقطهٔ Chrome یا Edge را باز کن و گزینهٔ نصب برنامه را انتخاب کن.');
  });
  navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(function(reg){
    var desktopWeb=document.body&&document.body.dataset.appMode==='web'&&window.matchMedia('(min-width: 761px)').matches;
    var reloading=false,updateRequested=false;
    function applyWaiting(worker){
      if(!desktopWeb||!worker||updateRequested)return;
      updateRequested=true;
      try{worker.postMessage({type:'SKIP_WAITING'})}catch(e){updateRequested=false;console.warn('Ravand update activation failed',e)}
    }
    function checkWaiting(){
      if(reg.waiting){
        if(desktopWeb)applyWaiting(reg.waiting);
        else notice();
      }
    }
    function notice(){
      if(desktopWeb||!reg.waiting||!navigator.serviceWorker.controller)return;
      if(document.getElementById('ravandUpdateNotice'))return;
      var box=document.createElement('div');box.id='ravandUpdateNotice';box.dir='rtl';box.style.cssText='position:fixed;z-index:99999;left:12px;right:12px;bottom:18px;max-width:600px;margin:auto;padding:12px 14px;border:1px solid var(--bd);border-radius:14px;background:var(--card);color:var(--tx);box-shadow:var(--sh);display:flex;gap:10px;align-items:center;flex-wrap:wrap';
      var label=document.createElement('b');label.textContent='نسخهٔ جدید Ravand آماده است';label.style.flex='1';
      var apply=document.createElement('button');apply.className='btn';apply.textContent='به‌روزرسانی';apply.onclick=function(){if(reg.waiting)reg.waiting.postMessage({type:'SKIP_WAITING'});apply.disabled=true};
      var later=document.createElement('button');later.className='sel';later.textContent='بعداً';later.onclick=function(){box.remove()};
      box.append(label,apply,later);document.body.appendChild(box);
    }
    checkWaiting();
    reg.addEventListener('updatefound',function(){
      var worker=reg.installing;if(!worker)return;
      worker.addEventListener('statechange',function(){
        if(worker.state==='installed'){
          if(desktopWeb)applyWaiting(worker);
          else checkWaiting();
        }
      });
    });
    function checkForUpdate(){
      if(!navigator.onLine)return;
      reg.update().then(checkWaiting).catch(function(e){console.warn('Ravand update check failed',e)});
    }
    checkForUpdate();
    window.addEventListener('focus',checkForUpdate);
    document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')checkForUpdate()});
  }).catch(function(e){console.warn('PWA registration failed',e)});
  var reloading=false;navigator.serviceWorker.addEventListener('controllerchange',function(){if(reloading)return;reloading=true;location.reload()});
  updateInstall();
})();
