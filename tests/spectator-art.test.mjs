import {test} from 'node:test';
import assert from 'node:assert/strict';
import {publicFeed,PHASE_VIEWS} from '../dist/art-prototype/spectator/feed-policy.mjs';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../dist/art-prototype/spectator/'+name,import.meta.url),'utf8');
test('private, hidden, and unknown phases permit Goose Cam only',()=>{
 for(const phase of ['vote','playing','unknown',null,'constructor','__proto__']){
  for(const desired of ['goose','board','reel','trophy','private text',null]){
   const feed=publicFeed(phase,desired);
   assert.equal(feed.view,'goose');assert.deepEqual(feed.allowed,['goose']);assert.equal(feed.privatePhase,true);
  }
 }
});
test('public feed selectors are explicit, immutable, and invalid requests fall back',()=>{
 for(const phase of ['break','finale']){
  for(const view of PHASE_VIEWS[phase])assert.equal(publicFeed(phase,view).view,view);
  const feed=publicFeed(phase,'private text');
  assert.equal(feed.view,PHASE_VIEWS[phase][0]);assert.equal(feed.privatePhase,false);
  assert.ok(Object.isFrozen(feed)&&Object.isFrozen(feed.allowed));
 }
});
test('the art review contains one TV, one phone surface, no score numbers, ballots or chat fields',()=>{
 const html=read('index.html'),icons=read('icons.svg');
 assert.equal((html.match(/id="screen"/g)||[]).length,1);
 assert.equal((html.match(/id="phone"/g)||[]).length,1);
 assert.doesNotMatch(html,/<(?:input|textarea|form)\b|contenteditable|id="scores"|data-team=/i);
 assert.match(html,/data-preview-mode="tv"/);assert.match(html,/data-preview-mode="phone"/);
 assert.match(html,/data-phone="portrait"/);assert.match(html,/data-phone="landscape"/);
 assert.match(html,/\.screen\{aspect-ratio:16\/9/);
 assert.match(html,/min-height:44px/);
 assert.equal((icons.match(/<symbol id=/g)||[]).length,10);
 for(const match of icons.matchAll(/<symbol id="([^"]+)"/g))assert.ok(html.includes(match[0]));
});
