(function(root){
 'use strict';
 function renderCalendar(ctx){
    const {S,dateOf,jp,fa,tasksForDay,project,esc,setCalendarMonth,F,I,pageHead,listTasks}=ctx;
    const anchor=Number(S.cd||0),mode=S.cm||'month',base=dateOf(anchor),j=jp(anchor),first=anchor-j.day+1;
    const monthDays=[];let d=first;while(jp(d).month===j.month&&monthDays.length<32){monthDays.push(d);d++}
    const start=(dateOf(first).getDay()+1)%7,weekStart=anchor-((dateOf(anchor).getDay()+1)%7);
    const days=mode==='week'?Array.from({length:7},(_,i)=>weekStart+i):mode==='day'?[anchor]:Array.from({length:Math.ceil((start+monthDays.length)/7)*7},(_,i)=>first-start+i);
    setCalendarMonth({f:first,len:monthDays.length});
    const cells=days.map(n=>{const a=tasksForDay(n);return '<button class="cc '+(n===0?'td ':'')+(n===anchor?'sl':'')+'" data-cs="'+n+'"><b>'+fa(jp(n).day)+'</b>'+a.slice(0,2).map(t=>'<span class="ct" style="--c:'+project(t.p).c+'">'+esc(t.t)+'</span>').join('')+(a.length>2?'<small>+'+fa(a.length-2)+'</small>':'')+'</button>'}).join('');
    return '<div class="top"><label class="search">'+I('search')+'<input data-legacy-search="true" placeholder="جستجوی کارها..."></label><span class="sp"></span><button class="bell" data-notify>'+I('bell')+'</button></div>'+pageHead('cal','تقویم','نمای ماهانه، هفتگی و روزانه با تاریخ شمسی')+'<div class="toolbar"><div class="seg">'+[['month','ماه'],['week','هفته'],['day','روز']].map(o=>'<button data-cm="'+o[0]+'" class="'+(mode===o[0]?'on':'')+'">'+o[1]+'</button>').join('')+'</div><div class="dn"><button data-cn="-1">'+I('chR')+'</button><div>'+F(anchor,{month:'long',year:'numeric'})+'</div><button data-cn="1">'+I('chL')+'</button></div><button class="sel" data-ct>امروز</button><button class="btn" data-ca>'+I('plus')+'کار جدید</button></div><div class="sec"><div class="cg">'+['ش','ی','د','س','چ','پ','ج'].map(x=>'<div class="wd">'+x+'</div>').join('')+cells+'</div></div>'+(mode==='day'?'<div class="sec">'+listTasks(tasksForDay(anchor))+'</div>':'');
  }
 function renderPlan(ctx){
    const {S,dateOf,F,fa,TM,mm,I,pageHead,tasksForDay,esc,project}=ctx;
    const weekStart=-((dateOf(0).getDay()+1)%7)+(Number(S.pw||0)*7),days=Array.from({length:7},(_,i)=>weekStart+i);
    return '<div class="top"><label class="search"><input data-legacy-search="true" placeholder="جستجو..."></label><span class="sp"></span><button class="bell" data-notify>'+I('bell')+'</button></div>'+pageHead('clock','برنامه‌ریزی','برنامه هفتگی، تایمر تمرکز و شمارش معکوس امتحان‌ها')+
      '<div class="stats"><div class="st" style="--c:#31E6C0;display:block"><span>تایمر تمرکز</span><b id="tmv" style="font-size:38px;display:block;text-align:center">'+mm(TM.s)+'</b><div class="row"><button class="btn" id="tg">'+(TM.run?'توقف':'شروع')+'</button><button class="sel" id="tr">از نو</button></div><small>امروز: '+fa((S.fm||{})[S.d0]||0)+' دقیقه</small></div><div class="st" style="--c:#3b9bff;display:block"><span>ساعت‌های برنامه‌ریزی‌شده</span><b>'+fa(S.tasks.filter(t=>t.day===0&&t.st).length)+'</b><small>کار زمان‌بندی‌شده امروز</small></div><div class="st" style="--c:#f5b23c;display:block"><span>امتحان‌ها</span><button class="link" data-ex>افزودن امتحان</button>'+(S.ex||[]).map(e=>'<div class="row"><span class="tt">'+esc(e.n)+'</span><span class="tag">'+fa(e.o-S.d0)+' روز</span><button data-xd="'+esc(e.id)+'">حذف</button></div>').join('')+'</div></div>'+
      '<div class="sec"><div class="sh"><h2>جدول هفتگی</h2><span class="sp"></span><button data-pw="-1">هفته قبل</button><button data-pw="1">هفته بعد</button></div><div class="tw">'+days.map(n=>'<div><div class="dh '+(n===0?'td':'')+'">'+F(n,{weekday:'short',day:'numeric'})+'</div><div class="dg" data-dg="'+n+'" style="height:480px">'+tasksForDay(n).filter(t=>t.st).map(t=>'<button class="tb" data-te="'+esc(t.id)+'" style="top:'+((Number((t.st||'07:00').slice(0,2))-7)*28)+'px;height:48px;--c:'+project(t.p).c+'"><b>'+esc(t.t)+'</b><small>'+esc(t.tm||t.st)+'</small></button>').join('')+'</div></div>').join('')+'</div></div>';
  }
 root.RavandPlannerFeature=Object.freeze({renderCalendar,renderPlan});
})(window);
