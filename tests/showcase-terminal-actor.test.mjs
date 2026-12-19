import test from 'node:test';
import assert from 'node:assert/strict';
import {createHenRound} from '../dist/art-prototype/bots/hen-roundup.mjs';
import {createHayRound} from '../dist/art-prototype/bots/hay-relay.mjs';
import {matchesShowcaseTerminal} from '../dist/art-prototype/showcase/session.mjs';

for(const [create,activity,seat] of [[createHenRound,'coop',0],[createHayRound,'hay',1]]) {
 test(activity+' terminal callback must match its active activity and human seat',()=>{
  const ids={partyId:'party',roundId:'round'};
  const active={...ids,activity,humanSeat:seat};
  let pair;
  create({...ids,humanSeat:seat,onTerminal:(...args)=>{pair=args;}}).cancel();
  const [event,actor]=pair;
  assert.deepEqual(actor,{activity,humanSeat:seat});
  assert.equal(Object.isFrozen(actor),true);
  assert.equal(matchesShowcaseTerminal(active,event,actor),true);
  assert.equal(matchesShowcaseTerminal(active,event,{...actor,activity:activity==='hay'?'coop':'hay'}),false);
  assert.equal(matchesShowcaseTerminal(active,event,{...actor,humanSeat:seat+1}),false);
  assert.equal(matchesShowcaseTerminal(active,event,{...actor,humanSeat:null}),false);
  assert.equal(matchesShowcaseTerminal(active,event,{activity}),false);
  assert.equal(matchesShowcaseTerminal(active,{...event,roundId:'prior'},actor),false);
  assert.equal(matchesShowcaseTerminal(active,{...event,partyId:'other'},actor),false);
  assert.equal(matchesShowcaseTerminal(null,event,actor),false);
  create({...ids,humanSeat:null,onTerminal:(...args)=>{pair=args;}}).cancel();
  assert.equal(matchesShowcaseTerminal({...active,humanSeat:null},...pair),true);
  assert.equal(matchesShowcaseTerminal(active,...pair),false);
 });
}
