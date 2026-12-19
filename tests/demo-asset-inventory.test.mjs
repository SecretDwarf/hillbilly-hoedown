import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const url=relative=>new URL(relative,import.meta.url);
const text=readFileSync(url('../docs/first-demo-asset-inventory.md'),'utf8');
const rows=[...text.matchAll(/^\| `(AS-[A-Z]+)` \| ([^|]+) \| \[source\]\(\.\.\/(dist\/art-prototype\/[^)]+)\) \| `(\w+)` \|/gm)];

test('asset inventory covers core families with unique IDs and live source exports',async()=>{
 assert.equal(rows.length,38);
 assert.equal(new Set(rows.map(r=>r[1])).size,rows.length);
 for(const family of ['Player','Animal','Terrain','Vegetation','Prop','Vehicle'])assert.ok(rows.some(r=>r[2].trim()===family),family);
 for(const [,id,,file,symbol] of rows){
  const module=await import(url('../'+file));
  assert.equal(typeof module[symbol],'function',id+' refers to a missing export');
 }
});

test('the handoff example cites known candidates and placement guides still exist',()=>{
 const known=new Set(rows.map(r=>r[1]));
 const instructions=text.split('## Reference candidates in each handoff')[1];
 assert.ok(instructions.includes('Existing candidates:'));
 for(const [id] of [...instructions.matchAll(/AS-[A-Z]+/g)])if(id!=='AS-ID')assert.ok(known.has(id),id);
 for(const [,file] of text.matchAll(/\[[^\]]+\]\(([\w-]+\.md)\)/g))assert.ok(existsSync(url('../docs/'+file)),file);
});
