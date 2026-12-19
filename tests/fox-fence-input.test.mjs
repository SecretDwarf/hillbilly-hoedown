import test from 'node:test';
import assert from 'node:assert/strict';
import {canWalkFoxRound,venue} from '../dist/art-prototype/fox-hen-house/venue.mjs';
import {applyFoxInput,createFoxInputState} from '../dist/art-prototype/fox-hen-house/round-input.mjs';

const breach={kind:'breach',targetId:'fox-gap'};
const near={role:'fox',position:[2.4,-1.13]};
const across=[2.4,-2.3];
const walk=(from,to,state)=>canWalkFoxRound(from,to,state);

test('a legal in-range breach makes only the tagged panel traversable',()=>{
 const state=createFoxInputState();
 const besideCoop=[2.4,3.4];
 assert.equal(walk(venue.seats.fox.position,besideCoop,state),true);
 assert.equal(walk(besideCoop,near.position,state),true);
 assert.equal(venue.fence.filter(panel=>panel.tagged).length,1);
 assert.equal(walk(near.position,across,state),false);
 const opened=applyFoxInput(state,near,breach);
 assert.deepEqual(opened,{openGap:'fox-gap'});
 assert.deepEqual(state,{openGap:null});
 assert.equal(walk(near.position,across,opened),true);
 assert.equal(walk([-2,-1.13],[-2,-2.3],opened),false);
 assert.equal(walk([3.4,-1.13],[3.4,-2.3],opened),false);
 assert.equal(walk(near.position,[-1,-2.3],opened),false);
 assert.strictEqual(applyFoxInput(opened,near,breach),opened);
});

test('wrong panel, wrong role, range, or collision never opens the gap',()=>{
 const state=createFoxInputState();
 for(const [actor,action] of [
  [near,{...breach,targetId:'right-fence'}],
  [{...near,role:'defender'},breach],
  [{...near,position:[2.4,.2]},breach],
  [{...near,position:[2.4,-1.7]},breach],
  [{...near,position:[NaN,-1.13]},breach],
  [near,{...breach,kind:'grab'}]
 ]) assert.strictEqual(applyFoxInput(state,actor,action),state);
 assert.equal(walk([3.4,-1.13],[3.4,-2.3],{openGap:'right-fence'}),false);
 assert.equal(walk(near.position,across,state),false);
});
