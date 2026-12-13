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

test('rv1 codec fails closed rather than silently dropping board records or attachment metadata',async()=>{
 const codec=loadCodec(),identityMap={resolve:async()=> 'cloud-id'};
 const base={projects:[],tasks:[],nts:[]};
 await assert.rejects(codec.extract({...base,kb:{projectA:[{id:'board-1'}]}},'acct',identityMap),/rv1_board_schema_not_supported/);
 await assert.rejects(codec.extract({...base,tasks:[{id:1,files:[{id:'file-1',name:'spec.pdf'}]}]},'acct',identityMap),/rv1_task_attachments_not_supported/);
});
