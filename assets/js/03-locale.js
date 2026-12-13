
(function(){
 const norm=v=>String(v??'').normalize('NFKC').toLocaleLowerCase('fa').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/ۀ/g,'ه').replace(/ؤ/g,'و').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/\s+/g,' ').trim();
 const safe=v=>typeof esc==='function'?esc(String(v??'')):String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const icon='<svg class="search-morph" viewBox="0 0 24 24" aria-hidden="true"><circle class="lens" cx="10.8" cy="10.8" r="6.8"></circle><path class="handle" d="m16 16 4.2 4.2"></path><path class="cross" d="M7.5 7.5 16.5 16.5"></path><path class="cross" d="m16.5 7.5-9 9"></path></svg>';
 function collect(value){
  const q=norm(value);if(!q)return [];
  const out=[],seen=new Set(),add=(kind,title,hay,run,key)=>{if(!title||!norm(hay).includes(q))return;const id=key||kind+'|'+title;if(seen.has(id))return;seen.add(id);out.push({kind,title,run})};
  (S.tasks||[]).forEach(t=>{const p=(S.projects||[]).find(x=>String(x.id)===String(t.p));add('کار',t.t,[t.t,t.d,t.n,t.notes,t.detail,t.cat,p&&p.n].join(' '),()=>tform(t.id),'task|'+t.id)});
  Object.entries(S.kb||{}).forEach(([pid,columns])=>(columns||[]).forEach(column=>(column.t||[]).forEach(t=>{const p=(S.projects||[]).find(x=>String(x.id)===String(pid));add('کار پروژه',t.t,[t.t,t.d,t.n,t.notes,t.detail,p&&p.n,column.n].join(' '),()=>{S.pid=pid;S.view='proj';render()},'board|'+pid+'|'+t.id)})));
  (S.projects||[]).forEach(p=>{add('پروژه',p.n,[p.n,p.d,p.description].join(' '),()=>{S.pid=p.id;S.view='proj';render()},'project|'+p.id);(p.categories||[]).forEach(c=>add('دسته‌بندی پروژه',(p.n||'پروژه')+' / '+(c.n||c.name||'دسته‌بندی'),[c.n,c.name,c.d,p.n].join(' '),()=>{S.pid=p.id;S.view='proj';render()},'category|'+p.id+'|'+c.id))});
  (S.nts||[]).forEach(n=>add('یادداشت',n.t||'یادداشت بدون عنوان',[n.t,n.b,n.body,n.content].join(' '),()=>{S.nid=n.id;S.view='note';render()},'note|'+n.id));
  return out.slice(0,30);
 }
 function close(w){if(!w)return;w.classList.remove('open');const b=w.querySelector('.search-toggle'),i=w.querySelector('#gs'),l=w.querySelector('.search');if(b){b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','جستجو')}if(i){i.value='';i.blur()}if(l)l.querySelector('.sr')?.remove()}
 function toggle(e){if(e&&e.preventDefault)e.preventDefault();const b=e&&e.currentTarget,w=b&&b.closest('.search-wrap');if(!w)return;const opened=!w.classList.contains('open');if(opened){w.classList.add('open');b.setAttribute('aria-expanded','true');b.setAttribute('aria-label','بستن جستجو');const i=w.querySelector('#gs');requestAnimationFrame(()=>setTimeout(()=>i&&i.focus(),100))}else close(w)}
 window.toggleSearch=toggle;
 function setup(){
  const root=document.getElementById('main');if(!root)return;
  root.querySelectorAll('.top>label.search').forEach(label=>{
   if(label.closest('.search-wrap'))return;
   const wrap=document.createElement('div');wrap.className='search-wrap';
   const button=document.createElement('button');button.type='button';button.className='search-toggle';button.setAttribute('aria-label','جستجو');button.setAttribute('aria-expanded','false');
   label.parentNode.insertBefore(wrap,label);wrap.append(button,label);
  });
  root.querySelectorAll('.top .search-wrap').forEach(w=>{
   const b=w.querySelector('.search-toggle'),l=w.querySelector('.search'),i=w.querySelector('#gs');if(!b||!l||!i)return;
   if(b.dataset.searchMorph!=='1'){b.innerHTML=icon;b.dataset.searchMorph='1'}b.onclick=toggle;
   if(i.dataset.searchUiBound)return;i.dataset.searchUiBound='1';
   i.oninput=()=>{
    l.querySelector('.sr')?.remove();const q=i.value.trim();if(!q)return;
    const items=collect(q),box=document.createElement('div');box.className='sr';
    box.innerHTML=items.length?items.map((x,n)=>'<button type="button" data-r="'+n+'"><small>'+safe(x.kind)+'</small><span>'+safe(x.title)+'</span></button>').join(''):'<p>نتیجه‌ای پیدا نشد</p>';
    l.appendChild(box);l.__ravandItems=items;
   };
   l.addEventListener('pointerdown',e=>{if(e.target.closest('[data-r]'))e.preventDefault()});
   l.addEventListener('click',e=>{const hit=e.target.closest('[data-r]');if(!hit)return;const item=(l.__ravandItems||[])[Number(hit.dataset.r)];if(!item)return;close(w);item.run()});
   i.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close(w)}});
  });
 }
 const original=window.render;if(typeof original==='function')window.render=function(){original.apply(this,arguments);setup()};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
 const root=document.getElementById('main');if(root&&typeof MutationObserver!=='undefined'){new MutationObserver(setup).observe(root,{childList:true,subtree:true})}
 document.addEventListener('click',e=>{if(!e.target.closest('.search-wrap'))document.querySelectorAll('#main .search-wrap.open').forEach(close)});
})();
