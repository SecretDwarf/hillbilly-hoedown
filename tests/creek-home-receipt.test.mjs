import test from 'node:test';
import assert from 'node:assert/strict';
import {rewardProps} from '../dist/art-prototype/homestead-effects/reward-props.mjs';
import {openCreekPilot,creekGuide,installCreekPageExit} from '../dist/art-prototype/creek-venue/ferry-pilot.mjs';
import {armCreekTrip,takeCreekTrip,acceptCreekUnload,homeProgress,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';

function storage(){
 const map=new Map();
 return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
}
function dock(active){
 const p=openCreekPilot(active);
 p.load();p.load();p.launch();
 for(let i=0;i<600&&p.view().phase==='crossing';i++)p.tick(creekGuide(p.view()),1/60);
 assert.equal(p.view().phase,'docked');
 return p;
}
test('only explicit far-bank unload returns one result matching the active Home trip',()=>{
 const session=storage(),local=storage();
 assert.equal(armCreekTrip('creek-1',session),true);
 const active=takeCreekTrip(session);
 assert.equal(takeCreekTrip(session),null);
 const p=dock(active);
 assert.equal(p.view().cargo,2);
 assert.equal(p.view().delivered,0);
 assert.equal(homeProgress(local).creekMelons,0);
 assert.deepEqual(rewardProps('melon',homeProgress(local).creekMelons),[]);
 const receipt=p.unload();
 assert.equal(p.unload(),undefined);
 assert.equal(acceptCreekUnload({...active,roundId:'other'},receipt,local),'ineligible');
 assert.equal(acceptCreekUnload({...active,activity:'hay'},receipt,local),'ineligible');
 assert.equal(acceptCreekUnload(active,{...receipt,status:'cancelled'},local),'ineligible');
 assert.equal(acceptCreekUnload(active,receipt,local),'recorded');
 assert.equal(acceptCreekUnload(active,receipt,local),'already-recorded');
 assert.equal(homeProgress(local).creekMelons,2);
 const reopened=storage();
 reopened.setItem('hillbilly:home-trip:v1',local.getItem('hillbilly:home-trip:v1'));
 const melons=rewardProps('melon',homeProgress(reopened).creekMelons);
 assert.equal(melons.length,2);
 assert.notDeepEqual(melons[0].position,melons[1].position);
 assert.equal(pendingHomeSquares(homeProgress(local)),0);
});
test('practice and cancelled or blocked runs cannot write a home reward',()=>{
 const local=storage(),active={mode:'solo',activity:'pond',roundId:'valid'};
 assert.equal(dock(null).unload(),undefined);
 const aborted=dock(active);
 aborted.cancel();assert.equal(aborted.unload(),undefined);
 const receipt=dock(active).unload();
 assert.equal(acceptCreekUnload({...active,mode:'watch'},receipt,local),'ineligible');
 assert.equal(acceptCreekUnload(active,receipt,{getItem:()=>null,setItem(){throw Error('blocked');}}),'unavailable');
 assert.equal(homeProgress(local).creekMelons,0);
});
test('saving a Creek receipt migrates a V2 save without changing its other rewards and claims',()=>{
 const local=storage();
 local.setItem('hillbilly:home-trip:v1',JSON.stringify({
  version:2,henRound:'hen',hayRound:'hay',hayBales:12,claims:['west','east']
 }));
 const active={mode:'solo',activity:'pond',roundId:'new'};
 assert.equal(acceptCreekUnload(active,dock(active).unload(),local),'recorded');
 assert.deepEqual(homeProgress(local),{version:3,henRound:'hen',hayRound:'hay',hayBales:12,
  creekRound:'new',creekMelons:2,claims:['west','east']});
});

test('pagehide cancels the active docked round before clearing the trip; returning cannot unload',()=>{
 const page=new EventTarget(),local=storage();
 let active={mode:'solo',activity:'pond',roundId:'exited'};
 let current=dock(active);
 installCreekPageExit(page,()=>current,()=>{
  assert.notEqual(current.view().phase,'docked');
  active=null;
 });
 page.dispatchEvent(new Event('pagehide'));
 assert.equal(active,null);
 assert.equal(current.view().phase,'cancelled');
 assert.equal(current.unload(),undefined);
 assert.equal(homeProgress(local).creekMelons,0);
 current=dock({mode:'solo',activity:'pond',roundId:'completed'});
 assert.equal(current.unload().delivered,2);
 page.dispatchEvent(new Event('pagehide'));
 assert.equal(current.view().phase,'result');
 assert.equal(current.view().delivered,2);
});

test('Creek preview practice unloads two real melons without writing a ranch save',()=>{
 const session=storage(),local=storage(),key='hillbilly:home-trip:v1';
 const before=JSON.stringify({version:3,henRound:'hen',hayRound:'hay',hayBales:12,
  creekRound:'previous',creekMelons:1,claims:['west','east']});
 local.setItem(key,before);
 let writes=0;
 const counted={getItem:local.getItem,setItem(k,v){writes++;local.setItem(k,v);}};
 const active=takeCreekTrip(session);
 assert.equal(active,null);
 const run=dock(active);
 assert.equal(run.unload(),undefined);
 assert.equal(run.view().delivered,2);
 assert.equal(local.getItem(key),before);
 assert.equal(acceptCreekUnload(active,undefined,counted),'ineligible');
 assert.equal(writes,0);
 assert.equal(local.getItem(key),before);
});
