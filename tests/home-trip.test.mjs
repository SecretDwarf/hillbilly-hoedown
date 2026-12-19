import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {homeProgress,homeEggCount,acceptHomeTrip,claimHomeSquare} from '../dist/art-prototype/homestead/progress.mjs';

function storage(){
 const m=new Map();
 return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
}
test('a real human catch and accepted completion return the first egg and one adjacent claim',()=>{
 const local=storage();let seq=0;const accepted=[];
 const s=createShowcaseSession({id:()=>String(++seq),onSoloComplete:proof=>accepted.push(acceptHomeTrip(proof,local))});
 s.enter('solo');s.ready('coop',{source:'official'});s.start();
 for(let i=0;i<60&&!s.view().round.caught;i++){s.action();s.tick(1/60,[0,1]);}
 assert.ok(s.view().round.caught>=1);
 assert.equal(homeProgress(local).henRound,null);
 for(let i=0;i<650&&s.view().phase==='playing';i++)s.tick(.1);
 assert.deepEqual(accepted,['earned']);
 assert.equal(homeProgress(local).henRound,s.view().terminal.roundId);
 assert.equal(homeEggCount(homeProgress(local)),1);
 assert.equal(claimHomeSquare('north',local),'ineligible');
 assert.equal(claimHomeSquare('west',local),'claimed');
 assert.equal(claimHomeSquare('east',local),'ineligible');
 assert.equal(homeProgress(local).claims[0],'west');
 assert.equal(acceptHomeTrip({mode:'solo',source:'official',activity:'coop',event:s.view().terminal,humanCatches:1},local),'already-earned');
});
test('watch, cancelled, idle and failed storage cannot fabricate a square',()=>{
 const local=storage();const out=[];let seq=0;
 const s=createShowcaseSession({id:()=>String(++seq),onSoloComplete:p=>out.push(acceptHomeTrip(p,local))});
 s.enter('watch');s.ready();s.start();for(let i=0;i<650&&s.view().phase==='playing';i++)s.tick(.1);
 s.menu();s.enter('solo');s.ready();s.start();s.back();
 assert.deepEqual(out,[]);
 s.ready();s.start();for(let i=0;i<650&&s.view().phase==='playing';i++)s.tick(.1);
 assert.deepEqual(out,['ineligible']);
 assert.equal(homeProgress(local).henRound,null);assert.equal(claimHomeSquare('east',local),'ineligible');
 const bad={getItem:()=>null,setItem(){throw Error('blocked');}};
 assert.equal(acceptHomeTrip({mode:'solo',source:'official',activity:'coop',event:s.view().terminal,humanCatches:1},bad),'unavailable');
});

test('a qualified Hay trip earns a second adjoining square, separate from the hen',()=>{
 const local=storage();let seq=0;const accepted=[];
 const s=createShowcaseSession({id:()=>String(++seq),onSoloComplete:proof=>accepted.push([acceptHomeTrip(proof,local),proof])});
 s.enter('solo');s.ready('coop',{source:'official'});s.start();
 for(let i=0;i<60&&!s.view().round.caught;i++){s.action();s.tick(1/60,[0,1]);}
 for(let i=0;i<650&&s.view().phase==='playing';i++)s.tick(.1);
 assert.equal(claimHomeSquare('west',local),'claimed');
 s.back();s.ready('hay',{source:'official'});s.start();
 for(let i=0;i<2701&&s.view().phase==='playing';i++){
  const r=s.view().round;
  if(r.owner==='human'&&(r.phase!=='flight'||r.canCatch))s.action();
  s.tick(1/60);
 }
 assert.equal(s.view().phase,'result');
 assert.deepEqual(accepted.map(x=>x[0]),['earned','earned']);
 assert.deepEqual(accepted[1][1].humanHay,{tossed:true,stacked:true});
 assert.equal(homeProgress(local).hayBales,12);
 assert.equal(claimHomeSquare('east',local),'claimed');
 assert.deepEqual(homeProgress(local).claims,['west','east']);
 assert.equal(acceptHomeTrip(accepted[1][1],local),'already-earned');
 assert.equal(claimHomeSquare('east',local),'ineligible');
});
test('legacy claims remain valid and partial Hay cannot earn land',()=>{
 const local=storage();
 local.setItem('hillbilly:home-trip:v1',JSON.stringify({version:1,henRound:'old-hen',claimed:'east'}));
 assert.deepEqual(homeProgress(local).claims,['east']);
 const partial={mode:'solo',source:'official',activity:'hay',event:{status:'timeout',roundId:'partial',stacked:7},humanHay:{tossed:true,stacked:false}};
 assert.equal(acceptHomeTrip(partial,local),'partial');
 assert.equal(homeProgress(local).hayBales,7);
 assert.equal(acceptHomeTrip(partial,local),'no-change');
 assert.equal(acceptHomeTrip({...partial,mode:'watch'},local),'ineligible');
 assert.equal(claimHomeSquare('west',local),'ineligible');
 assert.deepEqual(homeProgress(local).claims,['east']);
});

test('R09.01: the basket uses accepted human catches, not farmhand or team scores',()=>{
 const local=storage();
 const receipt={mode:'solo',source:'official',activity:'coop',humanCatches:6,
  event:{status:'completed',roundId:'hens',result:{complete:true},scores:{red:6,blue:6}}};
 assert.equal(acceptHomeTrip({...receipt,confirmedCounts:{henCaught:0}},local),'ineligible');
 assert.equal(homeEggCount(homeProgress(local)),0);
 assert.equal(local.getItem('hillbilly:home-trip:v1'),null);
 assert.equal(acceptHomeTrip({...receipt,confirmedCounts:{henCaught:7}},local),'ineligible');
 assert.equal(acceptHomeTrip({...receipt,humanCatches:3,confirmedCounts:{henCaught:3}},local),'earned');
 assert.equal(homeEggCount(homeProgress(local)),3);
 assert.equal(acceptHomeTrip({...receipt,confirmedCounts:{henCaught:6}},local),'already-earned');
 assert.equal(homeEggCount(homeProgress(local)),3);
 assert.equal(acceptHomeTrip({mode:'solo',source:'official',activity:'hay',humanHay:{tossed:true,stacked:false},
  event:{status:'timeout',roundId:'hay',stacked:2}},local),'partial');
 assert.equal(homeEggCount(homeProgress(local)),3);
 const reopened=storage();
 reopened.setItem('hillbilly:home-trip:v1',local.getItem('hillbilly:home-trip:v1'));
 assert.equal(homeEggCount(homeProgress(reopened)),3);
 assert.equal(homeEggCount({henRound:'legacy'}),1);
});
