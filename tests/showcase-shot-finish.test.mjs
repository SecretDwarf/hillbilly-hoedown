import test from 'node:test';
import assert from 'node:assert/strict';
import {createHayRound} from '../dist/art-prototype/bots/hay-relay.mjs';
import {createHenRound} from '../dist/art-prototype/bots/hen-roundup.mjs';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {projectActionPoint} from '../dist/art-prototype/showcase/action-framing.mjs';
import {showcaseShot} from '../dist/art-prototype/showcase/showcase-shot.mjs';

for(const [activity,createRound,status] of [
 ['hay',createHayRound,'completed'],
 ['hay',createHayRound,'timeout'],
 ['coop',createHenRound,'completed']
]){
 test(activity+' camera changes across the real '+status+' frame cannot deliver another result',()=>{
  let id=0;
  const deliveries=[],records=[];
  const session=createShowcaseSession({
   id:()=>String(++id),
   onSoloComplete:record=>records.push(record),
   makeRound:(actual,{onTerminal,...options})=>{
    assert.equal(actual,activity);
    return createRound({...options,onTerminal:(event,actor)=>{
     deliveries.push(event);
     onTerminal(event,actor);
    }});
   }
  });
  const shot=(view,aspect,flyTime=0)=>showcaseShot(view,{
   farmPosition:[0,0],watchTarget:activity,flyTime,still:aspect<1,aspect
  });
  assert.ok(session.enter('solo'));
  assert.ok(session.ready(activity));
  assert.ok(session.start());
  let prior;
  for(let frame=0;frame<12000&&session.view().phase==='playing';frame++){
   prior=session.view();
   if(activity==='hay'&&status==='completed'&&prior.round.owner==='human'&&(prior.round.phase!=='flight'||prior.round.canCatch)){
    session.action();
   }
   shot(prior,frame%2===0?.26:1.8);
   session.tick(1/60);
  }
  const result=session.view(),snapshot=structuredClone(result);
  assert.equal(prior.phase,'playing');
  assert.equal(result.phase,'result');
  assert.equal(result.terminal.status,status);
  const viewportPoint=aspect=>{
   const camera=shot(result,aspect);
   const [x,y,z]=camera.target;
   return projectActionPoint([x+1,y,z],{...camera,aspect});
  };
  assert.notDeepEqual(viewportPoint(1),viewportPoint(1.8),'the WebGL projection really changes framing');
  for(let i=0;i<180;i++){
   shot(session.view(),i%2===0?1:1.8, i*4);
   session.tick(1/60);
   assert.deepEqual(session.view(),snapshot);
  }
  assert.deepEqual(deliveries,[result.terminal]);
  assert.deepEqual(records.map(record=>record.event),[result.terminal]);
  assert.equal(session.view().recorded,1);
 });
}
