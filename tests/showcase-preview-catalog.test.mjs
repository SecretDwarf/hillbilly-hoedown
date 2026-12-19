import {test} from 'node:test';
import assert from 'node:assert/strict';
import {RELEASE_GAMES, PILOT} from '../tools/demo-roster/roster.mjs';
import {previewCatalog} from '../dist/art-prototype/showcase/catalog-preview.mjs';

test('browser catalog contains each canonical minigame once and offers no official Preview launch',()=>{
  const rows=previewCatalog();
  assert.equal(rows.length,44);
  assert.deepEqual(rows,RELEASE_GAMES.map(({id,title})=>({id,title,badge:'Preview'})));
  assert.equal(rows.some(({title})=>title===PILOT.title),false);
});

