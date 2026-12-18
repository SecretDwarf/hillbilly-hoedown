import test from 'node:test';
import assert from 'node:assert/strict';
import {henCue} from '../dist/art-prototype/ambient/hen-cues.mjs';
import {chickenMesh} from '../dist/art-prototype/chicken/chicken.js';
import {createRoundup, beginRoundup, catchHen} from '../dist/art-prototype/lobby/roundup.js';

const round = Object.freeze(beginRoundup(createRoundup()));
const hen = Object.freeze(round.hens[0]);
const near = Object.freeze([hen.x, hen.y]);
const far = [hen.x + 1.5, hen.y];

test('only a confirmed catch removes the hen, even at zero distance', () => {
  assert.equal(henCue(round, hen, far).cue, 'idle');
  assert.equal(henCue(round, hen, near).cue, 'startled');
  const caught = catchHen(round, near);
  assert.deepEqual(henCue(caught, caught.hens[0], near), {cue:'caught', meshArgs:null});
  assert.equal(hen.caught, false);
  assert.equal(round.caught, 0);
});

test('peck and flap animate existing meshes with the original color rotation', () => {
  for (const h of round.hens.slice(0, 3)) {
    const color = ['white','brown','speckled'][h.id];
    for (const [pos, action] of [[null,'peck'], [[h.x,h.y],'flap']]) {
      const poses = [0, .1, .2, .3, .5, .8, 1].map(elapsed => {
        const {meshArgs} = henCue({...round, elapsed}, h, pos);
        assert.deepEqual(meshArgs.slice(0,2), [color,action]);
        return chickenMesh(...meshArgs);
      });
      assert.ok(poses.every(p => p.triangles === poses[0].triangles && p.data.every(Number.isFinite)));
      assert.ok(poses.some(p => p.data.some((v,i) => v !== poses[0].data[i])));
    }
  }
});

test('reduced motion keeps distinct static poses and handoff ends the alert', () => {
  const fixed = pos => henCue(round, hen, pos, {reducedMotion:true});
  assert.deepEqual(fixed(far).meshArgs, ['white','idle',0]);
  assert.deepEqual(fixed(near).meshArgs, ['white','flap',Math.PI/2]);
  assert.deepEqual(fixed(near), henCue({...round, elapsed:7}, hen, near, {reducedMotion:true}));
  assert.deepEqual(henCue({...round, phase:'handoff'}, hen, near), fixed(far));
});
