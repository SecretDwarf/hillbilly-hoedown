import test from 'node:test';
import assert from 'node:assert/strict';
import {applyRabbitHuntInput,createRabbitHuntRound,RABBIT_HUNT_TAKE_RANGE} from '../dist/art-prototype/rabbit-hunt/round.mjs';
import {venue,canWalkRabbitHunt} from '../dist/art-prototype/rabbit-hunt/venue.mjs';

const action={type:'take',carrotId:'row-carrot'};
// Movement belongs to the next ticket. Author only the seat position for
// this action's reach fixtures, not ownership or the take outcome.
const rabbitAt=(state,position)=>({...state,actors:{...state.actors,
  rabbit:{...state.actors.rabbit,position}}});

test('a legal take depletes exactly one row carrot and keeps the same identity in one hand',()=>{
  const start=createRabbitHuntRound();
  assert.deepEqual(start.row,[{id:'row-carrot',position:venue.objective}]);
  assert.deepEqual(start.actors.rabbit,venue.seats.rabbit);
  assert.deepEqual(start.held,[]);
  const other=Object.freeze({id:'next-carrot',position:[2.4,.9]});
  const near={...rabbitAt(start,[2.4,1]),row:[...start.row,other]};
  const taken=applyRabbitHuntInput(near,'rabbit',action);
  assert.equal(taken.row.length,near.row.length-1);
  assert.deepEqual(taken.row,[other]);
  assert.deepEqual(taken.held,[{actorId:'rabbit',objectId:'row-carrot'}]);
  assert.equal(near.row.length,2);
  assert.deepEqual(near.held,[]);
  assert.equal(applyRabbitHuntInput(taken,'rabbit',action),taken,'no duplicate take');
  assert.equal(applyRabbitHuntInput(taken,'rabbit',{...action,carrotId:other.id}),taken,'hands are full');
  assert.deepEqual(createRabbitHuntRound(),start,'restart starts with one available carrot again');
});

test('a take cannot claim another role, an unknown carrot, a long reach or a reach through a bed',()=>{
  const base=createRabbitHuntRound();
  assert.equal(applyRabbitHuntInput(base,'rabbit',action),base);
  const near=rabbitAt(base,[2.4,1]);
  for(const role of ['farmer','spectator',undefined])assert.equal(applyRabbitHuntInput(near,role,action),near);
  for(const input of [{type:'take',carrotId:'missing'},{type:'drop',carrotId:'row-carrot'},null])
    assert.equal(applyRabbitHuntInput(near,'rabbit',input),near);
  const from=[1.42,2.26],target=[1,2.50];
  assert.ok(Math.hypot(from[0]-target[0],from[1]-target[1])<RABBIT_HUNT_TAKE_RANGE);
  assert.ok(canWalkRabbitHunt(from)&&canWalkRabbitHunt(target));
  assert.equal(canWalkRabbitHunt(from,target),false);
  const blocked={...rabbitAt(base,from),row:[{id:'row-carrot',position:target}]};
  assert.equal(applyRabbitHuntInput(blocked,'rabbit',action),blocked);
});
