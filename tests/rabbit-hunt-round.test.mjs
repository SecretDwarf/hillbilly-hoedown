import test from 'node:test';
import assert from 'node:assert/strict';
import {applyRabbitHuntInput,createRabbitHuntRound,rabbitHuntCarriedPose,RABBIT_HUNT_TAKE_RANGE} from '../dist/art-prototype/rabbit-hunt/round.mjs';
import {venue,canWalkRabbitHunt} from '../dist/art-prototype/rabbit-hunt/venue.mjs';

const action={type:'take',carrotId:'row-carrot'};
// Position-only fixtures isolate the reach checks from the movement tests.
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

const move=(state,dx,dy)=>applyRabbitHuntInput(state,'rabbit',{type:'move',dx,dy});
function carryFromSpawn(){
  let state=createRabbitHuntRound();
  assert.equal(rabbitHuntCarriedPose(state),null);
  for(let i=0;i<3;i++)state=move(state,1,0);
  for(let i=0;i<7;i++)state=move(state,0,-1);
  const taken=applyRabbitHuntInput(state,'rabbit',action);
  assert.notEqual(taken,state);
  return taken;
}

test('the same carrot tracks position and facing through row movement from the authored spawn',()=>{
  const taken=carryFromSpawn();
  const initial=rabbitHuntCarriedPose(taken);
  let state=taken;
  for(const [dx,dy] of [[0,1],[0,1],[1,1],[1,0],[-1,0]]){
    const next=move(state,dx,dy);
    assert.notEqual(next,state);
    const pose=rabbitHuntCarriedPose(next);
    const [x,y]=next.actors.rabbit.position;
    assert.equal(pose.objectId,'row-carrot');
    assert.equal(next.held,taken.held,'movement preserves ownership without copying it');
    assert.equal(next.actors.farmer,taken.actors.farmer);
    assert.deepEqual(next.row,[]);
    assert.ok(Math.abs(pose.position[0]-x-.16*dx/Math.hypot(dx,dy))<1e-9);
    assert.ok(Math.abs(pose.position[1]-y-.16*dy/Math.hypot(dx,dy))<1e-9);
    assert.ok(Math.hypot(x-state.actors.rabbit.position[0],y-state.actors.rabbit.position[1])<=.24+1e-9);
    state=next;
  }
  assert.deepEqual(rabbitHuntCarriedPose(taken),initial,'old pose stays unchanged');
});

test('blocked and invalid moves keep the same carrot attached without moving or turning',()=>{
  let state=carryFromSpawn();
  for(let i=0;i<4;i++){
    const next=move(state,-1,0);
    assert.notEqual(next,state);
    state=next;
  }
  assert.equal(move(state,-1,0),state,'cannot walk into the bed clearance');
  for(const [dx,dy] of [[NaN,0],[0,Infinity],[4,0],[0,0],['1',0]])
    assert.equal(move(state,dx,dy),state);
  assert.equal(applyRabbitHuntInput(state,'spectator',{type:'move',dx:1,dy:0}),state);
  assert.equal(rabbitHuntCarriedPose(state).objectId,'row-carrot');
});

test('the authored burrow banks exactly the carried carrot via ordinary moves and drop',()=>{
  let state=carryFromSpawn();
  const drop={type:'drop'};
  assert.equal(applyRabbitHuntInput(state,'rabbit',{...drop,position:venue.burrow}),state,
    'sending the burrow coordinates cannot bypass physical reach');
  for(let i=0;i<18;i++)state=move(state,0,-1);
  for(let i=0;i<25;i++)state=move(state,-1,0);
  assert.equal(applyRabbitHuntInput(state,'rabbit',drop),state,'just beyond the burrow radius');
  assert.deepEqual(state.banked,[]);
  assert.equal(rabbitHuntCarriedPose(state).objectId,'row-carrot','a missed drop does not destroy cargo');

  state=move(state,-1,0);
  assert.equal(applyRabbitHuntInput(state,'farmer',drop),state);
  assert.equal(applyRabbitHuntInput(state,'rabbit',{...drop,carrotId:'wrong'}),state);
  const delivered=applyRabbitHuntInput(state,'rabbit',drop);
  assert.notEqual(delivered,state);
  assert.deepEqual(delivered.banked,[{objectId:'row-carrot',position:venue.burrow}]);
  assert.deepEqual(delivered.held,[]);
  assert.deepEqual(delivered.row,[]);
  assert.equal(rabbitHuntCarriedPose(delivered),null);
  assert.deepEqual(state.banked,[],'a successful drop does not mutate the prior state');
  assert.equal(applyRabbitHuntInput(delivered,'rabbit',drop),delivered,'repeating the action cannot bank again');
  assert.equal(applyRabbitHuntInput(delivered,'rabbit',action),delivered,'banked carrots cannot be taken as row carrots');
  assert.deepEqual(createRabbitHuntRound().banked,[],'the next round starts clean');
});

test('a real farmer tag drops rather than banks, and the original loose carrot is retrievable',()=>{
  const tag={type:'tag'};
  let state=carryFromSpawn();
  assert.equal(applyRabbitHuntInput(state,'farmer',tag),state,'farmer is still at spawn');
  for(const [dx,dy,count] of [[-1,0,2],[0,-1,6]]){
    for(let i=0;i<count;i++){
      const next=applyRabbitHuntInput(state,'farmer',{type:'move',dx,dy});
      assert.notEqual(next,state);
      state=next;
    }
  }
  assert.equal(applyRabbitHuntInput(state,'rabbit',tag),state);
  const dropped=applyRabbitHuntInput(state,'farmer',tag);
  assert.notEqual(dropped,state);
  assert.deepEqual(dropped.loose,[{id:'row-carrot',position:state.actors.rabbit.position}]);
  assert.deepEqual(dropped.row,[]);
  assert.deepEqual(dropped.held,[]);
  assert.equal(dropped.banked,state.banked);
  assert.equal(rabbitHuntCarriedPose(dropped),null);
  assert.equal(applyRabbitHuntInput(dropped,'farmer',tag),dropped,'no second drop when empty');
  assert.equal(applyRabbitHuntInput(dropped,'farmer',action),dropped);
  const recovered=applyRabbitHuntInput(dropped,'rabbit',action);
  assert.deepEqual(recovered.loose,[]);
  assert.equal(rabbitHuntCarriedPose(recovered).objectId,'row-carrot');
  assert.equal(recovered.banked,state.banked);
  assert.equal(applyRabbitHuntInput(recovered,'rabbit',action),recovered);
});

test('tag cannot reach through the garden bed even when the seats are close',()=>{
  const state=carryFromSpawn();
  const rabbit=rabbitAt(state,[1.42,2.26]);
  const blocked={...rabbit,actors:{...rabbit.actors,farmer:{position:[1,2.50]}}};
  assert.equal(canWalkRabbitHunt(blocked.actors.farmer.position,blocked.actors.rabbit.position),false);
  assert.equal(applyRabbitHuntInput(blocked,'farmer',{type:'tag'}),blocked);
});
