import test from 'node:test';
import assert from 'node:assert/strict';
import {applyFoxInput,createFoxInputState} from '../dist/art-prototype/fox-hen-house/round-input.mjs';
import {canWalkFoxRound} from '../dist/art-prototype/fox-hen-house/venue.mjs';

const fox=position=>({role:'fox',position});
const defender=position=>({role:'defender',position});
const shoo={kind:'shoo',targetId:'fox'};
const react=(state,guard,animal,action=shoo)=>applyFoxInput(state,guard,action,{fox:animal});
test('an in-reach defender shoos the Fox without altering the held hen or awarding a save',()=>{
 const clean=createFoxInputState();
 const open=applyFoxInput(clean,fox([2.4,-1.13]),{kind:'breach',targetId:'fox-gap'});
 const animal=fox([2.4,-2.08]),guard=defender([2.4,-1.52]);
 const carrying=applyFoxInput(open,animal,{kind:'grab',targetId:'hen-1'});
 assert.equal(carrying.hens[0].carrier,'fox');
 const after=react(carrying,guard,animal);
 assert.equal(after.foxReaction.kind,'retreat');
 assert.ok(after.foxReaction.position[1]<animal.position[1]);
 assert.ok(canWalkFoxRound(animal.position,after.foxReaction.position,carrying));
 assert.deepEqual({...after,foxReaction:null},carrying);
 assert.strictEqual(after.hens,carrying.hens);
 assert.deepEqual(animal.position,[2.4,-2.08]);
});
test('shoo cannot cross a closed fence, act from a distant role, or name a different target',()=>{
 const clean=createFoxInputState();
 for(const [guard,animal,action] of [
  [defender([2.4,-1.38]),fox([2.4,-2.04]),shoo],
  [defender([3.4,.7]),fox([2.4,-1.13]),shoo],
  [fox([2.4,.1]),fox([2.4,-.45]),shoo],
  [defender([2.4,.1]),fox([2.4,-.45]),{...shoo,targetId:'hen-1'}],
  [defender([2.4,.1]),null,shoo]
 ])assert.strictEqual(react(clean,guard,animal,action),clean);
});
test('a valid shoo still startles a boxed-in Fox without crossing a boundary',()=>{
 const state=createFoxInputState(),animal=fox([3.72,.8]);
 const after=react(state,defender([3.08,.8]),animal);
 assert.deepEqual(after.foxReaction,{kind:'startled',position:[3.72,.8]});
 assert.strictEqual(after.hens,state.hens);
 assert.ok(canWalkFoxRound(after.foxReaction.position));
});
