import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {greasedPigIdleSet} from '../dist/art-prototype/greased-pig/idle-set.mjs';
import {venue} from '../dist/art-prototype/greased-pig/venue.mjs';

test('idle set shows the real gate and pig landmarks and keeps puddles inside the mud pen',()=>{
  const all=greasedPigIdleSet();
  for(const object of all){
    assert.ok(object.data instanceof Float32Array);
    assert.ok(object.data.length>0 && object.data.length%18===0);
    assert.ok(object.data.every(Number.isFinite));
  }
  const [gate]=all.filter(o=>o.kind==='gate'),[pig]=all.filter(o=>o.kind==='pig');
  assert.deepEqual(gate.position,venue.landmark.position);
  assert.deepEqual(gate.data,venue.landmark.mesh().data);
  assert.deepEqual(pig.position,[...venue.objective,0]);
  assert.ok(all.some(o=>o.kind==='mud') && all.some(o=>o.kind==='grass') && all.some(o=>o.kind==='fence'));
  const puddles=all.filter(o=>o.kind==='puddle');
  assert.equal(puddles.length,4);
  const {pen}=venue;
  for(const {position:[ox,oy],data} of puddles)
    for(let i=0;i<data.length;i+=6){
      assert.ok(ox+data[i]>pen.minX&&ox+data[i]<pen.maxX);
      assert.ok(oy+data[i+1]>pen.minY&&oy+data[i+1]<pen.maxY);
    }
});

test('the idle scene announces Preview and does not offer a round or fake score',async()=>{
  const html=await readFile(new URL('../dist/art-prototype/greased-pig/index.html',import.meta.url),'utf8');
  assert.match(html,/<h1>Greased Pig <span>Preview<\/span>/);
  assert.match(html,/Scenery preview only\. No round or scoring yet\./);
  assert.doesNotMatch(html,/<button\b|id="score"|[?&]mode=/);
});
