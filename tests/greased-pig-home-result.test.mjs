import test from 'node:test';
import assert from 'node:assert/strict';
import {armGreasedPigRanchTrial,openGreasedPigRanchTrial,readGreasedPigRanchResult} from '../dist/art-prototype/greased-pig/home-result.mjs';
import {recordHomeDeparture} from '../dist/art-prototype/travel/home-departure.mjs';
import {createGreasedPigSoloSession} from '../dist/art-prototype/greased-pig/solo-session.mjs';
import {plainRanchResults} from '../dist/art-prototype/homestead/plain-results.mjs';

const id='pig-test-trip',partyId='pig-test-party',roundId='pig-test-round';
function store(){
  const map=new Map();
  return {getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key),map};
}
function finished(){
  const game=createGreasedPigSoloSession({partyId,mintRoundId:()=>roundId,readyMs:0,random:()=>.25});
  game.ready();game.start();
  for(let i=0;i<240;i++){
    const {positions:{human},pig}=game.view().live,delta=pig.map((n,k)=>n-human[k]),distance=Math.hypot(...delta);
    if(distance<=.75)break;
    game.tick(80,{direction:delta.map(n=>n/distance)});
  }
  assert.ok(game.input('human',{kind:'grab'}));
  while(game.view().live.now<game.view().live.grip.showAt)game.tick(80);
  assert.ok(game.input('human',{kind:'shift',side:'left'}));
  assert.ok(game.input('human',{kind:'shift',side:'left'}));
  return game.view();
}

test('one real G02 terminal catch reaches the ranch ledger only for the armed trip and round',()=>{
  const session=store(),storage=store(),view=finished();
  assert.ok(recordHomeDeparture(id,'greased-pig',{x:1.45,y:.9,angle:.7},session));
  assert.equal(openGreasedPigRanchTrial(id,view.identity,session,storage),null);
  assert.ok(armGreasedPigRanchTrial(id,session));
  assert.equal(openGreasedPigRanchTrial('pig-wrong-trip',view.identity,session,storage),null);
  assert.equal(openGreasedPigRanchTrial(id,{...view.identity,activity:'G01'},session,storage),null);
  assert.equal(openGreasedPigRanchTrial(id,{...view.identity,humanRole:null},session,storage),null);
  const accept=openGreasedPigRanchTrial(id,view.identity,session,storage);
  assert.equal(openGreasedPigRanchTrial(id,view.identity,session,storage),null);
  assert.equal(accept({...view,identity:{...view.identity,roundId:'pig-wrong-round'}}),'ineligible');
  assert.equal(accept({...view,identity:{...view.identity,partyId:'pig-wrong-party'}}),'ineligible');
  assert.equal(accept({...view,phase:'cancelled'}),'ineligible');
  assert.equal(storage.map.size,0);
  assert.equal(accept(view),'recorded');
  assert.equal(accept(view),'ineligible');
  assert.equal(storage.map.size,1);
  assert.deepEqual(readGreasedPigRanchResult(storage),{version:1,activity:'G02',roundId,catches:1});
  assert.deepEqual(plainRanchResults(storage),['Greased Pig: 1 confirmed catch.']);
});

test('a terminal score without confirmed human catch evidence does not write ranch progress',()=>{
  const session=store(),storage=store(),view=finished();
  recordHomeDeparture(id,'greased-pig',{x:1.45,y:.9,angle:.7},session);
  armGreasedPigRanchTrial(id,session);
  const accept=openGreasedPigRanchTrial(id,view.identity,session,storage);
  assert.equal(accept({...view,live:{...view.live,catchLedger:[]}}),'ineligible');
  assert.equal(accept(view),'ineligible');
  assert.equal(storage.map.size,0);
});
