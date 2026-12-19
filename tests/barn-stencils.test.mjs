import test from 'node:test';
import assert from 'node:assert/strict';
import {boards,barnStart,barnColors} from '../dist/field-games/yard-games.js';
import {barnStencilLabel,barnStencilLegend,barnStencilVertices} from '../dist/field-games/barn-stencils.js';
import {yardGameMeshes} from '../dist/movement/maps.js';

test('barn stencils encode three distinct high-contrast shapes without color',()=>{
 const meshes=yardGameMeshes([]),guides=barnStart('guided').stencil;
 assert.equal(guides.length,boards.length);
 assert.deepEqual([...new Set(guides.map(barnStencilLabel))],['Square (Red)','Triangle (Teal)','Circle (Gold)']);
 const neutralGeometry=barnColors.map((_,i)=>{
  const vertices=barnStencilVertices(i),mesh=[...meshes['stencil-chip-'+i]].slice(-vertices.length*6);
  assert.deepEqual(mesh.filter((_,j)=>j%6>=3),Array(vertices.length*3).fill(Math.fround(.98)));
  return vertices.length/3;
 });
 assert.deepEqual(neutralGeometry,[4,3,12]);
 for(const i of guides)assert.ok(barnStencilLegend.includes(barnStencilLabel(i)));
});
