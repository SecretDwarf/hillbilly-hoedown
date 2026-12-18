import test from 'node:test';
import assert from 'node:assert/strict';
import {barnStart,boards,barnTick,barnBucket,paintBoards,refill} from '../dist/field-games/yard-games.js';
test('guided Barn Painting uses the named three-row pattern and can finish without a time limit',()=>{
 const s=barnStart('guided',()=>{throw Error('should not roll a random pattern');});
 assert.deepEqual(s.stencil,[...Array(6).fill(0),...Array(6).fill(1),...Array(6).fill(2)]);
 barnTick(s,0,0,80);assert.equal(s.done,false);
 for(const [i,[x,row]] of boards.entries()){
  if(i%6===0){[s.x,s.y]=barnBucket;refill(s);}
  s.x=x;s.y=1;s.row=row;s.color=row;
  paintBoards(s);
 }
 assert.equal(s.done,true);assert.equal(s.painted.filter(Boolean).length,18);
});
test('wrong colors remain correctable and the timed option still stops',()=>{
 const guide=barnStart('guided');
 guide.x=-2.5;guide.y=1;guide.color=1;
 paintBoards(guide);assert.equal(guide.painted[0],false);assert.equal(guide.coat,6);
 guide.color=0;paintBoards(guide);assert.equal(guide.painted[0],true);
 const timed=barnStart('timed',()=>0);barnTick(timed,0,0,40);assert.equal(timed.done,true);
});
