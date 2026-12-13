(function(){
 'use strict';
 const app=window.RavandApp,wrap=document.querySelector('.global-search-wrap'),button=wrap&&wrap.querySelector('.search-toggle'),input=wrap&&wrap.querySelector('#gs');
 if(!app||!wrap||!button||!input)return;
 const safe=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const originalIcon=button.innerHTML,closeIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>';\n const results=document.createElement('div');results.className='sr ravand-search-results';results.id='ravand-search-results';results.setAttribute('role','listbox');results.setAttribute('aria-label','نتایج جستجو');results.hidden=true;wrap.appendChild(results);
 input.setAttribute('aria-controls',results.id);input.setAttribute('aria-autocomplete','list');button.setAttribute('aria-controls',results.id);button.removeAttribute('onclick');
 let items=[],active=-1;
 function isOpen(){return wrap.classList.contains('open')}
 function open(){wrap.classList.add('open');button.innerHTML=closeIcon;button.setAttribute('aria-expanded','true');button.setAttribute('aria-label','بستن جستجو');button.title='بستن جستجو (Escape)';input.focus();input.select()}
 function close(restoreFocus){wrap.classList.remove('open');button.innerHTML=originalIcon;button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','جستجو');button.title='جستجو (Ctrl+K)';input.value='';items=[];active=-1;results.innerHTML='';results.hidden=true;if(restoreFocus)button.focus()}
 function toggle(){isOpen()?close(false):open()}
 function render(){
  const query=input.value.trim();items=query?app.search(query):[];active=-1;results.hidden=false;
  if(!query){results.innerHTML='<div class="search-hint"><b>جستجوی سریع</b><span>نام کار، پروژه یا یادداشت را وارد کن.</span><small><kbd>Ctrl</kbd> <kbd>K</kbd> برای باز کردن جستجو</small></div>';return}
  if(!items.length){results.innerHTML='<div class="search-empty"><strong>نتیجه‌ای پیدا نشد</strong><span>عبارت دیگری را امتحان کن.</span></div>';return}
  results.innerHTML=items.map((item,index)=>'<button type="button" class="search-result" role="option" aria-selected="false" tabindex="-1" data-search-index="'+index+'"><span class="search-result-type">'+safe(item.type)+'</span><span class="search-result-copy"><strong>'+safe(item.title)+'</strong>'+(item.subtitle?'<small>'+safe(item.subtitle)+'</small>':'')+'</span><span class="search-result-enter" aria-hidden="true">↵</span></button>').join('');
 }
 function choose(index){const item=items[index];if(!item)return;close(false);if(typeof item.select==='function')item.select()}
 function optionButtons(){return Array.from(results.querySelectorAll('[data-search-index]'))}
 function setActive(index){const buttons=optionButtons();if(!buttons.length)return;active=(index+buttons.length)%buttons.length;buttons.forEach((b,i)=>{b.setAttribute('aria-selected',String(i===active));b.tabIndex=i===active?0:-1});buttons[active].focus()}
 button.addEventListener('click',event=>{event.preventDefault();toggle()});
 input.addEventListener('input',render);
 input.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close(true);return}
  if(event.key==='ArrowDown'&&optionButtons().length){event.preventDefault();setActive(0);return}
  if(event.key==='Enter'&&optionButtons().length){event.preventDefault();choose(active>=0?active:0)}
 });
 results.addEventListener('click',event=>{const option=event.target.closest('[data-search-index]');if(option)choose(Number(option.dataset.searchIndex))});
 results.addEventListener('keydown',event=>{
  if(event.key==='ArrowDown'){event.preventDefault();setActive(active+1)}
  else if(event.key==='ArrowUp'){event.preventDefault();if(active<=0)input.focus();else setActive(active-1)}
  else if(event.key==='Escape'){event.preventDefault();close(true)}
  else if(event.key==='Enter'){event.preventDefault();choose(active)}
 });
 document.addEventListener('pointerdown',event=>{if(isOpen()&&!wrap.contains(event.target))close(false)});
 window.RavandSearch={open,close,isOpen,toggle};
})();