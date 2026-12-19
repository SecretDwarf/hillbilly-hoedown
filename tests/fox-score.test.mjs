import test from 'node:test';
import assert from 'node:assert/strict';
import {applyFoxInput,createFoxInputState} from '../dist/art-prototype/fox-hen-house/round-input.mjs';
import {foxScore} from '../dist/art-prototype/fox-hen-house/score.mjs';
import {canWalkFoxRound,venue} from '../dist/art-prototype/fox-hen-house/venue.mjs';

const fox=position=>({role:'fox',position});
const defender=position=>({role:'defender',position});

test('only real destinations count: the Fox steals one hen while the defender saves another',()=>{
 let state=createFoxInputState();
 assert.deepEqual(foxScore(state),{saved:0,stolen:0});
 state=applyFoxInput(state,fox([2.4,-1.13]),{kind:'breach',targetId:'fox-gap'});
 state=applyFoxInput(state,fox([2.4,-2.1]),{kind:'grab',targetId:'hen-1'});
 assert.deepEqual(foxScore(state),{saved:0,stolen:0});
 const outside=applyFoxInput(state,fox([1.01,-2.55]),{kind:'release',targetId:'fox-den'});
 assert.strictEqual(outside,state);
 assert.ok(canWalkFoxRound([2.4,-2.1],[.05,-2.55],state));
 state=applyFoxInput(state,fox([.05,-2.55]),{kind:'release',targetId:'fox-den'});
 assert.deepEqual(foxScore(state),{saved:0,stolen:1});
 state=applyFoxInput(state,defender([.8,-2.34]),{kind:'gather',targetId:'hen-2'});
 assert.deepEqual(foxScore(state),{saved:0,stolen:1});
 state=applyFoxInput(state,defender([2.4,2.5]),{kind:'release',targetId:'safe-pen'});
 assert.deepEqual(foxScore(state),{saved:1,stolen:1});
 assert.deepEqual(foxScore({hens:[...state.hens,...state.hens]}),{saved:1,stolen:1});
});

test('a claimed result without an exact destination or unique consistent ID scores nothing',()=>{
 const id='hen-1';
 const saved={id,carrier:null,secured:true,penSlot:0,position:venue.safePen.slots[0]};
 const stolen={id,carrier:null,stolen:true,denSlot:0,position:venue.foxDen.slots[0]};
 for(const hens of [
  [{...saved,position:[1.9,2.35]}],
  [{...stolen,carrier:'fox'}],
  [{...saved,id:'made-up'}],
  [{...saved,stolen:true}],
  [saved,stolen],
  [stolen,saved,saved]
 ])assert.deepEqual(foxScore({hens}),{saved:0,stolen:0});
});
