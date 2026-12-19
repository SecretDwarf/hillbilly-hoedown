import test from 'node:test';
import assert from 'node:assert/strict';
import { STARTER_HOME, STARTER_PROTECTED_ZONES } from '../dist/art-prototype/homestead/starter-anchors.mjs';
import { createBuilder } from '../dist/art-prototype/ranch-builder/layout.mjs';

test('starter porch and barn are immutable and load at the same coordinates again', async () => {
  const reloaded = await import('../dist/art-prototype/homestead/starter-anchors.mjs?reload');
  assert.deepEqual(reloaded.STARTER_HOME, STARTER_HOME);
  assert.deepEqual(STARTER_HOME.porch.position, [4,-1.55,.35]);
  assert.deepEqual(STARTER_HOME.barn.position, [-4,-4.6,0]);
  assert.throws(()=>{STARTER_HOME.porch.position[0]=0;},TypeError);
});

test('the protected footprint data rejects placing a coop on either starter feature', () => {
  const builder = createBuilder({
    profileId:'starter-anchors-test', storage:{getItem:()=>null}, canEdit:()=>true,
    bounds:{x:0,y:-.5,w:13,h:13}, zones:STARTER_PROTECTED_ZONES,
  });
  assert.match(builder.place(4,-1.5),/^Blocked by Granny/);
  assert.match(builder.place(-4,-4.5),/^Blocked by starter barn/);
  assert.equal(builder.layout.coop,null);
  assert.equal(builder.reload(),null);
  assert.match(builder.place(4,-1.5),/^Blocked by Granny/);
  assert.match(builder.place(-4,-4.5),/^Blocked by starter barn/);
});
