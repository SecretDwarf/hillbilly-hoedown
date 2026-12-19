import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { districtAssetPackages, validateAssetHandoff } from '../tools/demo-roster/district-assets.mjs';

test('every established ranch district has one named and isolated art package', () => {
  const plan = readFileSync(new URL('../docs/first-demo-ranch-districts.md', import.meta.url), 'utf8');
  const districts = new Set([...plan.matchAll(/^\| (.+?) \| .+ \| .+ \| `G\d{2}` \|\r?$/gm)].map(m=>m[1]));
  const entries = Object.entries(districtAssetPackages);
  assert.equal(entries.length, 9);
  assert.equal(new Set(entries.map(([,p])=>p.root)).size, 9);
  assert.deepEqual(new Set(entries.map(([,p])=>p.district)), districts);
  for (const [id,p] of entries) {
    assert.deepEqual(validateAssetHandoff(id,[p.root+'scenery/dock.glb']),{ok:true,rejected:[]});
  }
});

test('a district scenery handoff rejects game rules, other packages and script paths', () => {
  const id='creekbank', root=districtAssetPackages[id].root;
  const rejected=[
    'dist/field-games/ferry.js',
    'dist/art-prototype/creek-venue/ferry-pilot.mjs',
    districtAssetPackages['barnyard-pasture'].root+'fence.glb',
    root+'rules.mjs',
    root+'../track-mud-field/marker.png',
    root+'scoring/round.json',
  ];
  assert.deepEqual(validateAssetHandoff(id,[root+'dock.glb',...rejected]),{ok:false,rejected});
  assert.deepEqual(validateAssetHandoff(id,[]),{ok:false,rejected:[]});
  assert.equal(validateAssetHandoff('unknown',[root+'dock.glb']).ok,false);
});
