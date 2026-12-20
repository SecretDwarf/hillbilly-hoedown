import test from 'node:test';
import assert from 'node:assert/strict';
import {createRabbitHuntInput} from '../dist/art-prototype/rabbit-hunt/round-input.mjs';
import {countRabbitHuntStashedCarrots as count,rabbitHuntOppositeRole} from '../dist/art-prototype/rabbit-hunt/score.mjs';
import {venue} from '../dist/art-prototype/rabbit-hunt/venue.mjs';

test('only a confirmed burrow stash counts: pickup, a farmer tag, recovery and a near miss do not',()=>{
  const sim=createRabbitHuntInput();
  const human='rabbit',bot=rabbitHuntOppositeRole(human);
  const interact=()=>sim.input(human,{type:'interact'});
  function walk(role,dx,dy,steps){
    for(let i=0;i<steps;i++)assert.equal(sim.input(role,{type:'move',dx,dy}),true);
  }
  assert.equal(count(sim.snapshot()),0);
  walk(human,1,0,3);
  walk(human,0,-1,7);
  assert.equal(interact(),true);
  assert.equal(count(sim.snapshot()),0,'a carried carrot does not count');
  walk(bot,-1,0,2);
  walk(bot,0,-1,6);
  assert.equal(sim.input(bot,{type:'tag'}),true);
  assert.equal(sim.snapshot().loose[0].id,'row-carrot');
  assert.equal(count(sim.snapshot()),0,'a loose carrot does not count');
  assert.equal(interact(),true);
  walk(human,0,-1,18);
  walk(human,-1,0,25);
  assert.equal(interact(),false);
  const nearMiss=sim.snapshot();
  assert.equal(count(nearMiss),0,'outside the burrow is not a stash');
  walk(human,-1,0,1);
  assert.equal(interact(),true);
  const accepted=sim.snapshot();
  assert.equal(count(accepted),1);
  assert.equal(interact(),false,'an empty hand cannot submit a second stash');
  assert.equal(count(sim.snapshot()),1);
  assert.equal(count(nearMiss),0,'reading the score never mutates older snapshots');
});

test('a duplicate receipt or one outside the burrow cannot add score; the bot seat is opposite',()=>{
  const valid={objectId:'row-carrot',position:venue.burrow};
  const nearMiss={objectId:'other-carrot',position:[venue.burrow[0]+.02,venue.burrow[1]]};
  assert.equal(count({banked:[valid,valid,nearMiss,null,{position:venue.burrow}]}),1);
  assert.equal(rabbitHuntOppositeRole('rabbit'),'farmer');
  assert.equal(rabbitHuntOppositeRole('farmer'),'rabbit');
  assert.equal(rabbitHuntOppositeRole('spectator'),null);
});
