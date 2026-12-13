/* Canonical allowlisted rv1 -> E2EE domain records. Extraction only; no storage/network/UI effects. */
(function(root){
 'use strict';
 const assert=(v,c)=>{if(!v)throw Error(c);};
 const text=(v,max=4000)=>typeof v==='string'?v.slice(0,max):'';
 const id=(v)=>((typeof v==='string'&&v.length>0&&v.length<=256)||(typeof v==='number'&&Number.isSafeInteger(v)));
 const date=(v)=>{if(typeof v!=='string'||!v)return null;const d=new Date(v);return Number.isNaN(d.getTime())?null:d.toISOString().slice(0,10);};
 const day=(ordinal)=>{if(!Number.isSafeInteger(ordinal))return null;const d=new Date(ordinal*86400000);return Number.isNaN(d.getTime())?null:d.toISOString().slice(0,10);};
 const catLocal=(projectId,categoryId)=>String(projectId)+'::'+String(categoryId);
 const milestoneLocal=(projectId,milestoneId)=>String(projectId)+'::'+String(milestoneId);
 async function extract(snapshot,accountId,identityMap){
  assert(snapshot&&typeof snapshot==='object'&&!Array.isArray(snapshot),'invalid_rv1_snapshot');
  assert(identityMap&&typeof identityMap.resolve==='function','cloud_identity_map_unavailable');
  assert(Array.isArray(snapshot.projects)&&Array.isArray(snapshot.tasks),'rv1_core_arrays_missing');
  assert(!snapshot.kb||typeof snapshot.kb==='object'&&!Array.isArray(snapshot.kb),'rv1_board_schema_invalid');
  assert(!snapshot.tasks.some(t=>t&&Array.isArray(t.files)&&t.files.length>0),'rv1_task_attachments_not_supported');
  const projects=snapshot.projects.filter(p=>p&&typeof p==='object'&&id(p.id));
  const tasks=snapshot.tasks.filter(t=>t&&typeof t==='object'&&id(t.id));
  const projectCloud=new Map(),categoryCloud=new Map(),records=[];
  for(const p of projects){const key=String(p.id);projectCloud.set(key,await identityMap.resolve(accountId,'project',key));}
  for(const p of projects){
   const pid=String(p.id),pc=projectCloud.get(pid);
   records.push({entityType:'project',entityId:pc,operation:'upsert',payload:{schemaVersion:1,kind:'project',name:text(p.n||p.name,300),description:text(p.d||p.description,4000),color:text(p.c||p.color,32),icon:text(p.ic,64),startDate:date(p.startISO),dueDate:date(p.dueISO),status:text(p.st,40),archived:!!p.archived,star:!!p.star,parentCloudId:p.par&&projectCloud.has(String(p.par))?projectCloud.get(String(p.par)):null,createdAt:Number.isFinite(p.createdAt)?p.createdAt:null}});
   for(const cat of Array.isArray(p.categories)?p.categories:[]){
    if(!cat||!id(cat.id))continue;const local=catLocal(pid,cat.id),cloud=await identityMap.resolve(accountId,'category',local);categoryCloud.set(pid+'::'+String(cat.id),cloud);
    records.push({entityType:'category',entityId:cloud,operation:'upsert',payload:{schemaVersion:1,kind:'category',projectCloudId:pc,name:text(cat.n||cat.name,300),description:text(cat.d,2000),color:text(cat.c,32)}});
   }
   for(const m of Array.isArray(p.milestones)?p.milestones:[]){
    if(!m||!id(m.id))continue;const cloud=await identityMap.resolve(accountId,'milestone',milestoneLocal(pid,m.id));
    records.push({entityType:'milestone',entityId:cloud,operation:'upsert',payload:{schemaVersion:1,kind:'milestone',projectCloudId:pc,title:text(m.title||m.n,500),date:date(m.date),done:!!m.done}});
   }
  }
  // Legacy rv1 Kanban: columns are represented as project-scoped categories and cards as tasks.
  // Keep the original Jalali date label verbatim; do not misparse it as Gregorian.
  const boards=snapshot.kb&&typeof snapshot.kb==='object'&&!Array.isArray(snapshot.kb)?snapshot.kb:{};
  for(const [localProjectId,columns] of Object.entries(boards)){
   assert(Array.isArray(columns),'rv1_board_columns_invalid');
   if(columns.length===0)continue;
   const pc=projectCloud.get(String(localProjectId));assert(pc,'rv1_board_project_missing');
   for(const column of columns){
    assert(column&&typeof column==='object'&&!Array.isArray(column)&&id(column.id),'rv1_board_column_invalid');
    assert(column.t===undefined||Array.isArray(column.t),'rv1_board_cards_invalid');
    const localCategory='legacy-board-column:'+String(localProjectId)+':'+String(column.id);
    const cloudCategory=await identityMap.resolve(accountId,'category',localCategory);
    categoryCloud.set(String(localProjectId)+'::legacy-board::'+String(column.id),cloudCategory);
    records.push({entityType:'category',entityId:cloudCategory,operation:'upsert',payload:{schemaVersion:1,kind:'category',projectCloudId:pc,name:text(column.n||column.name,300),description:'Legacy Kanban column',color:text(column.c,32),legacyBoardColumn:true,icon:text(column.ic,64)}});
    for(const card of column.t||[]){
     assert(card&&typeof card==='object'&&!Array.isArray(card)&&id(card.id),'rv1_board_card_invalid');
     const cloudTask=await identityMap.resolve(accountId,'task','legacy-board-task:'+String(localProjectId)+':'+String(column.id)+':'+String(card.id));
     records.push({entityType:'task',entityId:cloudTask,operation:'upsert',payload:{schemaVersion:1,kind:'task',title:text(card.t||card.title,1000),projectCloudId:pc,categoryCloudId:cloudCategory,priority:text(card.pr,24),scheduledDate:null,completed:!!card.done,repeat:'none',notes:text(card.n||card.notes,4000),legacyBoardColumn:true,legacyDateLabel:text(card.d,40)}});
    }
   }
  }
  for(const t of tasks){
   const projectId=t.p==null||t.p===''?null:String(t.p),projectIdCloud=projectId?projectCloud.get(projectId)||null:null;
   const catCloudId=projectId&&t.cat?categoryCloud.get(projectId+'::'+String(t.cat))||null:null;
   const cloud=await identityMap.resolve(accountId,'task',t.id);
   let scheduledDate=null;if(t.day!==null&&t.day!==undefined){assert(Number.isSafeInteger(Number(snapshot.d0)),'rv1_day_anchor_missing');scheduledDate=day(Number(snapshot.d0)+Number(t.day));}
   const overrides=[];if(t.dm&&typeof t.dm==='object'&&!Array.isArray(t.dm)){for(const [k,v] of Object.entries(t.dm)){const ordinal=Number(k);if(Number.isSafeInteger(ordinal))overrides.push({date:day(ordinal),done:!!v});}}
   records.push({entityType:'task',entityId:cloud,operation:'upsert',payload:{schemaVersion:1,kind:'task',title:text(t.t,1000),projectCloudId:projectIdCloud,categoryCloudId:catCloudId,priority:text(t.pr,24),scheduledDate,time:text(t.tm,100),startTime:text(t.st,40),endTime:text(t.en,40),completed:!!t.done,repeat:text(t.rep,100),notes:text(t.n,4000),recurrenceOverrides:overrides}});
  }
  for(const n of Array.isArray(snapshot.nts)?snapshot.nts:[]){
   if(!n||!id(n.id))continue;const cloud=await identityMap.resolve(accountId,'note',n.id);
   records.push({entityType:'note',entityId:cloud,operation:'upsert',payload:{schemaVersion:1,kind:'note',title:text(n.t,1000),body:text(n.b,10000),color:text(n.c,32)}});
  }
  return records;
 }
 root.RavandRv1Codec=Object.freeze({version:1,extract});
})(window);
