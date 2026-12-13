const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {webcrypto}=require('node:crypto');
const {TextEncoder,TextDecoder}=require('node:util');

function load(){
 const window={};
 const context={window,crypto:webcrypto,btoa,atob,TextEncoder,TextDecoder,Uint8Array,ArrayBuffer,JSON,Error,Math};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','assets/js/security/e2ee-v1.js'),'utf8'),context);
 return {window,context};
}

test('encrypted mutation wire blob round-trips through strict sync decoder with AAD intact',async()=>{
 const {window,context}=load();
 const original=window.RavandE2EEv1,created=await original.createDek();
 const accountId='acct-test',epoch=2;
 window.RavandE2EEv1={...original,loadAccountDek:async(a,e)=>a===accountId&&e===epoch?created.key:null};
 window.RavandSync={};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','assets/js/sync/e2ee-sync.js'),'utf8'),context);
 const adapter=window.RavandE2EESync;
 const payload={title:'wire compatibility',completed:false,revisionMarker:7};
 const mutation=await adapter.encryptMutation({accountId,epoch,entityType:'task',entityId:'cloud-task-uuid',operation:'upsert',expectedRevision:0,mutationId:'mutation-1',payload});
 const change={...mutation,revision:1,account_id:accountId};
 const decoded=await adapter.decryptChange(accountId,change);
 assert.deepEqual(JSON.parse(JSON.stringify(decoded.decryptedPayload)),payload);
 await assert.rejects(adapter.decryptChange('another-account',change));
 created.rawForWrapping.fill(0);
});

test('wire encoding is compact nonce||ciphertext and not JSON envelope bytes',()=>{
 const source=fs.readFileSync(path.join(__dirname,'..','assets/js/sync/encrypted-outbox.js'),'utf8');
 assert.match(source,/function pack\(envelope\)/);
 assert.match(source,/bytes\.set\(nonce\);bytes\.set\(cipher,nonce\.length\)/);
 assert.match(source,/encryptedPayloadBase64=pack\(encrypted\)/);
 assert.doesNotMatch(source,/encryptedPayloadBase64=b64\(enc\.encode\(JSON\.stringify\(encrypted\)\)\)/);
});
