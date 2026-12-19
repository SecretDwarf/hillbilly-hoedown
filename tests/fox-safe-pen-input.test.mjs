import test from 'node:test';
import assert from 'node:assert/strict';
import {applyFoxInput,createFoxInputState} from '../dist/art-prototype/fox-hen-house/round-input.mjs';
import {canWalkFoxRound,venue} from '../dist/art-prototype/fox-hen-house/venue.mjs';

const defender=position=>({role:'defender',position});
const fox=position=>({role:'fox',position});
const release={kind:'release',targetId:'safe-pen'};
const gather=targetId=>({kind:'gather',targetId});
const atPen=[2.4,2.55];
const withGap=()=>applyFoxInput(createFoxInputState(),fox([2.4,-1.13]),{kind:'breach',targetId:'fox-gap'});

test('ordinary gather then release secures the same hen at a real authored safe pen slot',()=>{
 const open=withGap();
 const pickupPosition=[2.4,-2.1];
 const held=applyFoxInput(open,defender(pickupPosition),gather('hen-1'));
 assert.equal(held.hens[0].carrier,'defender');
 assert.equal(held.hens[0].position,null);
 assert.ok(canWalkFoxRound(pickupPosition,atPen,held));
 const safe=applyFoxInput(held,defender(atPen),release);
 assert.deepEqual(safe.hens[0],{id:'hen-1',carrier:null,secured:true,penSlot:0,position:venue.safePen.slots[0]});
 assert.ok(canWalkFoxRound(safe.hens[0].position));
 assert.strictEqual(safe.hens[1],open.hens[1]);
 assert.equal(safe.hens.length,open.hens.length);
 assert.strictEqual(applyFoxInput(safe,defender(atPen),release),safe);
 assert.strictEqual(applyFoxInput(safe,defender(atPen),gather('hen-1')),safe);
 assert.strictEqual(applyFoxInput(safe,fox(atPen),{kind:'grab',targetId:'hen-1'}),safe);
 assert.equal(held.hens[0].carrier,'defender');
});

test('outside the safe pen, wrong role or an empty carrier cannot release a hen as secured',()=>{
 const open=withGap();
 const held=applyFoxInput(open,defender([2.4,-2.1]),gather('hen-1'));
 assert.strictEqual(applyFoxInput(held,defender([2.4,1.89]),release),held);
 assert.strictEqual(applyFoxInput(held,defender(atPen),{...release,targetId:'other-pen'}),held);
 assert.strictEqual(applyFoxInput(held,fox(atPen),release),held);
 assert.strictEqual(applyFoxInput(open,defender(atPen),release),open);
 const first=applyFoxInput(held,defender(atPen),release);
 const more=applyFoxInput(first,defender([.8,-2.35]),gather('hen-2'));
 const second=applyFoxInput(more,defender(atPen),release);
 assert.equal(second.hens[0].penSlot,0);
 assert.equal(second.hens[1].penSlot,1);
 assert.notDeepEqual(second.hens[1].position,second.hens[0].position);
});
