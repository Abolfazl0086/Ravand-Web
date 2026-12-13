(function(root){
 'use strict';
 function renderSettings(ctx){
    const {S,I,pageHead,esc,android,version}=ctx;
    
    return '<div class="top"><span class="sp"></span><button class="bell" data-notify>'+I('bell')+'</button></div>'+pageHead('gear','تنظیمات','مدیریت ظاهر، داده‌ها و به‌روزرسانی Ravand')+
      '<div class="two"><section class="sec"><div class="sh"><h2>'+I('moon')+'حالت نمایش</h2></div><p>تم برنامه را بین روشن و تیره تغییر بده.</p><button class="btn" data-theme-toggle>تغییر به حالت '+(S.theme==='dark'?'روشن':'تیره')+'</button></section>'+
      '<section class="sec"><div class="sh"><h2>'+I('download')+'پشتیبان‌گیری</h2></div><p>از کارها، پروژه‌ها، یادداشت‌ها و پیوست‌ها نسخه پشتیبان بساز.</p><button class="btn" id="backup">دریافت نسخه پشتیبان</button></section>'+
      '<section class="sec"><div class="sh"><h2>'+I('upload')+'بازیابی اطلاعات</h2></div><p>اطلاعات را از فایل پشتیبان قبلی برگردان.</p><button class="btn" id="restoreBtn">انتخاب فایل پشتیبان</button><input id="restoreFile" type="file" accept="application/json,.json" hidden></section>'+
      '<section class="sec"><div class="sh"><h2>'+I('refresh')+'بازنشانی کامل</h2></div><p>تمام کارها، پروژه‌ها و تنظیمات شخصی پاک می‌شوند. این کار برگشت‌پذیر نیست.</p><button class="sel" id="resetApp">بازنشانی کامل برنامه</button></section>'+
      (android?'<section class="sec"><div class="sh"><h2>'+I('refresh')+'به‌روزرسانی اندروید</h2></div><p>نسخهٔ جدید را بررسی و در صورت وجود، بدون نصب APK اعمال کن.</p><button class="btn" id="manualUpdate">بررسی و بروزرسانی برنامه</button></section>':'<section class="sec"><div class="sh"><h2>'+I('monitor')+'نصب دسکتاپ</h2></div><p>Ravand را به‌صورت برنامهٔ وب روی دسکتاپ نصب کن.</p><button class="btn" id="pwaInstall">نصب Ravand روی دسکتاپ</button></section>')+
      '<section class="sec"><div class="sh"><h2>درباره Ravand</h2></div><p>نسخه '+esc(document.querySelector('meta[name="ravand-version"]')?.content||'15')+' • داده‌ها روی همین دستگاه ذخیره می‌شوند.</p></section></div>'+
      '<div class="ov" id="resetModal" hidden><div class="md"><h2>تأیید بازنشانی</h2><p>همهٔ داده‌های برنامه پاک خواهند شد. قبل از ادامه نسخهٔ پشتیبان بگیر.</p><div class="row"><button class="btn" id="resetConfirm">بله، بازنشانی کن</button><button class="sel" id="resetCancel">انصراف</button></div></div></div>';
  }
 function renderTags(ctx){const {I,pageHead}=ctx;return pageHead('tag','برچسب‌ها','مدیریت برچسب مستقل هنوز فعال نیست؛ برای دسته‌بندی فعلی از پروژه‌ها و دسته‌های پروژه استفاده کن.')+'<section class="sec"><div class="empty-mini">'+I('tag')+'<span>برچسب مستقل برای کارها در این نسخه فعال نشده است.</span><button class="link" data-go="projects">مشاهده پروژه‌ها</button></div></section>';}
 root.RavandSettingsFeature=Object.freeze({renderSettings,renderTags});
})(window);
