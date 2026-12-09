import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const catalog=JSON.parse(readFileSync('src/data/catalog.json','utf8'));
assert.equal(catalog.length,46,'must provide 46 exhibits');
assert.equal(new Set(catalog.map(e=>e.id)).size,46,'exhibit IDs must be unique');
const counts=Object.fromEntries(['math','physics','finance','daily'].map(h=>[h,catalog.filter(e=>e.hall===h).length]));
assert.deepEqual(counts,{math:12,physics:12,finance:11,daily:11});
const engine=readFileSync('src/engine.js','utf8');
const ids=[...engine.matchAll(/'([^']+)':\s*\(/g)].map(m=>m[1]);
for(const exhibit of catalog){assert.ok(ids.includes(exhibit.renderer),`${exhibit.id} has renderer`);assert.ok(exhibit.description.length<100,`${exhibit.id} note under 100 chars`);for(const x of exhibit.controls){assert.ok(x.min<x.max);assert.ok(x.value>=x.min&&x.value<=x.max);assert.ok(x.step>0)}const modulePath=resolve('src/exhibits',exhibit.hall,`${exhibit.id}.js`);assert.ok(existsSync(modulePath),`${exhibit.id} has module`);assert.match(readFileSync(modulePath,'utf8'),/export default Object\.freeze/)}
const routes=JSON.parse(readFileSync('public/manus-routes.json','utf8'));assert.ok(routes.patterns.includes('/exhibit/:id'));assert.equal(routes.exhibits.length,46);
const offlineAssets=readFileSync('index.html','utf8')+readFileSync('src/styles.css','utf8');assert.doesNotMatch(offlineAssets,/https:\/\/fonts\.(googleapis|gstatic)\.com/i);
console.log('PASS — 46 unique modules; all 4 halls covered; renderer registrations, notes, controls and routes valid; local-only fonts.');
