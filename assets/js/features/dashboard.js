(function(root){
 'use strict';
 function render(ctx){
    const {S,AV,I,esc,stat,taskCounts,tasksForDay,listTasks}=ctx;
    const c=taskCounts(),today=tasksForDay(0),undated=S.tasks.filter(t=>t.day==null&&!t.done);
    return '<div class="top"><label class="search">'+I('search')+'<input data-legacy-search="true" placeholder="جستجو در کارها، پروژه‌ها و یادداشت‌ها..."></label><span class="sp"></span><button class="bell" data-notify>'+I('bell')+(c.late?'<i></i>':'')+'</button><button class="av" data-go="profile">'+AV(S.pr.a||0,42)+'</button></div>'+
      '<div class="ban"><div><h1>سلام '+esc(S.pr.n||'دوست عزیز')+'!</h1><p>امروز فرصت تازه‌ای برای پیشرفت است.</p></div><button class="btn big home-create" data-new>'+I('plus')+'ایجاد کار جدید</button></div>'+
      '<div class="stats">'+stat('#2de2b4','list',c.open,'کارهای باز')+stat('#3b9bff','cal',c.today,'کارهای امروز')+stat('#f5b23c','star',c.important,'کارهای مهم')+stat('#35d46b','ok',c.done,'تکمیل‌شده')+'</div>'+
      '<div class="sec"><div class="sh"><h2>'+I('cal')+'کارهای امروز</h2><span class="sp"></span><button class="link" data-go="today">مشاهده همه</button><button class="link" data-go="upcoming">کارهای آینده</button></div>'+listTasks(today.slice(0,5))+'</div>'+(undated.length?'<div class="sec"><div class="sh"><h2>'+I('inbox')+'کارهای بدون تاریخ</h2><span class="sp"></span><button class="link" data-go="upcoming">مشاهده آینده</button></div>'+listTasks(undated.slice(0,5))+'</div>':'')+
      '<div class="two"><div class="sec"><div class="sh"><h2>'+I('folder')+'پروژه‌ها</h2><span class="sp"></span><button class="link" data-go="projects">مشاهده همه</button></div><div class="chips">'+(S.projects.filter(p=>!p.archived).slice(0,5).map(p=>'<button class="chip" data-op="'+esc(p.id)+'" style="--c:'+p.c+'"><i></i>'+esc(p.n)+'</button>').join('')||'<div class="empty-mini">هنوز پروژه‌ای نساخته‌ای.<button class="link" data-go="projects">ساخت اولین پروژه</button></div>')+'</div></div><div class="sec"><div class="sh"><h2>'+I('doc')+'یادداشت‌ها</h2><span class="sp"></span><button class="link" data-go="notes">مشاهده همه</button></div>'+(S.nts.slice(0,3).map(n=>'<div class="note" data-nv="'+esc(n.id)+'">'+esc(n.t)+'</div>').join('')||'<div class="empty-mini">یادداشت‌هایت اینجا در دسترس خواهند بود.<button class="link" data-go="notes">رفتن به یادداشت‌ها</button></div>')+'</div></div>';
  }
 root.RavandDashboard=Object.freeze({render});
})(window);
