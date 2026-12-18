import test from 'node:test';
import assert from 'node:assert/strict';
import {TEAM_COLORS, simplifiedFarmer} from '../dist/art-prototype/farmer.js';
import {farmerLook} from '../dist/art-prototype/player-look/farmer-look.mjs';

test('looks only extend the original farmer with render data and preserve animation ranges', () => {
  const palette = structuredClone(TEAM_COLORS);
  for (const team of Object.keys(palette)) {
    for (const [look,hat] of [['field','straw'],['pond','cap']]) {
      const base = simplifiedFarmer(team,hat,'mustache');
      const mesh = farmerLook(team,look);
      assert.deepEqual(Object.keys(mesh).sort(), ['data','waveSections']);
      assert.deepEqual(mesh.waveSections, base.waveSections);
      assert.deepEqual(mesh.data.subarray(0,base.data.length), base.data);
      assert.ok(mesh.data.length > base.data.length);
      assert.equal(mesh.data.length % 18, 0);
      assert.ok(mesh.data.every(Number.isFinite));
      mesh.data.fill(0);
      assert.deepEqual(farmerLook(team,look).data.subarray(0,base.data.length),base.data);
    }
  }
  assert.deepEqual(TEAM_COLORS,palette);
});

test('only known team and look IDs are accepted', () => {
  assert.throws(() => farmerLook('constructor'), RangeError);
  assert.throws(() => farmerLook('red','__proto__'), RangeError);
});
