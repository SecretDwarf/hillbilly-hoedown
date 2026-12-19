import test from 'node:test';
import assert from 'node:assert/strict';
import {PORCH_ANCHOR, rewardProps} from '../dist/art-prototype/homestead-effects/reward-props.mjs';
import {henStationMesh} from '../dist/art-prototype/coop/coop.js';
import {produceMesh} from '../dist/art-prototype/produce/produce.js';

test('no catch leaves only empty straw, one catch adds a normal egg', () => {
  const empty = rewardProps('egg',0);
  assert.equal(empty.length,1);
  assert.deepEqual(empty[0].mesh.data,henStationMesh('collected').data);
  const [basket,egg] = rewardProps('egg',1);
  assert.deepEqual(basket,empty[0]);
  assert.deepEqual(egg.mesh.data,produceMesh({type:'egg',state:'whole'}).data);
  assert.equal(egg.position[2],.536);
  assert.deepEqual(rewardProps('egg'),empty);
});

test('all six sockets reconstruct the authored tray within the right porch bay', () => {
  function vertices(parts) {
    const keys = [];
    for (const {mesh,position,scale} of parts) {
      for (let i=0;i<mesh.data.length;i+=6) {
        const v = Array.from(mesh.data.subarray(i,i+6));
        for (let k=0;k<3;k++) v[k] = Math.fround(v[k]*scale + position[k]);
        const [x,y,z] = PORCH_ANCHOR.map((a,k)=>a+v[k]);
        assert.ok(x>1.052 && x<2.698 && y>1.91 && y<3.2 && z>=.35 && z<2.35);
        keys.push(v.slice(0,3).join(','));
      }
    }
    return keys.sort();
  }
  const full = vertices([{mesh:henStationMesh('full'),position:[0,0,0],scale:1}]);
  assert.deepEqual(vertices(rewardProps('egg',6)),full);
});

test('partial hay, one wagon, full relay and delivered melon use exact supplied counts', () => {
  for (const [kind,count] of [['hay',0],['hay',3],['hay',6],['hay',12],['melon',0],['melon',1],['melon',2]]) {
    const parts = rewardProps(kind,count);
    assert.equal(parts.length,count);
    assert.equal(new Set(parts.map(p=>p.position.join())).size,count);
    assert.ok(parts.every(p=>p.id===kind && p.mesh.data.every(Number.isFinite)));
  }
  assert.equal(rewardProps('melon',1)[0].mesh.type,'watermelon');
  assert.ok(rewardProps('hay',6).every(p=>p.position[2]===0));
});

test('invalid counts never silently turn into a full display', () => {
  for (const n of [-1,1.5,'1',NaN,7]) assert.throws(()=>rewardProps('egg',n),RangeError);
  assert.throws(()=>rewardProps('hay',13),RangeError);
  assert.throws(()=>rewardProps('melon',3),RangeError);
});
