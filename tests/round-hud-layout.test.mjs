import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('Showcase reserves separate layout rows for the round HUD and touch controls',()=>{
 const css=read('dist/art-prototype/showcase/showcase.css');
 const html=read('dist/art-prototype/showcase/index.html');
 assert.match(css,/\.stage\{[^}]*display:grid;grid-template-rows:auto minmax\(0,1fr\) auto/);
 assert.match(css,/\.round-strip\{[^}]*grid-row:1/);
 assert.match(css,/\.walk\{[^}]*grid-row:3/);
 assert.match(html,/id="round-strip" hidden>.*id="round-objective".*id="round-hud"/);
});

test('Shared play places the objective and clock in the status row, ahead of controls',()=>{
 const html=read('tools/goose-cam-lan/index.html');
 assert.match(html,/id="shared-status"><strong id="shared-objective" hidden><\/strong><span id="shared-round-line"/);
 assert.match(html,/\.ranch-map\) #shared-touch\{[^}]*grid-row:4/);
 const client=read('tools/goose-cam-lan/shared-hen-client.js');
 assert.match(client,/objective.hidden=state.phase!=='playing'/);
 assert.match(client,/roundLine.textContent=line/);
});
