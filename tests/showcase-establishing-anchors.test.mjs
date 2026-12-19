import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RELEASE_GAMES,PILOT} from '../tools/demo-roster/roster.mjs';
import {RANCH_STATION_ROUTE} from '../dist/art-prototype/lobby/ranch-station-route.mjs';
import {anchors} from '../dist/art-prototype/creek-venue/venue.mjs';
import {establishingAnchor,establishingShot} from '../dist/art-prototype/showcase/establishing-anchors.mjs';
import {projectActionPoint} from '../dist/art-prototype/showcase/action-framing.mjs';

test('all 44 symbolic landmarks match the authored map briefs without enabling previews',()=>{
  const book=readFileSync(new URL('../docs/hillbilly-hoedown-full-demo-one-pass.txt',import.meta.url),'utf8');
  const props=new Map([...book.matchAll(/^(G\d\d)-MAP .*Venue props: ([^,.]+)/gm)].map(([,id,prop])=>[id,prop]));
  assert.equal(props.size,44);
  for(const {id} of RELEASE_GAMES){
    const anchor=establishingAnchor(id);
    assert.equal(anchor.id,id);
    assert.equal(anchor.landmark,props.get(id));
    if(!['G22','G24'].includes(id))assert.equal(anchor.position,null);
    assert.equal(establishingShot(id,1),null);
  }
  assert.equal(establishingAnchor('G24').position,anchors.loading);
  assert.equal(establishingShot('pond',1),null);
  assert.equal(establishingAnchor('coop'),null);
  assert.equal(establishingAnchor('G45'),null);
});

for(const [activity,id] of [['coop',PILOT.id],['hay','G22']]){
  test(activity+' frames its actual landmark at Watch kickoff and beside the Solo card',()=>{
    const point=RANCH_STATION_ROUTE.find(s=>s.id===activity).landmark;
    assert.equal(establishingAnchor(id).position,point);
    assert.deepEqual(establishingShot(activity,0).target,[0,0,.55]);
    for(const aspect of [1054/526,832/350]){
      for(const ready of [false,true]){
        const camera=establishingShot(activity,1,ready?aspect:0);
        const [x,y]=projectActionPoint(point,{...camera,aspect});
        assert.ok(ready ? x<-.6 && x>-.9 : Math.abs(x)<.01);
        assert.ok(Math.abs(y)<.15);
      }
    }
  });
}
