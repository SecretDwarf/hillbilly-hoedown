import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {acceptHomeTrip} from '../dist/art-prototype/homestead/progress.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';

for(const activity of ['coop','hay'])test('completed Watch '+activity+' leaves My Ranch storage untouched',()=>{
 // A legacy claim makes even an accidental progress read observable.
 const entries=new Map([
  ['hillbilly:home-trip:v1',JSON.stringify({version:1,henRound:'previous-hen',claimed:'west'})],
  [OWNED_TILES_KEY,JSON.stringify({version:1,claims:[]})]
 ]);
 const initial=[...entries],reads=[],writes=[],completions=[];
 const storage={
  getItem(key){reads.push(key);return entries.get(key)??null;},
  setItem(key,value){writes.push(key);entries.set(key,value);}
 };
 let id=0;
 const s=createShowcaseSession({
  id:()=>String(++id),
  onSoloComplete:proof=>{completions.push(proof);acceptHomeTrip(proof,storage);}
 });
 assert.ok(s.enter('watch'));
 assert.ok(s.ready(activity));
 assert.ok(s.start());
 assert.equal(s.view().round.owner,'bot');
 for(let i=0;i<650&&s.view().phase==='playing';i++)s.tick(.1);
 const result=s.view();
 assert.equal(result.phase,'result');
 assert.equal(result.terminal.status,'completed');
 if(activity==='coop')assert.deepEqual(result.terminal.scores,{red:6,blue:6});
 else assert.equal(result.terminal.stacked,12);
 assert.equal(result.recorded,0);
 assert.deepEqual(completions,[]);

 // Verify the independent persistence guard also rejects Watch before any migration,
 // even if a future caller accidentally forwards this result with Solo-style fields.
 assert.equal(acceptHomeTrip({
  mode:'watch',source:'official',activity,event:result.terminal,
  humanCatches:6,humanHay:{tossed:true,stacked:true}
 },storage),'ineligible');
 assert.deepEqual(reads,[]);
 assert.deepEqual(writes,[]);
 assert.deepEqual([...entries],initial);
});
