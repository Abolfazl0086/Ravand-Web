const fs=require('node:fs');const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),manifest=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8')),ota=fs.readFileSync('assets/js/01-integration.js','utf8');
assert.equal(fs.existsSync('app.html'),false,'Android OTA shell must not be in the Web repository');
assert.doesNotMatch(html,/github\.io\/Ravand\//);assert.doesNotMatch(html,/raw\.githubusercontent\.com\/Abolfazl0086\/Ravand\/main\//);
assert.match(html,/\.\/assets\/css\/app\.css\?v=75/);assert.match(html,/\.\/assets\/js\/ravand-auth\.js\?v=75/);assert.doesNotMatch(html,/<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/i);
assert.match(sw,/ravand-web-shell-v1-75/);assert.doesNotMatch(sw,/\.\/app\.html/);assert.ok(manifest.icons[0].src.startsWith('./assets/icons/'));
assert.doesNotMatch(ota,/github\.io\/Ravand\//);assert.doesNotMatch(ota,/raw\.githubusercontent\.com\/Abolfazl0086\/Ravand\/main\//);assert.match(ota,/github\.io\/Ravand-Web\//);assert.equal(fs.existsSync('assets/js/ravand-core.js'),false,'unused legacy core duplicate should not ship');
const shell=(sw.match(/const APP_SHELL = \[([^\]]+)\]/)||[])[1];assert.ok(shell,'Service Worker APP_SHELL missing');for(const m of shell.matchAll(/'([^']+)'/g)){const path=m[1].replace(/^\.\//,'');if(path&&path!=='./')assert.ok(fs.existsSync(path),`APP_SHELL path missing: ${path}`)}
for(const p of ['./assets/css/app.css','./assets/icons/ravand-192.png','./assets/js/00-application.js','./assets/js/01-integration.js','./assets/js/ravand-auth.js'])assert.ok(fs.existsSync(p),p+' missing');
console.log('web/android repository boundary checks passed');
