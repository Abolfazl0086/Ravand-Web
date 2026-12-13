const fs=require('node:fs');const assert=require('node:assert/strict');
const sw=fs.readFileSync('sw.js','utf8'),manifest=JSON.parse(fs.readFileSync('version.json','utf8')),html=fs.readFileSync('index.html','utf8');
assert.match(sw,/ravand-web-shell-v1-83/);assert.match(sw,/cache:\s*'reload'/);assert.match(sw,/html\?|js|json/);assert.match(sw,/caches\.delete\(n\)/);
assert.equal(manifest.version,83);assert.equal(manifest.name,'4.40');assert.equal(manifest.channel,'web');assert.ok(html.includes('ravand-version" content="83'));assert.ok(html.includes('ravand-version-name" content="4.40'));
console.log('web release/cache invariants passed');
