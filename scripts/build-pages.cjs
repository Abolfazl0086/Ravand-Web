#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),site=path.join(root,'_site');
const required=['index.html','manifest.webmanifest','sw.js','version.json'];
fs.rmSync(site,{recursive:true,force:true});fs.mkdirSync(site,{recursive:true});
for(const file of required){const source=path.join(root,file);if(!fs.existsSync(source))throw new Error('Missing required web entry: '+file);fs.copyFileSync(source,path.join(site,file))}
const assets=path.join(root,'assets');if(!fs.existsSync(assets))throw new Error('assets directory missing');
fs.cpSync(assets,path.join(site,'assets'),{recursive:true});
fs.writeFileSync(path.join(site,'.nojekyll'),'');
const html=fs.readFileSync(path.join(site,'index.html'),'utf8'),sw=fs.readFileSync(path.join(site,'sw.js'),'utf8'),version=JSON.parse(fs.readFileSync(path.join(site,'version.json'),'utf8'));
const shell=(sw.match(/const APP_SHELL\s*=\s*\[([^\]]+)\]/)||[])[1];if(!shell)throw new Error('Service Worker APP_SHELL could not be parsed');
for(const match of shell.matchAll(/'([^']+)'/g)){const rel=match[1].split('?')[0];if(rel==='./')continue;const local=path.resolve(site,rel.replace(/^\.\//,''));if(!local.startsWith(site+path.sep)||!fs.existsSync(local))throw new Error('Missing precached path in publishing artifact: '+rel)}
for(const match of html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)){const rel=match[1].split('?')[0],local=path.resolve(site,rel.replace(/^\.\//,''));if(!fs.existsSync(local))throw new Error('Missing HTML asset in publishing artifact: '+rel)}
for(const excluded of ['docs','tests','supabase','.github','package.json'])if(fs.existsSync(path.join(site,excluded)))throw new Error('Non-runtime repository content leaked into Pages bundle: '+excluded);
if(version.channel!=='web')throw new Error('Publishing bundle version channel must be web');
console.log('Pages artifact ready: version '+version.name+' / '+version.version+'; runtime-only files copied; precache paths verified.');
