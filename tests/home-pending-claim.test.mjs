import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {acceptHomeTrip,homeProgress,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';
import {OWNED_TILES_KEY} from '../dist/art-prototype/homestead/owned-tiles.mjs';

test('H09.01 pilot evidence: first qualified Buck the Hay result creates exactly one pending claim',()=>{
 const map=new Map(),writes=[],outcomes=[];
 const storage={getItem:key=>map.get(key)??null,setItem(key,raw){writes.push(key);map.set(key,raw);}};
 let id=0;
 const session=createShowcaseSession({id:()=>String(++id),onSoloComplete:proof=>outcomes.push(acceptHomeTrip(proof,storage))});
 assert.equal(pendingHomeSquares(homeProgress(storage)),0);
 assert.equal(session.enter('solo'),true);
 assert.equal(session.ready('hay',{source:'official'}),true);
 assert.equal(session.start(),true);
 for(let i=0;i<2701&&session.view().phase==='playing';i++){
  const round=session.view().round;
  if(round.owner==='human'&&(round.phase!=='flight'||round.canCatch))session.action();
  session.tick(1/60);
 }
 assert.equal(session.view().phase,'result');
 assert.equal(session.view().terminal.stacked,12);
 assert.deepEqual(outcomes,['earned']);
 const progress=homeProgress(storage);
 assert.equal(progress.hayRound,session.view().terminal.roundId);
 assert.equal(pendingHomeSquares(progress),1);
 assert.deepEqual(progress.claims,[]);
 assert.equal(storage.getItem(OWNED_TILES_KEY),null);
 assert.deepEqual(writes,['hillbilly:home-trip:v1']);
});
