import test from 'node:test';
import assert from 'node:assert/strict';
import {createGoosePresence} from '../dist/art-prototype/goose/presence.mjs';
import {gooseMesh} from '../dist/art-prototype/goose/goose.js';
import {LOBBY_POINTS, lobbyBlocked} from '../dist/art-prototype/lobby/lobby.js';

test('full walk and turns clear every lobby interaction, including bill reach', () => {
  const sample = createGoosePresence();
  const poses = new Map();
  let radius = 0;
  function check(pose) {
    const [x,y] = pose.origin;
    assert.ok(x >= -8.55 && x <= -7.85 && y === -1.4);
    assert.equal(lobbyBlocked(x,y), false);
    poses.set(pose.meshArgs.join(), pose.meshArgs);
    return x;
  }
  const xs = Array.from({length:600}, () => check(sample(1/60,[0,0])));
  assert.equal(Math.max(...xs), -7.85);
  assert.equal(Math.min(...xs.slice(180)), -8.55);
  for (let i=0;i<150;i++) check(sample(1/60,[-8,-4.65]));
  check(sample(0,[0,0],{reducedMotion:true}));
  assert.equal(poses.size, 16);
  for (const args of poses.values()) {
    const {data} = gooseMesh(...args);
    assert.ok(data.every(Number.isFinite));
    for (let i=0;i<data.length;i+=6) radius = Math.max(radius, Math.hypot(data[i],data[i+1]));
  }
  // Closest point on the entire segment, independent of heading or frame rate.
  for (const {id,position:[x,y],range} of LOBBY_POINTS) {
    const closest = Math.max(-8.55, Math.min(-7.85,x));
    assert.ok(Math.hypot(x-closest,y+1.4) > range + radius, id);
  }
});

test('stops, faces the player and greets once until they leave', () => {
  const sample = createGoosePresence(), player = Object.freeze([-8,-4.65]);
  const frames = Array.from({length:180}, () => sample(1/60,player));
  const {origin:[x,y],angle} = frames.at(-1);
  assert.ok(frames.every(p => p.origin[0] === x));
  assert.ok(Math.cos(angle - Math.atan2(x-player[0],player[1]-y)) > .999);
  assert.equal(frames.filter((p,i) => p.caption && !frames[i-1]?.caption).length, 1);
  assert.ok(frames.some(p => p.caption === 'Honk!' && p.meshArgs[2] === Math.PI/2));
  assert.equal(frames.at(-1).meshArgs[1], 'idle');
  sample(.05,[0,0]);
  assert.equal(sample(.1,player).caption,'Honk!');
});

test('reduced motion holds the same silent peek at any distance', () => {
  const sample = createGoosePresence(), opts = {reducedMotion:true};
  const still = sample(0,[0,0],opts);
  assert.deepEqual(still.meshArgs,['white','honk',Math.PI/2]);
  assert.deepEqual(sample(10,[-8,-2],opts),still);
});
