const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const sourceRoot=path.resolve(__dirname,'..'),root=fs.existsSync(path.join(sourceRoot,'_site','index.html'))?path.join(sourceRoot,'_site'):sourceRoot;
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer((req,res)=>{
 let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)}catch{res.writeHead(400);return res.end('bad url')}
 let file=path.resolve(root,'.'+pathname);if(pathname==='/')file=path.join(root,'index.html');
 if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);return res.end('forbidden')}
 fs.stat(file,(err,stat)=>{if(err||!stat.isFile()){res.writeHead(404);return res.end('not found')}res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(file).pipe(res)});
});
(async()=>{
 let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const address=server.address(),base='http://127.0.0.1:'+address.port+'/';
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:1365,height:900},serviceWorkers:'block'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>{errors.push(error.message);console.error('Uncaught page error:',error.message)});
  await page.route('https://cdn.jsdelivr.net/**',route=>{
   if(route.request().url().includes('@supabase/supabase-js')){
    return route.fulfill({status:200,contentType:'application/javascript',body:"window.supabase={createClient:function(){return {auth:{getSession:async function(){return {data:{session:null}}},onAuthStateChange:function(){return {data:{subscription:{unsubscribe:function(){}}}}}},rpc:async function(){return {data:null,error:null}}}}}"});
   }
   return route.abort();
  });
  await page.route('https://fonts.googleapis.com/**',route=>route.abort());
  await page.route('https://fonts.gstatic.com/**',route=>route.abort());
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.waitForSelector('#side .sidebar-group');
  await page.waitForFunction(()=>window.RavandApp&&window.RavandSearch&&window.RavandDashboard&&window.RavandProjectsFeature&&window.RavandTasksFeature&&window.RavandPlannerFeature&&window.RavandSettingsFeature&&window.RavandCloudIdentityMap&&window.RavandEncryptedOutbox&&window.RavandRv1Codec&&window.RavandSyncApplyJournal);
  // Simulate process death after journal prepare: IndexedDB state must survive a full page reload.
  const journalInput={accountId:'11111111-1111-4111-8111-111111111111',entityType:'task',entityId:'22222222-2222-4222-8222-222222222222',localId:'smoke-task',remoteRevision:1,operation:'upsert',ciphertext:'test-ciphertext',applyId:'33333333-3333-4333-8333-333333333333'};
  await page.evaluate(async input=>window.RavandSyncApplyJournal.prepare(input),journalInput);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RavandSyncApplyJournal&&window.RavandApp);
  const journalResult=await page.evaluate(async input=>{
   const J=window.RavandSyncApplyJournal,rows=await J.recoverable(input.accountId),persisted=rows.find(x=>x.applyId===input.applyId);
   if(!persisted)throw Error('prepared journal entry did not survive reload');
   await J.markLocalApplied(input.applyId);const applied=await J.recoverable(input.accountId);
   const finalized=await J.finalize(input.applyId),revision=await J.getRevision(input.accountId,input.entityType,input.entityId),after=await J.recoverable(input.accountId);
   const replay=await J.prepare({...input,applyId:'44444444-4444-4444-8444-444444444444'});
   return {persisted:persisted.status,applied:applied.find(x=>x.applyId===input.applyId)?.status,finalized,revision,after:after.some(x=>x.applyId===input.applyId),replay:replay.status};
  },journalInput);
  assert.deepEqual(journalResult,{persisted:'prepared',applied:'local-applied',finalized:1,revision:1,after:false,replay:'already-finalized'},'journal must survive reload, finalize and deduplicate replay');
  // Simulate interruption after the local-apply marker: recovery must finalize without replaying the domain mutation.
  const appliedInput={accountId:'11111111-1111-4111-8111-111111111111',entityType:'task',entityId:'55555555-5555-4555-8555-555555555555',localId:'smoke-applied-task',remoteRevision:1,operation:'upsert',ciphertext:'test-ciphertext-applied',applyId:'66666666-6666-4666-8666-666666666666'};
  await page.evaluate(async input=>{await window.RavandSyncApplyJournal.prepare(input);await window.RavandSyncApplyJournal.markLocalApplied(input.applyId)},appliedInput);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RavandSyncApplyJournal&&window.RavandApp);
  const appliedRecovery=await page.evaluate(async input=>{
   const J=window.RavandSyncApplyJournal,rows=await J.recoverable(input.accountId),row=rows.find(x=>x.applyId===input.applyId);
   if(!row||row.status!=='local-applied')throw Error('local-applied journal entry did not survive reload');
   const finalized=await J.finalize(input.applyId),revision=await J.getRevision(input.accountId,input.entityType,input.entityId),after=await J.recoverable(input.accountId);
   return {status:row.status,finalized,revision,remaining:after.some(x=>x.applyId===input.applyId)};
  },appliedInput);
  assert.deepEqual(appliedRecovery,{status:'local-applied',finalized:1,revision:1,remaining:false},'local-applied recovery must finalize after reload without reapplying local state');
  // Independent entities may be journaled concurrently; account scoping and stable ordering must hold.
  const batchInputs=[
   {accountId:'11111111-1111-4111-8111-111111111111',entityType:'task',entityId:'77777777-7777-4777-8777-777777777777',localId:'smoke-batch-a',remoteRevision:1,operation:'upsert',ciphertext:'batch-cipher-a',applyId:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'},
   {accountId:'11111111-1111-4111-8111-111111111111',entityType:'task',entityId:'88888888-8888-4888-8888-888888888888',localId:'smoke-batch-b',remoteRevision:1,operation:'upsert',ciphertext:'batch-cipher-b',applyId:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'},
   {accountId:'99999999-9999-4999-8999-999999999999',entityType:'task',entityId:'aaaaaaaa-1111-4111-8111-111111111111',localId:'smoke-other-account',remoteRevision:1,operation:'upsert',ciphertext:'other-account-cipher',applyId:'cccccccc-cccc-4ccc-8ccc-cccccccccccc'}
  ];
  const batchResult=await page.evaluate(async inputs=>{
   const J=window.RavandSyncApplyJournal;for(const input of inputs)await J.prepare(input);
   const scoped=await J.recoverable(inputs[0].accountId),limited=await J.recoverable(inputs[0].accountId,1),foreign=await J.recoverable(inputs[2].accountId);
   const ids=scoped.map(x=>x.applyId),expected=scoped.slice().sort((a,b)=>(a.createdAt||0)-(b.createdAt||0)||String(a.entityKey||'').localeCompare(String(b.entityKey||''))||(a.remoteRevision||0)-(b.remoteRevision||0)).map(x=>x.applyId);
   for(const input of inputs){await J.markLocalApplied(input.applyId);await J.finalize(input.applyId)}
   return {count:scoped.length,ordered:ids.every((id,index)=>id===expected[index]),limit:limited.length,foreign:foreign.map(x=>x.applyId),clean:(await J.recoverable(inputs[0].accountId)).length};
  },batchInputs);
  assert.deepEqual(batchResult,{count:2,ordered:true,limit:1,foreign:['cccccccc-cccc-4ccc-8ccc-cccccccccccc'],clean:0},'journal recovery must scope by account, enforce limits and return deterministic ordering');
  const protocolResult=await page.evaluate(async()=>{
   const J=window.RavandSyncApplyJournal,base={accountId:'11111111-1111-4111-8111-111111111111',entityType:'task',entityId:'12121212-1212-4121-8121-121212121212',remoteRevision:1,operation:'upsert',ciphertext:'protocol-cipher',applyId:'13131313-1313-4131-8131-131313131313'};
   async function errorOf(fn){try{await fn();return 'no-error'}catch(e){return e.message}}
   const gap=await errorOf(()=>J.prepare({...base,remoteRevision:2,applyId:'14141414-1414-4141-8141-141414141414'}));
   await J.prepare(base);
   const conflict=await errorOf(()=>J.prepare({...base,ciphertext:'different-cipher',applyId:'15151515-1515-4151-8151-151515151515'}));
   const premature=await errorOf(()=>J.finalize(base.applyId));
   await J.markLocalApplied(base.applyId);await J.finalize(base.applyId);
   const next={...base,remoteRevision:2,ciphertext:'protocol-cipher-2',applyId:'16161616-1616-4161-8161-161616161616'};
   await J.prepare(next);await J.markLocalApplied(next.applyId);await J.finalize(next.applyId);
   return {gap,conflict,premature,revision:await J.getRevision(base.accountId,base.entityType,base.entityId)};
  });
  assert.deepEqual(protocolResult,{gap:'remote_revision_gap',conflict:'revision_already_pending_conflict',premature:'local_apply_not_confirmed',revision:2},'journal must reject gaps, conflicting same-revision payloads and premature finalize while accepting sequential revisions');

  assert.equal(await page.locator('#gs').count(),1,'search input ID must be unique');
  assert.equal(await page.locator('#side .sidebar-group').count(),4,'sidebar groups should be rendered');
  assert.equal(await page.locator('#side .sidebar-create').count(),1,'create task action should be visible');assert.equal(await page.locator('.home-create').count(),1,'dashboard should expose a clear first-task action');assert.ok(await page.locator('.empty-mini').count()>=2,'first-run project and notes areas should explain how to start');await page.locator('#side [data-go="projects"]').click();await page.waitForSelector('#main .grid');assert.ok((await page.locator('#main').innerText()).includes('پروژه‌ای ثبت نشده'),'projects feature should render a clear empty state');await page.locator('#side [data-go="home"]').click();
  await page.locator('#hb').click();
  await page.waitForFunction(()=>document.querySelector('#side').classList.contains('cl'));
  const railMetrics=await page.locator('#side').evaluate(el=>({rect:el.getBoundingClientRect().width,width:getComputedStyle(el).width,min:getComputedStyle(el).minWidth,max:getComputedStyle(el).maxWidth,transform:getComputedStyle(el).transform,display:getComputedStyle(el).display}));console.log('desktop rail metrics',JSON.stringify(railMetrics));assert.ok(Math.abs(railMetrics.rect-76)<2,'desktop collapsed rail should remain visible: '+JSON.stringify(railMetrics));
  await page.locator('#hb').click();
  await page.waitForFunction(()=>document.querySelector('#side').classList.contains('open'));
  await page.locator('#side [data-go="today"]').click();await page.locator('#side [data-go="settings"]').click();await page.waitForSelector('#main #backup');assert.ok(await page.locator('#main #restoreBtn').count()===1&&await page.locator('#main #resetApp').count()===1,'settings renderer should expose safe backup/restore controls');await page.locator('#side [data-go="tags"]').click();await page.waitForSelector('#main .empty-mini');assert.ok((await page.locator('#main').innerText()).includes('برچسب مستقل برای کارها'),'tags view should clearly disclose its current limitation');await page.locator('#side [data-go="today"]').click();await page.locator('#side [data-go="calendar"]').click();await page.waitForSelector('#main .cg');await page.locator('#side [data-go="plan"]').click();await page.waitForSelector('#main .tw');await page.locator('#side [data-go="today"]').click();
  await page.waitForFunction(()=>document.querySelector('#side [data-go="today"]').classList.contains('on'));
  await page.keyboard.press('n');
  await page.waitForSelector('#md #mt');
  await page.locator('#mt').fill('Browser smoke task');
  await page.locator('#ad').click();
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('#main .row .tt')).some(el=>el.textContent.includes('Browser smoke task')));
  const found=await page.evaluate(()=>window.RavandApp.search('browser smoke').map(x=>x.title));
  assert.ok(found.includes('Browser smoke task'),'facade search should find a newly-created task');
  await page.keyboard.press('Control+k');
  await page.locator('#gs').fill('browser smoke');
  await page.waitForSelector('.ravand-search-results [data-search-index]');
  await page.locator('.ravand-search-results [data-search-index="0"]').click();
  await page.waitForSelector('#md #mt');
  assert.equal(await page.locator('#mt').inputValue(),'Browser smoke task','search result should open the matching task editor');
  await page.locator('#md #x').click();await page.locator('#side [data-go="all"]').click();await page.waitForSelector('#main .toolbar .seg');assert.ok((await page.locator('#main').innerText()).includes('Browser smoke task'),'all-tasks feature should show the created task');await page.locator('#side [data-go="upcoming"]').click();await page.waitForSelector('#main .empty');assert.ok((await page.locator('#main').innerText()).includes('کار آینده‌ای ثبت نشده'),'upcoming feature should render its empty state');await page.locator('#side [data-go="today"]').click();
  await page.locator('.global-profile').click();
  await page.waitForSelector('#rv-auth-overlay.open');
  await page.locator('#rv-auth-close').click();
  await page.setViewportSize({width:390,height:844});
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RavandApp&&document.querySelector('#side .sidebar-group'));
  await page.waitForFunction(()=>window.RavandApp&&document.querySelector('#side').classList.contains('cl'));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'mobile layout should not overflow horizontally');
  assert.equal(await page.locator('#nav-backdrop').evaluate(el=>el.hidden),true,'mobile drawer should start closed');
  await page.locator('#hb').click();
  await page.waitForFunction(()=>document.querySelector('#side').classList.contains('open')&&!document.querySelector('#nav-backdrop').hidden);
  await page.locator('#nav-backdrop').click();
  await page.waitForFunction(()=>document.querySelector('#side').classList.contains('cl')&&document.querySelector('#nav-backdrop').hidden);
  await page.keyboard.press('Control+k');
  await page.waitForFunction(()=>document.querySelector('.global-search-wrap').classList.contains('open'));
  await page.locator('#gs').fill('browser smoke');
  await page.waitForSelector('.ravand-search-results [data-search-index]');
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!document.querySelector('.global-search-wrap').classList.contains('open'));
  assert.deepEqual(errors,[],'no uncaught browser runtime errors');
  console.log('browser smoke passed: desktop rail, grouped navigation, create/edit/search, profile, mobile drawer and keyboard controls');
  await context.close();
 }catch(error){console.error(error);process.exitCode=1}
 finally{if(browser)await browser.close();server.close()}
})();