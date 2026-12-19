import test from 'node:test';
import assert from 'node:assert/strict';
import {applyFoxInput,createFoxInputState} from '../dist/art-prototype/fox-hen-house/round-input.mjs';
import {canWalkFoxRound} from '../dist/art-prototype/fox-hen-house/venue.mjs';

const action={kind:'grab',targetId:'hen-1'};
const fox=position=>({role:'fox',position});
const open=state=>applyFoxInput(state,fox([2.4,-1.13]),{kind:'breach',targetId:'fox-gap'});

test('an eligible Fox pickup attaches one hen and makes repeats and a second pickup no-ops',()=>{
 const initial=createFoxInputState();
 const openState=open(initial);
 const from=[2.4,-1.13],near=[2.4,-2.08];
 assert.ok(canWalkFoxRound(from,near,openState));
 const held=applyFoxInput(openState,fox(near),action);
 assert.notStrictEqual(held,openState);
 assert.deepEqual(held.hens[0],{id:'hen-1',carrier:'fox',position:null});
 assert.deepEqual(openState.hens[0],{id:'hen-1',carrier:null,position:[2.4,-2.3]});
 assert.strictEqual(held.hens[1],openState.hens[1]);
 assert.strictEqual(applyFoxInput(held,fox(near),action),held);
 assert.strictEqual(applyFoxInput(held,fox([.9,-2.48]),{...action,targetId:'hen-2'}),held);
 assert.equal(held.hens.length,initial.hens.length);
 assert.equal(held.hens.filter(h=>h.carrier==='fox').length,1);
});

test('a closed fence, wrong role, range, or an unknown hen cannot attach anything',()=>{
 const state=createFoxInputState(),opened=open(state);
 const acrossFence=fox([2.4,-1.39]); // close enough, but separated by the gate
 assert.strictEqual(applyFoxInput(state,acrossFence,action),state);
 assert.notStrictEqual(applyFoxInput(opened,acrossFence,action),opened);
 assert.strictEqual(applyFoxInput(opened,fox([-.4,-2.3]),action),opened);
 assert.strictEqual(applyFoxInput(opened,{role:'defender',position:[2.4,-2.1]},action),opened);
 assert.strictEqual(applyFoxInput(opened,fox([2.4,-2.1]),{...action,targetId:'missing'}),opened);
 assert.strictEqual(applyFoxInput(opened,fox([NaN,0]),action),opened);
});
