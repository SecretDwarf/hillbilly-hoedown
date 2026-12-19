import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {HAY_TICK_SECONDS} from '../dist/art-prototype/bots/hay-relay.mjs';
import {acceptHomeTrip,homeProgress,hayHomeTrace,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';
import {rewardProps} from '../dist/art-prototype/homestead-effects/reward-props.mjs';

test('R09.02: an official Hay timeout displays seven stacked bales, not the bale in hand or a completed relay',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 let id=0;
 const completed=[];
 const session=createShowcaseSession({id:()=>String(++id),onSoloComplete:proof=>
  completed.push([proof,acceptHomeTrip(proof,storage)])});
 assert.ok(session.enter('solo')&&session.ready('hay',{source:'official'})&&session.start());
 for(let i=0;i<2701&&session.view().phase==='playing';i++){
  const r=session.view().round;
  if(r.stacked===7&&r.phase==='carrying'&&r.owner==='human')break;
  if(r.owner==='human'&&(r.phase!=='flight'||r.canCatch))session.action();
  session.tick(HAY_TICK_SECONDS);
 }
 assert.equal(session.view().round.stacked,7);
 assert.equal(session.view().round.phase,'carrying');
 assert.equal(homeProgress(storage).hayBales,0);
 for(let i=0;i<2701&&session.view().phase==='playing';i++)session.tick(HAY_TICK_SECONDS);
 assert.equal(completed.length,1);
 const [[receipt,status]]=completed;
 assert.equal(receipt.event.status,'timeout');
 assert.equal(receipt.event.stacked,7);
 assert.equal(status,'partial');
 const state=homeProgress(storage);
 assert.equal(state.hayBales,7);
 assert.deepEqual(hayHomeTrace(state),{status:'partial',visibleBales:7,message:'Partial hay load: 7 of 12 bales stacked.'});
 assert.equal(state.hayRound,null);
 assert.equal(pendingHomeSquares(state),0);
 assert.equal(rewardProps('hay',state.hayBales).filter(p=>p.id==='hay').length,7);
 assert.equal(acceptHomeTrip(receipt,storage),'no-change');
 assert.equal(homeProgress(storage).hayBales,7);
});

test('R11.02: a partial or unverified load never gets the full display or lands',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const base={mode:'solo',source:'official',activity:'hay',humanHay:{tossed:true,stacked:true}};
 const send=(status,stacked)=>acceptHomeTrip({...base,event:{status,stacked,roundId:'hay-'+status}},storage);
 assert.equal(send('timeout',12),'ineligible');
 assert.equal(send('completed',11),'ineligible');
 assert.deepEqual(hayHomeTrace(homeProgress(storage)),{status:'none',visibleBales:0,message:''});
 assert.equal(send('timeout',11),'partial');
 assert.deepEqual(hayHomeTrace(homeProgress(storage)),{status:'partial',visibleBales:11,message:'Partial hay load: 11 of 12 bales stacked.'});
 assert.equal(pendingHomeSquares(homeProgress(storage)),0);
 const legacy=JSON.stringify({...homeProgress(storage),hayBales:12});
 storage.setItem('hillbilly:home-trip:v1',legacy);
 assert.deepEqual(hayHomeTrace(homeProgress(storage)),{status:'partial',visibleBales:11,message:'Hay relay completion unverified.'});
 assert.equal(storage.getItem('hillbilly:home-trip:v1'),legacy);
 assert.equal(send('completed',12),'earned');
 assert.deepEqual(hayHomeTrace(homeProgress(storage)),{status:'complete',visibleBales:12,message:'Hay relay complete: both wagons loaded.'});
 assert.equal(pendingHomeSquares(homeProgress(storage)),1);
});
