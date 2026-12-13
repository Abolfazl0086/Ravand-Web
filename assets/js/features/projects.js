(function(root){
 'use strict';
 function renderList(ctx){
    const {S,I,esc,pageHead,stat,projectTasks,projectDone,fa}=ctx;
    const qv=(S.pq||'').trim().toLowerCase(),filter=S.pst||'all',sort=S.projectSort||'newest';
    const all=S.projects.filter(p=>(!qv||(p.n+' '+p.d).toLowerCase().includes(qv))&&(filter==='all'||(filter==='active'&&!p.archived&&p.st!=='pause'&&!projectDone(p.id))||(filter==='completed'&&!p.archived&&projectDone(p.id))||(filter==='paused'&&!p.archived&&p.st==='pause'&&!projectDone(p.id))||(filter==='archived'&&p.archived))).sort((a,b)=>Number(!!b.star)-Number(!!a.star)||(sort==='oldest'?(a.createdAt||0)-(b.createdAt||0):sort==='progress'?((projectTasks(b.id).filter(t=>t.done).length/Math.max(1,projectTasks(b.id).length))-(projectTasks(a.id).filter(t=>t.done).length/Math.max(1,projectTasks(a.id).length))):sort==='deadline'?(a.dueISO||'9999').localeCompare(b.dueISO||'9999'):(b.createdAt||0)-(a.createdAt||0)));
    const counts={all:S.projects.length,active:S.projects.filter(p=>!p.archived&&p.st!=='pause'&&!projectDone(p.id)).length,completed:S.projects.filter(p=>!p.archived&&projectDone(p.id)).length,paused:S.projects.filter(p=>!p.archived&&p.st==='pause'&&!projectDone(p.id)).length,archived:S.projects.filter(p=>p.archived).length};
    const taskTotal=S.tasks.length,taskDone=S.tasks.filter(t=>t.done).length;
    const cards=all.map(p=>{
        const tasks=projectTasks(p.id),done=tasks.filter(t=>t.done).length,progress=projectDone(p.id)?100:(tasks.length?Math.round(done/tasks.length*100):0);
        return '<article class="pc" style="--c:'+p.c+'"><div class="pch"><span class="ic">'+I(p.ic||'folder')+'</span><div><h3>'+esc(p.n)+'</h3><p>'+esc(p.d||'بدون توضیحات')+'</p></div><span class="ra"><button data-pstar="'+esc(p.id)+'" title="علاقه‌مندی">'+I('star','color:var(--or);fill:'+(p.star?'var(--or)':'none'))+'</button><button data-pedit="'+esc(p.id)+'">'+I('edit')+'</button><button data-parchive="'+esc(p.id)+'">'+I('archive')+'</button></span></div><div class="pm"><span>'+fa(done)+' از '+fa(tasks.length)+' کار</span><span>'+esc(p.due||'بدون مهلت')+'</span></div><div class="bar"><i style="width:'+progress+'%;--c:'+p.c+'"></i></div><div class="pa"><button data-op="'+esc(p.id)+'">مشاهده پروژه</button><button data-pdelete="'+esc(p.id)+'">حذف</button></div><small style="color:var(--mu)">'+fa((p.categories||[]).length)+' دسته‌بندی</small></article>';
      }).join('');
    return '<div class="top"><label class="search">'+I('search')+'<input data-legacy-search="true" placeholder="جستجو در پروژه‌ها..."></label><span class="sp"></span><button class="bell" data-notify>'+I('bell')+'</button></div>'+
      pageHead('folder','پروژه‌ها','مدیریت پروژه‌ها، مراحل و کارهای مرتبط')+
      '<div class="stats">'+stat('#2de2b4','folder',counts.all,'کل پروژه‌ها')+stat('#35d46b','play',counts.active,'فعال')+stat('#3b9bff','ok',counts.completed,'تکمیل‌شده')+stat('#f5b23c','pause',counts.paused,'متوقف')+stat('#899692','list',taskTotal,'کل کارها')+'</div>'+
      '<div class="toolbar"><button class="btn" data-np>'+I('plus')+'پروژه جدید</button><input id="pq" value="'+esc(S.pq||'')+'" placeholder="جستجوی پروژه..."><select class="sel" id="ps">'+[['all','همه'],['active','فعال'],['completed','تکمیل‌شده'],['paused','متوقف'],['archived','بایگانی']].map(o=>'<option value="'+o[0]+'" '+(filter===o[0]?'selected':'')+'>'+o[1]+'</option>').join('')+'</select><select class="sel" id="projectSort">'+[['newest','جدیدترین'],['oldest','قدیمی‌ترین'],['progress','بیشترین پیشرفت'],['deadline','نزدیک‌ترین مهلت']].map(o=>'<option value="'+o[0]+'" '+(sort===o[0]?'selected':'')+'>'+o[1]+'</option>').join('')+'</select></div>'+
'<div class="grid">'+(cards||'<div class="empty">پروژه‌ای ثبت نشده است. از «پروژه جدید» شروع کن.</div>')+'</div>';
  }
  function renderDetail(ctx){
    const {S,project,projectStatus,projectTasks,projectDone,I,esc,fa,listTasks,stat,pageHead}=ctx;
    const p=project(S.pid);if(!p.id)return pageHead('folder','پروژه پیدا نشد','پروژه انتخاب‌شده در دسترس نیست');
    p.categories=Array.isArray(p.categories)?p.categories:[];
    const allProjectTasks=projectTasks(p.id),taskFilter=S.ptf||'all',tasks=allProjectTasks.filter(t=>taskFilter==='all'||(taskFilter==='open'&&!t.done)||(taskFilter==='done'&&t.done)).sort((a,b)=>Number(a.done)-Number(b.done)||(a.day??99999)-(b.day??99999)),done=allProjectTasks.filter(t=>t.done).length,progress=projectDone(p.id)?100:(allProjectTasks.length?Math.round(done/allProjectTasks.length*100):0),milestones=p.milestones||[];
    const categories=[{id:'',n:'بدون دسته‌بندی',c:'#899692'},...p.categories];
    const board=categories.map(cat=>{
      const items=tasks.filter(t=>String(t.cat||'')===String(cat.id));
      const count=items.length,finished=items.filter(t=>t.done).length;
      return '<section class="col" style="--c:'+esc(cat.c||'#899692')+'"><div class="sh"><h2>'+I('folder','color:'+esc(cat.c||'#899692'))+esc(cat.n)+'</h2><span class="meta">'+fa(count)+' کار</span><span class="sp"></span>'+(cat.id?'<button class="link" data-cat-edit="'+esc(cat.id)+'">ویرایش</button><button class="link" data-cat-delete="'+esc(cat.id)+'">حذف</button>':'')+'<button class="link" data-cat-new="'+esc(cat.id||'__none')+'">'+I('plus')+'کار جدید</button></div><div class="meta" style="margin-bottom:8px">'+fa(finished)+' از '+fa(count)+' انجام‌شده</div>'+listTasks(items)+'</section>';
    }).join('');
    return '<div class="top"><button class="link" data-go="projects">بازگشت به پروژه‌ها</button><span class="sp"></span><button class="bell" data-notify>'+I('bell')+'</button></div>'+
      '<div class="ban"><div class="bt"><span class="bico">'+I('folder')+'</span><div><h1>'+esc(p.n)+'</h1><p>'+esc(p.d||'')+'</p><span class="chip">'+esc(projectStatus(p))+'</span><p class="meta">'+(p.start?('شروع: '+esc(p.start)+' • '):'')+(p.due?('پایان: '+esc(p.due)):'')+'</p></div></div><div class="bt"><button class="btn" data-pedit="'+esc(p.id)+'">'+I('edit')+'ویرایش</button><button class="sel" data-star title="علاقه‌مندی">'+I('star','color:var(--or);fill:'+(p.star?'var(--or)':'none'))+'</button><button class="sel" data-parchive="'+esc(p.id)+'">'+(p.archived?'بازگردانی':'بایگانی')+'</button></div></div>'+
      '<div class="stats">'+stat('#2de2b4','list',allProjectTasks.length,'کل کارها')+stat('#35d46b','ok',done,'انجام‌شده')+stat('#3b9bff','chart',progress+'٪','پیشرفت')+stat('#f5b23c','folder',p.categories.length,'دسته‌بندی‌ها')+'</div>'+
      '<div class="toolbar"><h2>دسته‌بندی‌های پروژه</h2><span class="sp"></span><div class="seg"><button data-ptfilter="all" class="'+(taskFilter==='all'?'on':'')+'">همه</button><button data-ptfilter="open" class="'+(taskFilter==='open'?'on':'')+'">باز</button><button data-ptfilter="done" class="'+(taskFilter==='done'?'on':'')+'">انجام‌شده</button></div><button class="btn" data-cat-add>'+I('plus')+'دسته‌بندی جدید</button><button class="btn" data-new>'+I('plus')+'کار جدید</button></div>'+
      '<div class="kb">'+board+'</div>';
  }
 root.RavandProjectsFeature=Object.freeze({renderList,renderDetail});
})(window);
