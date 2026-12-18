import test from 'node:test';
import assert from 'node:assert/strict';
import {anchors,venueMeshes} from '../dist/art-prototype/creek-venue/venue.mjs';

const meshes = venueMeshes();
const parts = id => meshes.filter(m => m.id === id);

// Include scene.paint's yaw and translation when checking authored surfaces.
function bounds({data,position:[x,y,z],angle},height) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const xs = [], ys = [];
  for (let i=0;i<data.length;i+=6) {
    if (Math.abs(data[i+2]+z-height) > .0001) continue;
    xs.push(x+c*data[i]-s*data[i+1]);
    ys.push(y+s*data[i]+c*data[i+1]);
  }
  return [Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];
}

test('dock decks connect to the banks and leave clearance around the raft', () => {
  const [x,y,z] = anchors.loading;
  const [near,far] = parts('dock').map(m => bounds(m,z));
  const shores = parts('shore').map(m => bounds(m,anchors.exit[2]));
  assert.ok(near[0]<x && x<near[1] && near[2]<y && y<near[3]);
  assert.ok(near[1]>shores[0][0] && far[0]<shores[1][1]);
  const hull = bounds(parts('raft')[0],.135*3.6);
  assert.ok(hull[0]<0 && hull[1]>0 && far[1]<hull[0] && hull[1]<near[0]);
  assert.ok(anchors.delivery[0]<shores[1][1]);
  assert.ok(anchors.exit[0]>shores[0][0] && anchors.exit[1]>near[3]);
  assert.deepEqual(parts('basket')[0].position,anchors.delivery);
  assert.deepEqual(parts('net')[0].position,anchors.recovery);
});

test('each catch slot sits on a distinct horizontal cushion face', () => {
  const {data} = parts('raft')[0];
  assert.equal(anchors.catchSlots.length,2);
  assert.ok(anchors.catchSlots[0][1]<0 && anchors.catchSlots[1][1]>0);
  for (const [x,y,z] of anchors.catchSlots) {
    let supported = false;
    for (let i=0;i<data.length;i+=18) {
      const vertices = [i,i+6,i+12];
      if (!vertices.every(j => Math.abs(data[j+2]-z)<.0001)) continue;
      const sides = vertices.map((a,k) => {
        const b = vertices[(k+1)%3];
        return (data[b]-data[a])*(y-data[a+1])-(data[b+1]-data[a+1])*(x-data[a]);
      });
      if (sides.every(d => d>=-1e-6) || sides.every(d => d<=1e-6)) supported = true;
    }
    assert.ok(supported);
  }
});
