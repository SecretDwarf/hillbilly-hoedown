import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const report=JSON.parse(readFileSync(new URL('../docs/first-demo-windows-smoke-status.json',import.meta.url),'utf8'));
const replay=readFileSync(new URL('../docs/'+report.replay,import.meta.url),'utf8');
test('pass, fail and unverified are disjoint and refer to the same pinned build',()=>{
 const ids=[...report.pass,...report.fail,...report.unverified].map(check=>check.id);
 assert.equal(new Set(ids).size,ids.length);
 assert.match(report.build,/^[a-f0-9]{40}$/);
 assert.ok(replay.includes(report.build));
 assert.match(replay,/228 tests, 228 passed, 0 failed/);
 assert.equal(report.fail.length,0);
 assert.deepEqual(report.pass.map(check=>check.id),['windows-node-suite','localhost-http']);
 assert.ok(report.pass.every(check=>check.evidence?.length>0));
});
test('automated checks cannot count as browser or physical Wi-Fi evidence',()=>{
 for(const id of ['desktop-browser-visual','landscape-browser-visual','physical-phone-wifi']){
  assert.ok(report.unverified.some(check=>check.id===id&&check.reason?.length>0));
  assert.equal(report.pass.some(check=>check.id===id),false);
 }
});
