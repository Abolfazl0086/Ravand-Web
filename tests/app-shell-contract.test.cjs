const fs=require('node:fs');const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('assets/js/00-application.js','utf8'),nav=fs.readFileSync('assets/js/features/navigation.js','utf8'),search=fs.readFileSync('assets/js/features/search.js','utf8'),css=fs.readFileSync('assets/css/modern-ui.css','utf8'),sw=fs.readFileSync('sw.js','utf8');
assert.match(app,/window\.RavandApp\s*=\s*\{/);assert.match(app,/navigate\(view\)/);assert.match(app,/search\(query\)/);assert.match(app,/function syncSidebar\(/);
assert.match(nav,/RavandShell/);assert.match(nav,/ctrlKey\|\|event\.metaKey/);assert.match(nav,/event\.key\.toLowerCase\(\)==='n'/);
assert.match(search,/role','listbox/);assert.match(search,/ArrowDown/);assert.match(search,/Escape/);assert.match(search,/aria-selected/);assert.match(search,/window\.RavandSearch/);
assert.match(css,/aside\.cl\{width:76px/);assert.match(css, /\.nav-backdrop/);assert.match(css,/focus-visible/);assert.match(css,/prefers-reduced-motion/);
assert.match(sw,/features\/navigation\.js/);assert.match(sw,/features\/search\.js/);assert.match(sw,/modern-ui\.css/);assert.doesNotMatch(sw,/03-locale\.js|04-responsive-layout\.js/);
assert.match(html,/aria-label="ناوبری اصلی"/);assert.match(html,/app-context/);assert.match(html,/nav-backdrop/);
console.log('app shell/navigation/search contracts passed');