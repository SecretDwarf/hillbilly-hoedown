import test from 'node:test';
import assert from 'node:assert/strict';
import {newFerryRound,ferryRoundTick,landings} from '../dist/field-games/ferry.js';
test('solo practice starts with five aboard and has a finite crossing with no rivals',()=>{
 const s=newFerryRound('practice');
 assert.equal(s.cargo,5);assert.equal(s.rivals.length,0);assert.equal(s.finished,undefined);
 for(let i=0;i<1200&&!s.done;i++)ferryRoundTick(s,0,1/120);
 assert.equal(s.done,true);assert.equal(s.y,landings.finish);
 assert.ok(s.cargo>0&&s.cargo<=5);assert.match(s.note,/Docked/);
});
test('race presets still launch their original rival boats',()=>{
 assert.equal(newFerryRound('lanes').rivals.length,1);
 assert.equal(newFerryRound('river').rivals.length,2);
});
