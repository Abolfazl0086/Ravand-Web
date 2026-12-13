const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

function loadCodec(){
 const window={};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','assets/js/sync/rv1-codec-v1.js'),'utf8'),{window,Date,Map,Set,Object,Array,String,Number,Boolean,Error});
 return window.RavandRv1Codec;
}
test('rv1 codec extracts the actual project-category board model with linked task and milestone records',async()=>{
 const codec=loadCodec();
 const snapshot={d0:20000,projects:[{id:'p1700',n:'Launch',d:'Project description',c:'#20b995',categories:[{id:'todo',n:'To do',c:'#aaa'},{id:'doing',n:'Doing',c:'#bbb'}],milestones:[{id:'m1',title:'Beta',date:'2026-12-20',done:false}]}],tasks:[{id:41,t:'Build feature',p:'p1700',cat:'doing',pr:'high',day:2,done:false,rep:'none',n:'detail',tm:'09:30',dm:{20002:true}}],nts:[{id:'n1',t:'Decision',b:'Keep schema stable',c:'#fff'}]};
 const identityMap={resolve:async(account,type,local)=>account+'-'+type+'-'+local};
 const records=await codec.extract(snapshot,'acct-1',identityMap);
 const byType=type=>records.filter(r=>r.entityType===type);
 assert.equal(byType('project').length,1);
 assert.equal(byType('category').length,2);
 assert.equal(byType('milestone').length,1);
 assert.equal(byType('task').length,1);
 assert.equal(byType('note').length,1);
 const category=byType('category').find(r=>r.payload.name==='Doing');
 assert.equal(byType('task')[0].payload.categoryCloudId,category.entityId);
 assert.equal(byType('task')[0].payload.projectCloudId,byType('project')[0].entityId);
 assert.equal(byType('task')[0].payload.title,'Build feature');
 assert.equal(byType('milestone')[0].payload.projectCloudId,byType('project')[0].entityId);
 assert.equal(byType('note')[0].payload.body,'Keep schema stable');
});
test('rv1 codec rejects missing required core arrays instead of silently exporting partial state',async()=>{
 const codec=loadCodec();
 await assert.rejects(codec.extract({projects:[]},'acct',{resolve:async()=> 'uuid'}),/rv1_core_arrays_missing/);
});

test('rv1 codec preserves legacy Kanban columns and cards as linked category/task records',async()=>{
 const codec=loadCodec(),identityMap={resolve:async(account,type,local)=>account+'-'+type+'-'+local};
 const snapshot={projects:[{id:'projectA',n:'Legacy project'}],tasks:[],nts:[],kb:{projectA:[{id:'stage1',n:'طراحی',ic:'pal',c:'#f5b23c',t:[{id:7,t:'نمونه کارت',d:'۱۴۰۴/۰۹/۲۱',pr:'high',done:0}]}]}};
 const records=await codec.extract(snapshot,'acct',identityMap),category=records.find(r=>r.entityType==='category'),task=records.find(r=>r.entityType==='task'),project=records.find(r=>r.entityType==='project');
 assert.ok(category);assert.ok(task);assert.equal(task.payload.projectCloudId,project.entityId);assert.equal(task.payload.categoryCloudId,category.entityId);
 assert.equal(task.payload.title,'نمونه کارت');assert.equal(task.payload.legacyDateLabel,'۱۴۰۴/۰۹/۲۱');assert.equal(task.payload.scheduledDate,null);assert.equal(task.payload.legacyBoardColumn,true);
});
test('rv1 codec still rejects unsupported attachment metadata instead of silently dropping it',async()=>{
 const codec=loadCodec(),identityMap={resolve:async()=> 'cloud-id'};
 await assert.rejects(codec.extract({projects:[],tasks:[{id:1,files:[{id:'file-1',name:'spec.pdf'}]}],nts:[]},'acct',identityMap),/rv1_task_attachments_not_supported/);
});

test('rv1 codec rejects malformed board column/card containers instead of partial export',async()=>{
 const codec=loadCodec(),identityMap={resolve:async(account,type,local)=>account+'-'+type+'-'+local};
 const base={projects:[{id:'p1',n:'P'}],tasks:[],nts:[]};
 await assert.rejects(codec.extract({...base,kb:{p1:{not:'array'}}},'acct',identityMap),/rv1_board_columns_invalid/);
 await assert.rejects(codec.extract({...base,kb:{p1:[{id:'c1',t:{not:'array'}}]}},'acct',identityMap),/rv1_board_cards_invalid/);
 await assert.rejects(codec.extract({...base,kb:{p1:[{id:'c1',t:[{t:'missing id'}]}]}},'acct',identityMap),/rv1_board_card_invalid/);
});
