import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';

function start(mode){
 let next=0;
 const s=createShowcaseSession({id:()=>String(++next)});
 assert.equal(s.view().phase,'menu');assert.equal(s.start(),false);
 assert.equal(s.enter(mode),true);
 assert.equal(s.view().phase,mode==='watch'?'flyover':'ranch');
 assert.equal(s.ready(),true);assert.equal(s.start(),true);
 return s;
}
function finish(s){
 for(let i=0;i<650&&s.view().phase==='playing';i++)s.tick(.1);
 assert.equal(s.view().phase,'result');
}
test('live watch produces real engine results without adding a solo score',()=>{
 const s=start('watch');finish(s);
 assert.deepEqual(s.view().terminal.scores,{red:6,blue:6});
 assert.equal(s.view().recorded,0);
 s.back();assert.equal(s.view().phase,'flyover');
});
test('single human keeps their turn, can pause or cancel, and replay gets a fresh ID',()=>{
 const s=start('solo');assert.equal(s.view().round.owner,'human');
 const time=s.view().round.remaining;
 s.pause();s.tick(.1);assert.equal(s.view().round.remaining,time);
 s.pause();s.tick(.1);assert.ok(s.view().round.remaining<time);
 s.back();assert.equal(s.view().phase,'ranch');assert.equal(s.view().recorded,0);
 s.ready();s.start();finish(s);
 const one=s.view().terminal.roundId;assert.equal(s.view().recorded,1);
 s.start();finish(s);
 assert.notEqual(s.view().terminal.roundId,one);assert.equal(s.view().recorded,2);
 s.back();assert.equal(s.view().phase,'ranch');
 s.menu();assert.equal(s.view().phase,'menu');
});
