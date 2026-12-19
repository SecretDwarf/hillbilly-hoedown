import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readStillCamera,saveStillCamera} from '../dist/art-prototype/showcase/access-preferences.mjs';

test('still camera restores both explicit choices without modifying defaults',()=>{
  const entries=new Map();
  const storage={getItem:key=>entries.get(key),setItem:(key,value)=>entries.set(key,value)};
  assert.equal(readStillCamera(true,storage),true);
  assert.equal(readStillCamera(false,storage),false);
  assert.equal(entries.size,0);
  assert.equal(saveStillCamera(true,storage),true);
  assert.equal(readStillCamera(false,storage),true);
  assert.equal(saveStillCamera(false,storage),true);
  assert.equal(readStillCamera(true,storage),false);
  assert.equal(entries.size,1);
});

test('missing access to storage or malformed entries falls back without crashing',()=>{
  const blocked={getItem(){throw Error('denied');},setItem(){throw Error('denied');}};
  assert.equal(saveStillCamera(true,blocked),false);
  assert.equal(readStillCamera(true,blocked),true);
  assert.equal(readStillCamera(false,{getItem:()=> 'true'}),false);
});
