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
 root.RavandProjectsFeature=Object.freeze({renderList});
})(window);
