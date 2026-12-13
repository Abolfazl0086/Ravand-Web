(function(root){
 'use strict';
 function renderToday(ctx){
    const {S,I,esc,stat,tasksForDay,pageHead,dateLabel,listTasks}=ctx;
    const d=Number(S.day||0),A=tasksForDay(d),overdue=S.tasks.filter(t=>!t.done&&(!t.rep||t.rep==='none')&&t.day!=null&&t.day<d).sort((a,b)=>(a.day??0)-(b.day??0)),done=A.filter(t=>t.done).length,pc=A.length?Math.round(done/A.length*100):0;
    return '<div class="top"><label class="search">'+I('search')+'<input data-legacy-search="true" placeholder="جستجوی سریع..."></label><span class="sp"></span><button class="bell" data-notify>'+I('bell')+'</button></div>'+
      pageHead('cal',d===0?'امروز':dateLabel(d),'برنامه و کارهای این روز')+
      '<div class="toolbar"><div class="dn"><button data-d="-1">'+I('chR')+'</button><div>'+dateLabel(d)+'</div><button data-d="1">'+I('chL')+'</button></div><button class="sel" data-go="upcoming">کارهای آینده</button><button class="btn" data-new>'+I('plus')+'کار جدید</button></div>'+
      '<div class="stats">'+stat('#2de2b4','ok',done,'تکمیل‌شده')+stat('#3b9bff','list',A.length+overdue.length,'کل کارها')+stat('#f5b23c','chart',pc+'٪','پیشرفت')+stat('#35d46b','clock',A.filter(t=>t.st).length,'زمان‌بندی‌شده')+'</div>'+
      '<div class="cols">'+(overdue.length?'<div class="sec"><div class="sh"><h2>'+I('flag')+'عقب‌افتاده</h2><span class="sp"></span><button class="link" data-go="late">مشاهده همه</button></div>'+listTasks(overdue)+'</div>':'')+'<div class="sec"><div class="sh"><h2>'+I('ok')+'کارهای روز</h2><span class="sp"></span><button class="btn" data-new>'+I('plus')+'کار جدید</button></div>'+listTasks(A)+'</div><div class="sec"><div class="sh"><h2>'+I('clock')+'برنامه روز</h2></div>'+(A.filter(t=>t.st).sort((a,b)=>(a.st||'').localeCompare(b.st||'')).map(t=>'<div class="tli"><small>'+esc(t.tm||t.st)+'</small>'+esc(t.t)+'</div>').join('')||'<p class="empty">برای این روز ساعتی ثبت نشده است.</p>')+'</div></div>';
  }
 function renderAll(ctx){
    const {S,I,esc,fa,listTasks,pageHead}=ctx;
    const filter=S.allFilter||'all',open=S.tasks.filter(t=>!t.done),done=S.tasks.filter(t=>t.done);
    const sortTasks=a=>a.sort((x,y)=>({high:0,mid:1,low:2,none:3}[x.pr]??3)-({high:0,mid:1,low:2,none:3}[y.pr]??3)||(x.day??99999)-(y.day??99999));
    const groups=[{id:'',n:'بدون پروژه',c:'#899692'},...S.projects.map(p=>({id:p.id,n:p.n,c:p.c}))];
    const groupHtml=filter==='done'?'':groups.map(g=>{const list=sortTasks(open.filter(t=>String(t.p||'')===String(g.id)));return list.length?'<div class="sec"><div class="sh"><h2><i class="dot" style="background:'+g.c+'"></i>'+esc(g.n)+'</h2><span class="sp"></span><span class="meta">'+fa(list.length)+' کار باز</span></div>'+listTasks(list)+'</div>':''}).join('');
    const doneHtml=filter==='open'?'':(done.length?'<div class="sec"><div class="sh"><h2>'+I('ok')+'انجام‌شده</h2><span class="sp"></span><span class="meta">'+fa(done.length)+' کار</span></div>'+listTasks(sortTasks(done.slice()))+'</div>':'');
    return '<div class="top"><label class="search">'+I('search')+'<input data-legacy-search="true" placeholder="جستجو در همه کارها..."></label><span class="sp"></span><button class="bell" data-notify>'+I('bell')+'</button></div>'+pageHead('list','فهرست همه کارها','همهٔ کارهای باز و تکمیل‌شده، دسته‌بندی‌شده بر اساس پروژه')+'<div class="toolbar"><div class="seg"><button data-allfilter="all" class="'+(filter==='all'?'on':'')+'">همه</button><button data-allfilter="open" class="'+(filter==='open'?'on':'')+'">باز</button><button data-allfilter="done" class="'+(filter==='done'?'on':'')+'">تکمیل‌شده</button></div><span class="sp"></span><button class="btn" data-new>'+I('plus')+'کار جدید</button></div>'+(open.length||done.length?groupHtml+doneHtml:'<div class="empty">هنوز کاری ثبت نشده است.</div>');
  }
 function renderUpcoming(ctx){
    const {S,tasksForDay,I,pageHead,dateLabel,fa,listTasks,esc}=ctx;
    const future=S.tasks.filter(t=>(!t.rep||t.rep==='none')&&t.day!=null&&t.day>0&&!t.done).map(t=>({...t,occDay:t.day}));
    for(let d=1;d<=90;d++)future.push(...tasksForDay(d).filter(t=>t.rep&&t.rep!=='none'&&!t.done).map(t=>({...t,occDay:d})));
    const unique=new Map();future.forEach(t=>unique.set(String(t.id)+'|'+String(t.occDay),t));
    const items=[...unique.values()].sort((a,b)=>(a.occDay??a.day)-(b.occDay??b.day)||(a.st||'99:99').localeCompare(b.st||'99:99'));
    const groups=new Map();items.forEach(t=>{const d=t.occDay??t.day;if(!groups.has(d))groups.set(d,[]);groups.get(d).push(t)});
    return '<div class="top"><label class="search">'+I('search')+'<input data-legacy-search="true" placeholder="جستجو در کارهای آینده..."></label><span class="sp"></span><button class="bell" data-notify>'+I('bell')+'</button></div>'+pageHead('cal','کارهای آینده','کارهای برنامه‌ریزی‌شده در روزهای پیش رو')+'<div class="toolbar"><button class="sel" data-go="today">بازگشت به امروز</button><span class="sp"></span><button class="btn" data-new>'+I('plus')+'کار جدید</button></div>'+(items.length?[...groups.entries()].map(([d,list])=>'<div class="sec"><div class="sh"><h2>'+esc(dateLabel(d))+'</h2><span class="sp"></span><span class="meta">'+fa(list.length)+' کار</span></div>'+listTasks(list)+'</div>').join(''):'<div class="empty">کار آینده‌ای ثبت نشده است.</div>');
  }
  function renderFiltered(ctx,kind){
    const {S,I,fa,pageHead,listTasks}=ctx;
    const c=taskCounts(),list=kind==='imp'?S.tasks.filter(t=>t.pr==='high'&&!t.done):kind==='done'?S.tasks.filter(t=>t.done):S.tasks.filter(t=>!t.done&&(!t.rep||t.rep==='none')&&t.day!=null&&t.day<0);
    const title=kind==='imp'?'کارهای مهم':kind==='done'?'تکمیل‌شده':'عقب‌افتاده';
    return '<div class="top"><label class="search">'+I('search')+'<input data-legacy-search="true" placeholder="جستجو..."></label><span class="sp"></span><button class="bell" data-notify>'+I('bell')+'</button></div>'+pageHead(kind==='imp'?'star':kind==='done'?'ok':'flag',title,'کارهای مرتبط با وضعیت انتخاب‌شده')+'<div class="sec"><div class="sh"><h2>'+fa(list.length)+' کار</h2><span class="sp"></span>'+(kind==='imp'?'<button class="btn" data-new>'+I('plus')+'کار جدید</button>':'')+'</div>'+listTasks(list)+'</div>';
  }
 root.RavandTasksFeature=Object.freeze({renderToday,renderAll,renderUpcoming,renderFiltered});
})(window);
