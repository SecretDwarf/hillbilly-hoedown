import test from 'node:test';
import assert from 'node:assert/strict';
import {RANCH_STATION_ROUTE as route} from '../dist/art-prototype/lobby/ranch-station-route.mjs';
import {createLobby, lobbyBlocked, nearbyLobbyPoint, stepLobby} from '../dist/art-prototype/lobby/lobby.js';
import {pondLandingProps} from '../dist/art-prototype/fishing/fishing.js';

test('station order, scene coordinates and same-station returns', () => {
  assert.deepEqual(route.map(s => s.id), ['crossroads','coop','hay','pond']);
  assert.deepEqual(route[0].arrival, [...createLobby().position,0]);
  assert.deepEqual(route.at(-1).landmark, pondLandingProps().find(p => p.id === 'dock').position);
  for (const {id, landmark, via, arrival, returnAnchor} of route) {
    assert.deepEqual(returnAnchor, arrival);
    for (const point of [landmark,...via,arrival,returnAnchor]) {
      assert.equal(point.length, 3);
      assert.ok(point.every(Number.isFinite));
      assert.equal(point[2], 0);
      if (point === landmark) continue;
      assert.equal(lobbyBlocked(...point), false, String(point));
    }
    if (id !== 'crossroads') {
      assert.equal(nearbyLobbyPoint({position:returnAnchor.slice(0,2)}).id, id);
    }
  }
});

function walk(from, to) {
  let state = {...createLobby(), position:from.slice(0,2)};
  const delta = state.position.map((v,i) => to[i]-v);
  const distance = Math.hypot(...delta);
  assert.ok(distance > 0);
  const move = delta.map(v => v/distance);
  const steps = Math.ceil(distance / 0.05);
  for (let i=1; i<=steps; i++) {
    state = stepLobby(state, {move, dt:distance/(3*steps)});
    const error = state.position.map((v,j) => v-from[j]-delta[j]*i/steps);
    assert.ok(Math.hypot(...error) < 1e-8, `Blocked from ${from} to ${to} at ${state.position}`);
  }
}

test('walk each leg both ways with lobby terrain and prop collisions enabled', () => {
  for (let i=1; i<route.length; i++) {
    const points = [route[i-1].returnAnchor,...route[i].via,route[i].arrival];
    for (let j=1; j<points.length; j++) {
      walk(points[j-1], points[j]);
      walk(points[j], points[j-1]);
    }
  }
});
