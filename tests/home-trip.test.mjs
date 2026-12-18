import test from 'node:test';
import assert from 'node:assert/strict';
import {createShowcaseSession} from '../dist/art-prototype/showcase/session.mjs';
import {homeProgress,acceptHomeTrip,claimHomeSquare} from '../dist/art-prototype/homestead/progress.mjs';

function storage(){
 const m=new Map();
 return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
}
test('a real human catch and accepted completion return the first egg and one adjacent claim',()=>{
 const local=storage();let seq=0;const accepted=[];
 const s=createShowcaseSession({id:()=>String(++seq),onSoloComplete:proof=>accepted.push(acceptHomeTrip(proof,local))});
 s.enter('solo');s.ready('coop');s.start();
 for(let i=0;i<60&&!s.view().round.caught;i++){s.action();s.tick(1/60,[0,1]);}
 assert.ok(s.view().round.caught>=1);
 assert.equal(homeProgress(local).henRound,null);
 for(let i=0;i<650&&s.view().phase==='playing';i++)s.tick(.1);
 assert.deepEqual(accepted,['earned']);
 assert.equal(homeProgress(local).henRound,s.view().terminal.roundId);
 assert.equal(claimHomeSquare('north',local),'ineligible');
 assert.equal(claimHomeSquare('west',local),'claimed');
 assert.equal(claimHomeSquare('east',local),'ineligible');
 assert.equal(homeProgress(local).claimed,'west');
 assert.equal(acceptHomeTrip({mode:'solo',activity:'coop',event:s.view().terminal,humanCatches:1},local),'already-earned');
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
 assert.equal(acceptHomeTrip({mode:'solo',activity:'coop',event:s.view().terminal,humanCatches:1},bad),'unavailable');
});
