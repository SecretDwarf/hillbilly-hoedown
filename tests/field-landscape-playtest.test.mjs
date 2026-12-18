import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../dist/field-games/index.html',import.meta.url),'utf8');
const game=readFileSync(new URL('../dist/field-games/game.js',import.meta.url),'utf8');
test('both return links share the practice completion handler and the full-screen link is scoped to ranch visits',()=>{
 assert.match(html,/<a id="screen-farm-return"[^>]* hidden>Ranch<\/a>/);
 assert.match(game,/screenRanch\.href=get\('farm-return'\)\.href/);
 assert.match(game,/screenRanch\.hidden=get\('farm-return'\)\.hidden/);
 assert.match(game,/get\('farm-return'\)\.addEventListener\('click',recordRanchReturn\)/);
 assert.match(game,/screenRanch\.addEventListener\('click',recordRanchReturn\)/);
});
test('Feed Store has one order card, reachable via full-screen controls while the delivery clock is frozen',()=>{
 assert.equal([...html.matchAll(/id="feed-order"/g)].length,1);
 assert.match(html,/\.immersive:not\(\.drawer\) #feed-order/);
 assert.match(game,/game==='feed'\?'Order & controls'/);
 assert.match(game,/get\('close-controls'\)\.after\(order\)/);
 assert.match(game,/game==='feed'&&document\.body\.classList\.contains\('drawer'\)/);
});
