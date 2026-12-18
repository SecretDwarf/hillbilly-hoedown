import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fairMesh,fairLaneBadgeMesh,FAIR_LANE_SHAPES,FAIR_CATALOG,FAIR_TEAMS} from '../dist/art-prototype/fair/fair.js';
import {outfitMesh,OUTFIT_PRESETS} from '../dist/art-prototype/outfits/outfits.js';
import {TEAM_IDS} from '../dist/art-prototype/scoreboard/scoreboard.js';
import {FARMER_STYLES} from '../dist/art-prototype/farmer.js';

const valid=mesh=>assert.ok(mesh.data.length&&mesh.data.length%18===0&&mesh.data.every(Number.isFinite));
test('the four lane badges have distinct symbols, finite geometry and constant dimensions',()=>{
 assert.deepEqual(TEAM_IDS.map(team=>FAIR_LANE_SHAPES[team]),['circle','square','triangle','diamond']);
 const badges=TEAM_IDS.map(team=>fairMesh({type:'laneBadge',team}));
 for(const badge of badges){valid(badge);assert.equal(badge.bounds.min[0],badges[0].bounds.min[0]);assert.equal(badge.bounds.max[2],badges[0].bounds.max[2]);}
 assert.equal(new Set(TEAM_IDS.map(team=>String(fairLaneBadgeMesh(team).data))).size,4);
 assert.throws(()=>fairLaneBadgeMesh('not-team'),RangeError);
});
test('team booths retain precisely the original shell and its display and approach anchors',()=>{
 for(const team of Object.keys(FAIR_TEAMS))for(const state of ['open','closed']){
  const shell=fairMesh({type:'booth',state,team}),booth=fairMesh({type:'teamBooth',state,team});
  valid(booth);
  assert.deepEqual(booth.data.slice(0,shell.data.length),shell.data);
  assert.deepEqual(booth.display,shell.display);assert.deepEqual(booth.approach,shell.approach);
  assert.deepEqual(booth.sockets.slice(0,shell.sockets.length),shell.sockets);
  assert.equal(booth.sockets.length,shell.sockets.length+1);
 }
});
test('the team row has four distinct unobstructed sample approaches and uniform booth spacing',()=>{
 for(const state of ['open','closed']){
  const r=fairMesh({type:'teamRow',state,team:'red'});valid(r);
  assert.deepEqual(r.data,fairMesh({type:'teamRow',state,team:'blue'}).data);
  assert.equal(r.approach.length,4);
  for(let i=1;i<4;i++)assert.ok(Math.abs((r.approach[i][0]-r.approach[i-1][0])-3.10)<1e-8);
  assert.equal(r.display.length,state==='open'?12:0);
  assert.equal(r.sockets.length,12);
 }
});
test('stocked and empty tool racks share all grip display and approach anchors',()=>{
 for(const team of Object.keys(FAIR_TEAMS)){
  const a=fairMesh({type:'toolRack',state:'stocked',team}),b=fairMesh({type:'toolRack',state:'empty',team});
  valid(a);valid(b);assert.ok(a.data.length>b.data.length);
  assert.equal(a.display.length,3);assert.deepEqual(a.display,b.display);assert.deepEqual(a.approach,b.approach);assert.deepEqual(a.sockets,b.sockets);
 }
});
test('fair volunteer hat retains original body geometry and exposes only one new hat part',()=>{
 assert.equal(OUTFIT_PRESETS.fairVolunteer.hat,'fairhat');
 for(const style of FARMER_STYLES){
  const variants=TEAM_IDS.map(team=>outfitMesh({team,style,preset:'fairVolunteer'}));
  for(const model of variants){valid(model);assert.equal(model.parts.length,1);assert.equal(model.parts[0].slot,'hat');assert.equal(model.parts[0].id,'fairhat');
   assert.deepEqual(model.data.slice(0,model.baseData.length),model.baseData);
   assert.deepEqual(model.baseWaveSections,model.waveSections);
  }
  // Same hat geometry across teams; only colors differ.
  const a=variants[0].parts[0].data;
  for(const model of variants.slice(1)){const b=model.parts[0].data;assert.equal(a.length,b.length);for(let i=0;i<a.length;i++)if(i%6<3)assert.equal(a[i],b[i]);assert.notDeepEqual(a,b);}
 }
 const html=readFileSync(new URL('../dist/art-prototype/fair/index.html',import.meta.url),'utf8');
 assert.match(html,/type='teamRow'/);assert.match(html,/b\.disabled=type==='teamRow'/);
 for(const type of ['teamBooth','laneBadge','laneMarker','toolRack','teamRow'])assert.ok(FAIR_CATALOG[type]);
});
