const fs=require('node:fs');const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),manifest=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8')),ota=fs.readFileSync('assets/js/core/compatibility-integration.js','utf8');
assert.equal(fs.existsSync('app.html'),false,'Android OTA shell must not be in the Web repository');
assert.doesNotMatch(html,/github\.io\/Ravand\//);assert.doesNotMatch(html,/raw\.githubusercontent\.com\/Abolfazl0086\/Ravand\/main\//);
assert.match(html,/\.\/assets\/css\/app\.css\?v=82/);assert.match(html,/\.\/assets\/js\/auth\/auth-client\.js\?v=82/);assert.doesNotMatch(html,/<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/i);
assert.match(sw,/ravand-web-shell-v1-82/);assert.doesNotMatch(sw,/\.\/app\.html/);assert.ok(manifest.icons[0].src.startsWith('./assets/icons/'));
assert.doesNotMatch(ota,/github\.io\/Ravand\//);assert.doesNotMatch(ota,/raw\.githubusercontent\.com\/Abolfazl0086\/Ravand\/main\//);assert.match(ota,/github\.io\/Ravand-Web\//);assert.equal(fs.existsSync('assets/js/ravand-core.js'),false,'unused legacy core duplicate should not ship');
const shell=(sw.match(/const APP_SHELL = \[([^\]]+)\]/)||[])[1];assert.ok(shell,'Service Worker APP_SHELL missing');for(const m of shell.matchAll(/'([^']+)'/g)){const path=m[1].replace(/^\.\//,'');if(path&&path!=='./')assert.ok(fs.existsSync(path),`APP_SHELL path missing: ${path}`)}
for(const p of ['./assets/css/app.css','./assets/icons/ravand-192.png','./assets/js/core/runtime.js','./assets/js/core/compatibility-integration.js','./assets/js/auth/auth-client.js'])assert.ok(fs.existsSync(p),p+' missing');
assert.ok(html.includes('modern-ui.css?v=82'));
assert.equal((html.match(/id="gs"/g)||[]).length,1,'global search input ID must be unique');
assert.ok(html.includes('features/navigation.js?v=82'));assert.ok(html.includes('features/search.js?v=82'));assert.ok(html.includes('sync/cloud-identity-map.js?v=82'));assert.ok(html.includes('sync/encrypted-outbox.js?v=82'));assert.ok(html.includes('sync/rv1-codec-v1.js?v=82'));assert.ok(html.includes('sync/apply-journal.js?v=82'));
assert.ok(!html.includes('03-locale.js')&&!html.includes('04-responsive-layout.js'));assert.ok(!html.includes('onclick="toggleSearch(event)"'));
assert.ok(sw.includes('features/navigation.js')&&sw.includes('features/search.js')&&sw.includes('modern-ui.css'));assert.ok(!sw.includes('03-locale.js')&&!sw.includes('04-responsive-layout.js'));
assert.ok(html.includes('features/dashboard.js?v=82')&&html.includes('features/projects.js?v=82'));assert.ok(html.includes('features/tasks.js?v=82'));for(const p of ['./assets/css/modern-ui.css','./assets/js/features/dashboard.js','./assets/js/features/projects.js','./assets/js/features/tasks.js','./assets/js/features/planner.js','./assets/js/features/settings.js','./assets/js/features/navigation.js','./assets/js/features/search.js','./assets/js/sync/cloud-identity-map.js','./assets/js/sync/encrypted-outbox.js','./assets/js/sync/rv1-codec-v1.js','./assets/js/sync/apply-journal.js'])assert.ok(fs.existsSync(p),p+' missing');
console.log('web/android repository boundary checks passed');
