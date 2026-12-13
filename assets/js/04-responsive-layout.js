
(function(){
 'use strict';
 const android=document.body&&document.body.dataset.appMode==='android',q=s=>document.querySelector(s);
 const norm=v=>String(v??'').normalize('NFKC').toLocaleLowerCase('fa').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/ۀ/g,'ه').replace(/ؤ/g,'و').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/\s+/g,' ').trim();
 const safe=v=>typeof esc==='function'?esc(String(v??'')):String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const morph='<svg class="search-morph" viewBox="0 0 24 24" aria-hidden="true"><circle class="lens" cx="10.8" cy="10.8" r="6.8"></circle><path class="handle" d="m16 16 4.2 4.2"></path><path class="cross" d="M7.5 7.5 16.5 16.5"></path><path class="cross" d="m16.5 7.5-9 9"></path></svg>';
 let screen=null,screenInput=null,screenResults=null,screenItems=[],activeTrigger=null;
 function collect(value){
  const term=norm(value);if(!term)return [];
  const found=[],seen=new Set(),add=(kind,title,hay,run,key)=>{if(!title||!norm(hay).includes(term))return;const id=key||kind+'|'+title;if(seen.has(id))return;seen.add(id);found.push({kind,title,run})};
  (S.tasks||[]).forEach(t=>{const p=(S.projects||[]).find(x=>String(x.id)===String(t.p));add('کار',t.t,[t.t,t.d,t.n,t.notes,t.detail,t.cat,p&&p.n].join(' '),()=>tform(t.id),'task|'+t.id)});
  Object.entries(S.kb||{}).forEach(([pid,columns])=>(columns||[]).forEach(column=>(column.t||[]).forEach(t=>{const p=(S.projects||[]).find(x=>String(x.id)===String(pid));add('کار پروژه',t.t,[t.t,t.d,t.n,t.notes,t.detail,p&&p.n,column.n].join(' '),()=>{S.pid=pid;S.view='proj';render()},'board|'+pid+'|'+t.id)})));
  (S.projects||[]).forEach(p=>{add('پروژه',p.n,[p.n,p.d,p.description].join(' '),()=>{S.pid=p.id;S.view='proj';render()},'project|'+p.id);(p.categories||[]).forEach(c=>add('دسته‌بندی پروژه',(p.n||'پروژه')+' / '+(c.n||c.name||'دسته‌بندی'),[c.n,c.name,c.d,p.n].join(' '),()=>{S.pid=p.id;S.view='proj';render()},'category|'+p.id+'|'+c.id))});
  (S.nts||[]).forEach(n=>add('یادداشت',n.t||'یادداشت بدون عنوان',[n.t,n.b,n.body,n.content].join(' '),()=>{S.nid=n.id;S.view='note';render()},'note|'+n.id));
  return found.slice(0,30);
 }
 function ensureMarkup(root){
  if(!root)return;
  root.querySelectorAll('.top > label.search').forEach(label=>{if(label.closest('.search-wrap'))return;const w=document.createElement('div');w.className='search-wrap';const b=document.createElement('button');b.type='button';b.className='search-toggle';b.setAttribute('aria-label','جستجو');b.setAttribute('aria-expanded','false');label.parentNode.insertBefore(w,label);w.append(b,label)});
  root.querySelectorAll('.top .search-wrap').forEach(w=>{
   const b=w.querySelector('.search-toggle'),l=w.querySelector('.search'),i=w.querySelector('#gs');if(!b||!l||!i)return;
   b.removeAttribute('onclick');if(b.dataset.searchController!=='33'){b.innerHTML=morph;b.dataset.searchController='33'}b.type='button';
   b.setAttribute('aria-label',w.classList.contains('open')?'بستن جستجو':'جستجو');b.setAttribute('aria-expanded',String(w.classList.contains('open')));
   i.oninput=null;if(i.dataset.searchController==='33')return;i.dataset.searchController='33';
   i.addEventListener('input',()=>showWebResults(w,i.value));i.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeWeb(w)}});
   l.addEventListener('pointerdown',e=>{if(e.target.closest('[data-r]'))e.preventDefault()});
  });
 }
 function showWebResults(w,value){const l=w.querySelector('.search');if(!l)return;l.querySelector('.sr')?.remove();if(!value.trim())return;const items=collect(value),box=document.createElement('div');box.className='sr';box.innerHTML=items.length?items.map((x,i)=>'<button type="button" data-r="'+i+'"><small>'+safe(x.kind)+'</small><span>'+safe(x.title)+'</span></button>').join(''):'<p>نتیجه‌ای پیدا نشد</p>';l.appendChild(box);l.__ravandSearchItems=items}
 function closeWeb(w){if(!w)return;w.classList.remove('open');const b=w.querySelector('.search-toggle'),i=w.querySelector('#gs'),l=w.querySelector('.search');if(b){b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','جستجو')}if(i){i.value='';i.blur()}if(l)l.querySelector('.sr')?.remove()}
 function toggleWeb(w){if(!w)return;if(w.classList.contains('open')){closeWeb(w);return}w.classList.add('open');const b=w.querySelector('.search-toggle'),i=w.querySelector('#gs');if(b){b.setAttribute('aria-expanded','true');b.setAttribute('aria-label','بستن جستجو')}requestAnimationFrame(()=>setTimeout(()=>i&&i.focus(),120))}
 function ensureAndroidScreen(){
  if(screen)return;screen=document.createElement('section');screen.className='android-search-screen';screen.setAttribute('role','dialog');screen.setAttribute('aria-modal','true');screen.setAttribute('aria-label','جستجو در Ravand');
  screen.innerHTML='<div class="android-search-head"><button type="button" class="android-search-back" aria-label="بازگشت"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg></button><div class="android-search-title">جستجو</div></div><label class="android-search-field"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m16 16 5 5"></path></svg><input type="search" autocomplete="off" enterkeyhint="search" placeholder="نام کار، پروژه یا یادداشت را بنویس..." aria-label="عبارت جستجو"></label><div class="android-search-results" aria-live="polite"><div class="android-search-empty">برای شروع، عبارت موردنظرت را جستجو کن.</div></div>';
  document.body.appendChild(screen);screenInput=screen.querySelector('input');screenResults=screen.querySelector('.android-search-results');
  screen.querySelector('.android-search-back').addEventListener('click',closeAndroid);screenInput.addEventListener('input',()=>showAndroidResults(screenInput.value));
  screenResults.addEventListener('click',e=>{const b=e.target.closest('[data-search-result]');if(!b)return;const item=screenItems[Number(b.dataset.searchResult)];if(item){closeAndroid();item.run()}});
  screen.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeAndroid()}});
 }
 function showAndroidResults(value){if(!value.trim()){screenItems=[];screenResults.innerHTML='<div class="android-search-empty">برای شروع، عبارت موردنظرت را جستجو کن.</div>';return}screenItems=collect(value);if(!screenItems.length){screenResults.innerHTML='<div class="android-search-empty">نتیجه‌ای برای این عبارت پیدا نشد.</div>';return}screenResults.innerHTML=screenItems.map((x,i)=>'<button type="button" class="android-search-result" data-search-result="'+i+'"><span class="android-search-result-icon">'+(typeof I==='function'?I(x.kind==='کار'?'check':x.kind==='یادداشت'?'note':'folder'):'⌕')+'</span><span class="android-search-result-copy"><strong>'+safe(x.title)+'</strong><small>'+safe(x.kind)+'</small></span></button>').join('')}
 function openAndroid(b){ensureAndroidScreen();activeTrigger=b||null;if(activeTrigger)activeTrigger.setAttribute('aria-expanded','true');screen.classList.add('active');document.body.classList.add('android-search-open');screenInput.value='';showAndroidResults('');requestAnimationFrame(()=>screenInput.focus())}
 function closeAndroid(){if(!screen)return;screen.classList.remove('active');document.body.classList.remove('android-search-open');if(screenInput){screenInput.value='';screenInput.blur()}if(activeTrigger){activeTrigger.setAttribute('aria-expanded','false');activeTrigger=null}screenItems=[]}
 function toggleSearch(e){if(e&&e.preventDefault)e.preventDefault();const b=e&&e.currentTarget?e.currentTarget:null;if(android){if(screen&&screen.classList.contains('active'))closeAndroid();else openAndroid(b)}else toggleWeb(b&&b.closest('.search-wrap'))}
 window.toggleSearch=toggleSearch;window.closeAndroidSearch=closeAndroid;
 document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('.search-toggle');
  if(b){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();toggleSearch({preventDefault(){},currentTarget:b});return}
  const result=e.target.closest&&e.target.closest('.search-wrap [data-r]');
  if(result&&!android){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();const w=result.closest('.search-wrap'),a=w&&w.querySelector('.search').__ravandSearchItems,item=a&&a[Number(result.dataset.r)];if(item){closeWeb(w);item.run()}return}
  if(!android&&!e.target.closest('.search-wrap'))document.querySelectorAll('#main .search-wrap.open').forEach(closeWeb);
 },true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(android&&screen&&screen.classList.contains('active'))closeAndroid();else if(!android)document.querySelectorAll('#main .search-wrap.open').forEach(closeWeb)}});
 const root=q('#main');if(root){ensureMarkup(root);if(typeof MutationObserver!=='undefined'){let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;ensureMarkup(root)})}).observe(root,{childList:true,subtree:true})}}
})();
