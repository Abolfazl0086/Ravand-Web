const fs=require('node:fs');const assert=require('node:assert/strict');
const src=fs.readFileSync('assets/js/sync/apply-journal.js','utf8');
assert.match(src,/VERSION=5/);assert.match(src,/sync-apply-journal/);assert.match(src,/sync-entity-revisions/);
assert.match(src,/byEntity'\)\.getAll\(rk\)/);assert.match(src,/pending\.find\(x=>x\.remoteRevision===remoteRevision\)/);assert.match(src,/revision_already_pending_conflict/);assert.match(src,/remoteRevision<=current/);assert.match(src,/status:'already-finalized'/);assert.match(src,/remoteRevision===current\+1/);assert.match(src,/status:'prepared'/);assert.match(src,/status==='local-applied'/);
assert.match(src,/rs\.put\([\s\S]*revision:row\.remoteRevision/);assert.match(src,/j\.delete\(applyId\)/);assert.match(src,/existing\.entityType===entityType/);assert.match(src,/existing\.ciphertext===ciphertext/);
assert.match(src,/ciphertext/);assert.ok(src.includes("accountId+':\\uffff'"));assert.doesNotMatch(src,/accountId\+':\\\\uffff'/);assert.match(src,/rows\.sort\(\(a,b\)=>\(a\.createdAt\|\|0\)-\(b\.createdAt\|\|0\)/);assert.doesNotMatch(src,/localStorage\.(?:getItem|setItem|removeItem)/);
for(const f of ['sync/encrypted-outbox.js','sync/cloud-identity-map.js'])assert.match(fs.readFileSync(require('node:path').join(__dirname,'..','assets','js',f),'utf8'),/VERSION=5/);
console.log('sync apply journal static invariants passed');
