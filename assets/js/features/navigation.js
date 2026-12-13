(function(){
 'use strict';
 const app=window.RavandApp;if(!app)return;
 const side=document.getElementById('side'),backdrop=document.getElementById('nav-backdrop'),trigger=document.getElementById('hb'),context=document.getElementById('app-context');
 const labels={home:'صفحه اصلی',today:'امروز',all:'همه کارها',upcoming:'پیش رو',projects:'پروژه‌ها',proj:'جزئیات پروژه',imp:'کارهای مهم',done:'تکمیل‌شده',calendar:'تقویم',notes:'یادداشت‌ها',note:'یادداشت',profile:'پروفایل',late:'عقب‌افتاده',plan:'برنامه‌ریزی',tags:'برچسب‌ها',settings:'تنظیمات'};
 const mobile=()=>window.matchMedia('(max-width:760px)').matches;
 function sync(){
  const view=app.currentView(),expanded=!!(side&&side.classList.contains('open')),drawer=mobile()&&expanded;
  document.body.classList.toggle('sidebar-open',drawer);
  if(backdrop){backdrop.hidden=!drawer;backdrop.setAttribute('aria-hidden',String(!drawer))}
  if(trigger){trigger.setAttribute('aria-controls','side');trigger.setAttribute('aria-expanded',String(expanded));trigger.setAttribute('aria-label',drawer?'بستن منو':'باز و بسته کردن منو')}
  if(context)context.textContent=labels[view]||'فضای کار';
  document.title=(labels[view]||'فضای کار')+' · Ravand';
 }
 const planQuick=document.getElementById('sidebar-plan-quick');if(planQuick)planQuick.addEventListener('click',()=>{app.navigate('plan');if(mobile()){app.setSidebar(false);if(trigger)trigger.focus()}});\n if(backdrop)backdrop.addEventListener('click',()=>{app.setSidebar(false);if(trigger)trigger.focus()});
 if(trigger)trigger.addEventListener('click',()=>window.requestAnimationFrame(()=>{if(mobile()&&side&&side.classList.contains('open')){const first=side.querySelector('[data-go]');if(first)first.focus()}else trigger.focus()}));
 document.addEventListener('click',event=>{
  const navItem=event.target.closest('#side [data-go]'),createItem=event.target.closest('#side [data-new]');
  if(mobile()&&navItem)window.requestAnimationFrame(()=>trigger&&trigger.focus());
  if(mobile()&&createItem)window.requestAnimationFrame(()=>{const title=document.querySelector('#md #mt');if(title)title.focus()});
 },true);
 window.addEventListener('resize',()=>{if(!mobile()&&backdrop)backdrop.hidden=true;sync()},{passive:true});
 document.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.isComposing)return;
  const target=event.target,editing=target&&((target.matches&&target.matches('input,textarea,select'))||target.isContentEditable);
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){
   event.preventDefault();window.RavandSearch&&window.RavandSearch.open();return;
  }
  if(event.key==='Escape'){
   if(window.RavandSearch&&window.RavandSearch.isOpen())return;
   if(mobile()&&side&&side.classList.contains('open')){event.preventDefault();app.setSidebar(false);if(trigger)trigger.focus()}
   return;
  }
  if(editing||event.ctrlKey||event.metaKey||event.altKey||event.repeat)return;
  if(event.key.toLowerCase()==='n'){event.preventDefault();app.createTask()}
  if(event.key==='/'){event.preventDefault();window.RavandSearch&&window.RavandSearch.open()}
 });
 window.RavandShell={sync};
 sync();
})();