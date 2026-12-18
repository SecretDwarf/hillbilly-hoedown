import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_LOOK, wardrobe, readLook, saveLook} from '../dist/art-prototype/player-look/wardrobe.mjs';
import {farmerLook} from '../dist/art-prototype/player-look/farmer-look.mjs';
import {TEAM_COLORS} from '../dist/art-prototype/farmer.js';

test('only the showcase outfit key changes across reopen and team changes', () => {
  const palette = structuredClone(TEAM_COLORS);
  const values = new Map([['team','blue'],['score',42]]);
  const storage = {getItem:key=>values.get(key), setItem:(key,id)=>values.set(key,id)};
  assert.equal(DEFAULT_LOOK,'field');
  assert.equal(readLook(storage),DEFAULT_LOOK);
  for (const id of ['pond','field']) {
    assert.ok(Object.hasOwn(wardrobe,id));
    assert.equal(saveLook(id,storage),true);
    assert.equal(readLook(storage),id);
    assert.deepEqual([...values],[['team','blue'],['score',42],['hillbilly:showcase:look',id]]);
    for (const team of Object.keys(palette)) {
      assert.deepEqual(Object.keys(farmerLook(team,id)).sort(),['data','waveSections']);
    }
  }
  assert.deepEqual(TEAM_COLORS,palette);
});

test('invalid data falls back without overwriting preferences', () => {
  let writes = 0;
  for (const id of [null,'','constructor','__proto__','blue',['pond'],{team:'blue'}]) {
    const storage = {getItem:()=>id, setItem:()=>writes++};
    assert.equal(readLook(storage),'field');
    assert.throws(()=>saveLook(id,storage),RangeError);
  }
  assert.equal(writes,0);
});

test('blocked reads and failed writes are safe', () => {
  const fail = () => { throw new Error('blocked'); };
  const storage = {getItem:fail,setItem:fail};
  assert.equal(readLook(storage),'field');
  assert.equal(saveLook('pond',storage),false);
});
