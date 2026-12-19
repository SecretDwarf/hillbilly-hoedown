import test from 'node:test';
import assert from 'node:assert/strict';
import {sample, openWorkshop} from '../dist/art-prototype/course-workshop/model.mjs';
import {renderRoutePreview} from '../dist/art-prototype/course-workshop/route-preview.mjs';

function make(tagName) {
  return {tagName, children: [], attrs: {}, setAttribute(k,v){this.attrs[k]=v;},
    append(...nodes){this.children.push(...nodes);}};
}
const document = {createElement: make};
const describe = list => list.children.map(li => li.children.map(node => node.textContent));

test('route preview is an ordered list from start through the official gates to finish', () => {
  const list = renderRoutePreview(sample, document);
  assert.equal(list.tagName, 'ol');
  assert.equal(list.attrs['aria-label'], 'Course route in driving order');
  assert.ok(list.children.every(item => item.tagName === 'li'));
  assert.deepEqual(describe(list).map(([name]) => name),
    ['Start', 'Gate 1', 'Gate 2', 'Gate 3', 'Gate 4', 'Gate 5', 'Finish']);
  assert.equal(describe(list)[0][1], 'X 300, Y 573');
  assert.equal(describe(list).at(-1)[1], 'X 300, Y 40');
});

test('display follows authored custom ordering and coordinates without mutating the saved layout', () => {
  const workshop = openWorkshop({access:()=>({mastered:true,sampleCompleted:true})});
  workshop.move(2,350,390);
  const saved = workshop.reorder(2,1);
  const before = JSON.stringify(saved);
  const rows = describe(renderRoutePreview(saved, document));
  assert.deepEqual(rows[1], ['Gate 1','X 350, Y 495']);
  assert.deepEqual(rows[2], ['Gate 2','X 238, Y 390']);
  assert.equal(JSON.stringify(saved), before);
  assert.equal(sample.gates[0].x,238);
});
