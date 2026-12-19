import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';

test('R01.01: replay always creates a fresh round ID, even with a repeating ID source',()=>{
 const ids=['party-test','repeat-id','repeat-id','repeat-id'];
 const s=createShowcaseSession({id:()=>ids.shift(),seed:17});
 assert.equal(s.start(),false);
 assert.equal(s.enter('watch'),true);
 assert.equal(s.ready('coop'),true);
 const results=[];
 for(let attempt=0;attempt<3;attempt++){
  assert.equal(s.start(),true);
  assert.equal(s.start(),false);
  for(let i=0;i<650&&s.view().phase==='playing';i++)s.tick(.1);
  assert.equal(s.view().phase,'result');
  assert.equal(s.view().terminal.partyId,'party-test');
  results.push(s.view().terminal.roundId);
 }
 assert.equal(results[0],'repeat-id');
 assert.equal(new Set(results).size,3);
});
test('a cancelled attempt cannot release its round ID back into the same session',()=>{
 const ids=['party-test','cancelled-id','cancelled-id'];
 const s=createShowcaseSession({id:()=>ids.shift(),seed:17});
 assert.equal(s.enter('watch'),true);
 assert.equal(s.ready('coop'),true);
 assert.equal(s.start(),true);
 s.back();
 assert.equal(s.ready('coop'),true);
 assert.equal(s.start(),true);
 for(let i=0;i<650&&s.view().phase==='playing';i++)s.tick(.1);
 assert.equal(s.view().phase,'result');
 assert.notEqual(s.view().terminal.roundId,'cancelled-id');
 assert.equal(s.view().terminal.partyId,'party-test');
});
