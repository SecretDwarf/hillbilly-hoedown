import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {homeVenueRoutes} from '../dist/art-prototype/travel/home-venue-routes.mjs';
const doc=name=>readFileSync(new URL('../docs/'+name,import.meta.url),'utf8');
const ids=(text,re)=>[...text.matchAll(re)].map(m=>m[1]);
const inventory=new Set(ids(doc('first-demo-asset-inventory.md'),/^\| `(AS-[A-Z]+)` \|/gm));
const routeRows=[...doc('first-demo-ranch-districts.md').matchAll(/^\| ([^|]+) \| [^|]+ \| ([^|]+) \| `(G\d\d)` \|/gm)];
const rows=doc('first-demo-venue-art-reuse.md').split(/\r?\n/).filter(line=>/^\| `/.test(line))
 .map(line=>line.split('|').slice(1,-1).map(cell=>cell.trim()));
const gameRows=rows.filter(([id])=>/^`G\d\d`$/.test(id));
const sharedRows=rows.filter(row=>!gameRows.includes(row));

test('there is exactly one reuse decision for each canonical game and shared demo venue',()=>{
 assert.equal(routeRows.length,44);
 assert.deepEqual(gameRows.map(r=>[r[0],r[1],r[2]]),routeRows.map(m=>['`'+m[3]+'`',m[2].trim(),m[1].trim()]).sort((a,b)=>a[0].localeCompare(b[0])));
 const expected=[...homeVenueRoutes().map(venue=>venue.id),'course-workshop','supper-spot'].map(id=>'`'+id+'`').sort();
 assert.deepEqual(sharedRows.map(r=>r[0]).sort(),expected);
 assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);
});

test('each venue cites real assets and new-art candidates carry a specific fit-check gate',()=>{
 const gaps=[];
 for(const row of rows){
  const isGame=gameRows.includes(row),[candidate,decision,approach,gate]=row.slice(isGame?3:2);
  assert.ok(candidate&&approach&&gate,row[0]);
  const refs=ids(candidate,/`(AS-[A-Z]+)`/g);
  assert.ok(refs.length>=2,row[0]);
  for(const id of refs)assert.ok(inventory.has(id),row[0]+' '+id);
  assert.ok(['Reuse','Adapt','Gap candidate'].includes(decision),row[0]);
  if(decision==='Gap candidate'){
   assert.match(gate,/\b(if|only if)\b/i);
   assert.match(gate,/\b(sled|ribbon|instrument)\b/i);
   gaps.push(row[0]);
  }
 }
 assert.deepEqual(gaps,['`G27`','`G33`','`G39`']);
 assert.match(doc('first-demo-handoffs.md'),/first-demo-venue-art-reuse\.md/);
});
