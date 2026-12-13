const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),site=path.join(root,'_site'),deployWorkflow=fs.readFileSync(path.join(root,'.github','workflows','pages-deploy.yml'),'utf8');
test('Pages package is self-contained and excludes repository internals',()=>{
 const output=cp.execFileSync(process.execPath,[path.join(root,'scripts','build-pages.cjs')],{cwd:root,encoding:'utf8'});
 assert.match(output,/Pages artifact ready/);assert.match(deployWorkflow,/Check Pages configuration/);assert.match(deployWorkflow,/pages-check\.outputs\.enabled/);assert.match(deployWorkflow,/skipped safely/);
 for(const file of ['index.html','manifest.webmanifest','sw.js','version.json','.nojekyll','assets/css/app.css','assets/css/modern-ui.css','assets/js/features/dashboard.js','assets/js/features/projects.js','assets/js/features/tasks.js','assets/js/features/planner.js','assets/js/features/settings.js','assets/js/features/navigation.js','assets/js/features/search.js','assets/js/auth/auth-client.js'])assert.ok(fs.existsSync(path.join(site,file)),file+' missing from artifact');
 for(const excluded of ['docs','tests','supabase','.github','package.json'])assert.equal(fs.existsSync(path.join(site,excluded)),false,excluded+' should not be published');
 const version=JSON.parse(fs.readFileSync(path.join(site,'version.json'),'utf8'));assert.equal(version.channel,'web');assert.equal(version.version,81);
});
